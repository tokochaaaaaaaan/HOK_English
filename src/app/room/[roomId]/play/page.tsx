"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { usePreventBack } from "@/hooks/usePreventBack";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  where,
  orderBy,
  getDocs,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../../../../../lib/firebase";
import { addAuthKey } from "../../../../../lib/firebase-auth";
import ShadowCarousel, { Card as CarouselCard } from "@/app/components/ShadowCarousel";
import MapButton from "@/components/MapButton";
import NoteWindow from "../components/NoteWindow";
import styles from "./page.module.css";
import { cards as baseCards, findCardByAnyTitle } from "@/data/cards";

type LogEntry = {
  id: string;
  user: string;
  message: string;
  card: string;
  polarity: number;
  timestamp?: any;
};

// CarouselCard に裏面のパスを紐づける
type PlayPageCard = CarouselCard & { backSrc: string; legacyTitle?: string };

export default function PlayPage() {
  const { roomId } = useParams();
  const router = useRouter();
  const { userName } = useUser();

  // ブラウザの戻るボタン無効化
  usePreventBack();

  const cardInfo: { [key: string]: { overview: string; details: string } } = {
    "Mario Kart: Bowser's Challenge": {
      overview:
        "Race your way to victory!\nIconic Mario Kart courses have been brought to life\nwith cutting-edge technology.\nChallenge enemies with shells!\nAim for the finish line with Mario and Peach!\nThe world's first interactive Mario Kart theme park ride will leave you with a rush of adrenaline!",
      details:
        "Attraction Features: Full of Thrills and Screams\nHeight Requirement: At least 122 cm\nWhen accompanied by a supervising companion: Guest must be 107 cm or taller\nTime Requirement: About 5 minutes\nCapacity: 4 people (2 rows of 2)\nAttraction Requirements: Safety Bar, Seat Width Check\nService/Support: Wigs OK, Has Single Rider Line, Child Switch Available, Wheelchair Accessible\nAverage Wait Time (August 2024): Weekdays 118 minutes / Weekends 106 minutes",
    },
  };

  // Initial card pool (39 cards) — English titles + legacy Japanese titles for compatibility
  const initialCards: PlayPageCard[] = useMemo(
    () =>
      baseCards.map((c) => ({
        id: `card${c.id}`,
        src: c.frontSrc,
        title: c.title,
        legacyTitle: c.legacyTitle,
        backSrc: c.backSrc,
      })),
    []
  );

  const getCardTitleForDisplay = (titleRaw: string) => findCardByAnyTitle(titleRaw)?.title || titleRaw;
  const findInitialCardByAnyTitle = (titleRaw: string) => {
    const resolved = findCardByAnyTitle(titleRaw);
    if (resolved) {
      const id = `card${resolved.id}`;
      return initialCards.find((c) => c.id === id) || null;
    }
    return initialCards.find((c) => c.title === titleRaw || c.legacyTitle === titleRaw) || null;
  };

  const [minStops, setMinStops] = useState<number>(6);
  const [cards, setCards] = useState<PlayPageCard[]>(() => initialCards);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [logVisible, setLogVisible] = useState(true);
  const [logExpanded, setLogExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [cardPreview, setCardPreview] = useState<PlayPageCard | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [lastCardPushed, setLastCardPushed] = useState(false);

  const submitLockRef = useRef(false);

  // Subscribe room settings (minStops)
  useEffect(() => {
    if (!roomId || typeof roomId !== "string") return;
    const roomRef = doc(db, "rooms", roomId);
    const unsub = onSnapshot(roomRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as any;
      if (data.minStops !== undefined) setMinStops(data.minStops);
    });
    return () => unsub();
  }, [roomId]);

  // 最後のカードが押されて全カードが使い切られたら条件チェック
  useEffect(() => {
    if (cards.length === 0 && isInitialized && roomId && lastCardPushed) {
      // 「行きたい」カードの数をチェック
      const wantCards = logs.filter(log => log.polarity === 3).length;
      const requiredWantCards = Math.ceil(minStops / 2);
      
      if (wantCards < requiredWantCards) {
        // 条件を満たしていない場合：最後のログを戻す処理を実行
        const revertLastLog = async () => {
          if (logs.length > 0) {
            const lastLog = logs[logs.length - 1];
            if (!roomId || typeof roomId !== 'string') return;
            await deleteDoc(doc(db, "rooms", roomId, "logs", lastLog.id));
            setCards((prev) => {
              const original = findInitialCardByAnyTitle(lastLog.card);
              if (!original) return prev;
              if (prev.some((c) => c.id === original.id)) return prev;
              return [...prev, original];
            });
          }
        };
        revertLastLog();
        setShowWarning(true);
        setLastCardPushed(false);
      } else {
        // 条件を満たしている場合はplay2へ遷移
        router.push(`/room/${roomId}/play2`);
      }
    }
  }, [cards.length, isInitialized, roomId, router, logs, minStops, lastCardPushed, initialCards]);

  // selectedIndex が範囲外になったら最後に合わせる
  useEffect(() => {
    if (selectedIndex >= cards.length && cards.length > 0) {
      setSelectedIndex(cards.length - 1);
    }
  }, [cards.length, selectedIndex]);

  // Firestore から自分の移動ログをリアルタイム監視
  useEffect(() => {
    if (!roomId || typeof roomId !== 'string' || !userName) return;
    
    const q = query(
      collection(db, "rooms", roomId, "logs"),
      where("user", "==", userName)
    );
    
    // onSnapshotでリアルタイム監視
    const unsubscribe = onSnapshot(q, (snap) => {
      const myLogs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      
      // タイムスタンプでソート（クライアント側で実行）
      const sortedLogs = myLogs.sort((a, b) => {
        const aTime = a.timestamp?.toMillis?.() || 0;
        const bTime = b.timestamp?.toMillis?.() || 0;
        return aTime - bTime;
      });
      
      setLogs(sortedLogs);

      // ログから使用済みカードを特定して残りカードを設定
      const usedCardIds = new Set(
        myLogs
          .map((log) => findCardByAnyTitle(log.card)?.id)
          .filter((id): id is number => typeof id === "number")
          .map((id) => `card${id}`)
      );
      const remainingCards = initialCards.filter((card) => !usedCardIds.has(card.id));
      
      setCards(remainingCards);
      
      if (!isInitialized) {
        setIsInitialized(true);
      }
      
      console.log(`play: log updated - remaining: ${remainingCards.length}, used: ${usedCardIds.size}`);
    }, (error) => {
      console.error("play: ログ取得エラー:", error);
      if (!isInitialized) {
        setIsInitialized(true);
      }
    });
    
    return () => unsubscribe();
  }, [roomId, userName, isInitialized, initialCards]);

  const currentCard = useMemo(
    () => cards[selectedIndex] ?? null,
    [cards, selectedIndex]
  );

  // 必要な「行きたい」カード枚数を計算
  const requiredWantCards = Math.ceil(minStops / 2);
  const currentWantCards = logs.filter(log => log.polarity === 3).length;

  // カードが１枚もない or currentCard が無効なら何も描かない（ただし警告が出ている場合は表示）
  if (!currentCard && !showWarning) {
    return null;
  }

  // 評価を確定してログを追加
  const handlePolaritySelect = async (selectedPolarity: number) => {
    if (!roomId || typeof roomId !== 'string') return;
    if (!currentCard) return;
    // 二重クリック・連打対策
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    
    const polarityText = {
      1: "Don't like",
      2: "Neither",
      3: "Like",
    }[selectedPolarity];

    // データベース用の分類名
    const categoryMapping: Record<number, string> = {
      1: "dont",      // 行きたくない
      2: "neutral",   // どちらでもいい
      3: "want"       // 行きたい
    };

    try {
      await addDoc(collection(db, "rooms", roomId, "logs"), addAuthKey({
        user: userName,
        card: currentCard.title,
        polarity: selectedPolarity,
        category: categoryMapping[selectedPolarity], // データベース用の分類を追加
        timestamp: serverTimestamp(),
        message: `${userName} selected "${currentCard.title}" as ${polarityText}`,
      }));
      // インデックスではなくIDで削除（連打や選択インデックス変化に強い）
      const removeId = currentCard.id;
      setCards((prev) => {
        const newCards = prev.filter((c) => c.id !== removeId);
        // 最後のカードが削除される場合、フラグを立てる
        if (newCards.length === 0) {
          setLastCardPushed(true);
        }
        return newCards;
      });
    } finally {
      // ほんの短時間ロックを維持して多重イベントを吸収
      setTimeout(() => {
        submitLockRef.current = false;
      }, 200);
      setIsSubmitting(false);
    }
    // setPolarity(2); // for future use
  };

  // 元に戻す（ログの削除＋カード復活）
  const handleRevert = async (log: LogEntry) => {
    if (!roomId || typeof roomId !== 'string') return;
    await deleteDoc(doc(db, "rooms", roomId, "logs", log.id));
    setCards((prev) => {
      const original = findInitialCardByAnyTitle(log.card);
      if (!original) return prev;
      if (prev.some((c) => c.id === original.id)) return prev;
      return [...prev, original];
    });
  };

  // ログパネル内スクロール時に画面全体がスクロールしないよう制御
  const handleLogWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    const t = e.currentTarget;
    const atTop = t.scrollTop === 0;
    const atBottom = Math.abs(t.scrollHeight - t.clientHeight - t.scrollTop) < 1;
    if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atBottom)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // const polarityColors: Record<number, string> = {
  //   1: "#64b5f6",
  //   2: "#ccc",
  //   3: "#f48fb1",
  // };

  return (
    <div className={styles.wrapper}>
      {/* 警告モーダル */}
      {showWarning && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
        >
          <div
            style={{
              backgroundColor: '#fff',
              padding: '32px',
              borderRadius: '16px',
              maxWidth: '500px',
              width: '90%',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
            <h2 style={{ marginBottom: '16px', fontSize: '1.5rem', color: '#dc2626' }}>
              Requirements not met
            </h2>
            <p style={{ marginBottom: '24px', fontSize: '1.1rem', lineHeight: '1.6' }}>
              You need <strong>{requiredWantCards - currentWantCards}</strong> more card(s) in “Like”.<br />
              Revert from the log and re-select your “Like” cards.
            </p>
            <button
              onClick={() => setShowWarning(false)}
              style={{
                padding: '12px 32px',
                fontSize: '1rem',
                fontWeight: 'bold',
                backgroundColor: '#3b82f6',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* 条件表示（左上） */}
      {/* 条件表示（左上） */}
      <div
        style={{
          position: 'fixed',
          top: '12px',
          left: '12px',
          padding: '10px 14px',
          backgroundColor: '#fef3c7',
          color: '#92400e',
          border: '2px solid #f59e0b',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: 'bold',
          zIndex: 100,
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          lineHeight: '1.5',
          minWidth: '280px',
        }}
      >
        <div style={{ marginBottom: '4px', fontSize: '0.85rem', color: '#78350f' }}>📋 Requirements <span style={{ fontWeight: 'bold', color: '#d97706' }}>(Individual phase 1/4)</span></div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            color: (currentWantCards >= requiredWantCards) ? '#065f46' : '#92400e'
          }}
        >
          <span>{(currentWantCards >= requiredWantCards) ? '✅' : '⏳'}</span>
          <span>• Like: at least {requiredWantCards} card(s)</span>
        </div>
        <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid #fbbf24', fontSize: '0.75rem' }}>
          Current: <span style={{ color: (currentWantCards >= requiredWantCards) ? '#065f46' : '#dc2626' }}>{currentWantCards}</span>
        </div>
      </div>

      {/* 移動ログパネル */}
      {logVisible && (
        <div
          className={styles.logPanel}
          style={{
            maxHeight: logExpanded ? "calc(100vh - 200px)" : "200px",
            overflowY: "auto",
            overflowX: "hidden",
            position: 'fixed',
            top: '1rem',
            right: '1rem',
            left: 'auto',
            padding: 0,
          }}
          onWheel={handleLogWheel}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              background: '#fff',
              padding: '12px 12px 14px',
              margin: 0,
              zIndex: 1,
              boxShadow: '0 6px 10px rgba(0,0,0,0.04)',
            }}
          >
            <h3 style={{ margin: 0 }}>Log</h3>
            <button
              className={styles.closeLogBtn}
              onClick={() => setLogVisible(false)}
              style={{
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              ✕ Close
            </button>
          </div>
          <ul style={{ listStyle: 'none', padding: '0 12px 12px', margin: 0, background: '#fff' }}>
            {[...logs].reverse().map((l) => {
              const polarityBadgeClass = {
                1: styles.logBadgeDontWant,
                2: styles.logBadgeNeutral,
                3: styles.logBadgeWantToGo,
              }[l.polarity];
              
              const polarityText = {
                1: "Don't like",
                2: "Neither",
                3: "Like",
              }[l.polarity];

              return (
                <li key={l.id} style={{ padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                  {l.user} selected "
                  <span 
                    style={{ 
                      color: '#2563eb', 
                      cursor: 'pointer', 
                      textDecoration: 'underline',
                      fontWeight: 600
                    }}
                    onClick={() => {
                        const card = findInitialCardByAnyTitle(l.card);
                      if (card) {
                        setCardPreview(card);
                      }
                    }}
                  >
                      {getCardTitleForDisplay(l.card)}
                  </span>
                  " as 
                  <span className={`${styles.logBadge} ${polarityBadgeClass}`}>
                    {polarityText}
                  </span>
                  {" "}
                  <button
                    className={styles.revertBtn}
                    onClick={() => handleRevert(l)}
                  >
                    Revert
                  </button>
                </li>
              );
            })}
          </ul>
          <div
            style={{
              position: 'sticky',
              bottom: 0,
              background: '#fff',
              padding: '12px',
              margin: 0,
              boxShadow: '0 -6px 10px rgba(0,0,0,0.04)',
            }}
          >
            <button
              className={styles.toggleLogBtn}
              onClick={() => setLogExpanded((f) => !f)}
            >
              {logExpanded ? "Collapse" : "Show more"}
            </button>
          </div>
        </div>
      )}

      {/* ログが閉じられている時の再表示ボタン */}
      {!logVisible && (
        <button
          onClick={() => setLogVisible(true)}
          style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            background: '#3b82f6',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            zIndex: 100,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          📋 Show log
        </button>
      )}

      {/* 大カード＋評価セクション（カードがある場合のみ） */}
      {currentCard && !showWarning && (
        <>
          <div className={styles.mainCardSection}>
            <div className={styles.cardTitle}>{currentCard.title}</div>
            
            {/* メインコンテンツエリア */}
            <div className={styles.contentWrapper}>
              {/* 左側: カード画像 */}
              <div className={styles.cardContainer}>
                <div
                  className={styles.largeCard}
                  onClick={() => setCardPreview(currentCard)}
                >
                  <img
                    src={currentCard.src}
                    alt={currentCard.title}
                  />

                  {/* 拡大アイコン */}
                  <div
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      width: 36,
                      height: 36,
                      backgroundColor: "rgba(59, 130, 246, 0.9)",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 3px 10px rgba(0,0,0,0.25)",
                      cursor: "pointer",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardPreview(currentCard);
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ width: 20, height: 20 }}
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                      <line x1="11" y1="8" x2="11" y2="14" />
                      <line x1="8" y1="11" x2="14" y2="11" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* 右側: 概要/詳細 */}
              <div className={styles.infoPanel}>
                <div className={styles.infoSection}>
                  <h3 className={styles.infoTitle}>Overview</h3>
                  <div className={styles.infoContent} style={{ textAlign: 'left', whiteSpace: 'pre-line' }}>
                    {cardInfo[currentCard.title]?.overview || "No overview available."}
                  </div>
                </div>
                <div className={styles.infoSection}>
                  <h3 className={styles.infoTitle}>Details</h3>
                  <div className={styles.infoContent} style={{ whiteSpace: 'pre-line', textAlign: 'left' }}>
                    {cardInfo[currentCard.title]?.details || "No details available."}
                  </div>
                </div>
              </div>
            </div>

            {/* 評価ボタン */}
            <div className={styles.polaritySection}>
              <div className={styles.polarityButtons}>
                <button 
                  className={`${styles.polarityBtn} ${styles.wantToGo}`}
                  onClick={() => handlePolaritySelect(3)}
                  disabled={isSubmitting}
                >
                  Like
                </button>
                <button 
                  className={`${styles.polarityBtn} ${styles.neutral}`}
                  onClick={() => handlePolaritySelect(2)}
                  disabled={isSubmitting}
                >
                  Neither
                </button>
                <button 
                  className={`${styles.polarityBtn} ${styles.dontWant}`}
                  onClick={() => handlePolaritySelect(1)}
                  disabled={isSubmitting}
                >
                  Don't like
                </button>
              </div>
            </div>
          </div>

      {/* 横スクロール可能なカード一覧 */}
      <div className={styles.cardScrollContainer}>
        <div className={styles.cardScrollWrapper}>
          {cards.map((card, index) => (
            <div
              key={card.id}
              className={`${styles.scrollCard} ${
                index === selectedIndex ? styles.scrollCardSelected : ""
              }`}
              onClick={() => {
                setSelectedIndex(index);
              }}
            >
              <img src={card.src} alt={card.title} />
              <div className={styles.scrollCardTitle}>{card.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 「すべて見る」ボタン */}
      <div style={{ textAlign: 'center', margin: '20px 0' }}>
        <button
          onClick={() => setShowAll(true)}
          style={{
            padding: '12px 32px',
            backgroundColor: '#3b82f6',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            fontSize: '1rem',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(59, 130, 246, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
          }}
        >
          View all
        </button>
      </div>
      {showAll && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowAll(false)}
        >
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            {cards.map((c, i) => (
              <div
                key={c.id}
                className={styles.modalCard}
                onClick={() => {
                  setSelectedIndex(i);
                  setShowAll(false);
                }}
              >
                <img src={c.src} alt={c.title} />
                <div className={styles.modalCardTitle}>{c.title}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 条件不足警告モーダル */}
      {showWarning && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              padding: "32px 24px",
              maxWidth: "420px",
              width: "90%",
              textAlign: "center",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
            <h2 style={{ marginBottom: "16px", fontSize: "1.5rem", color: "#dc2626" }}>
              Requirements not met
            </h2>
            <p style={{ marginBottom: "24px", fontSize: "1.1rem", lineHeight: "1.6", color: "#6b7280" }}>
              You need at least {Math.ceil(minStops / 2)} card(s) in “Like”.<br/>
              Current: <strong>{logs.filter(log => log.polarity === 3).length}</strong> / Required: <strong>{Math.ceil(minStops / 2)}</strong>
            </p>
            <button
              onClick={() => setShowWarning(false)}
              style={{
                padding: "12px 32px",
                fontSize: "1rem",
                fontWeight: "bold",
                backgroundColor: "#3b82f6",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* カードプレビューモーダル */}
      {cardPreview && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
            padding: "20px",
          }}
          onClick={() => setCardPreview(null)}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "90vw",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* カード名 */}
            <div
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#fff",
                textAlign: "center",
                textShadow: "0 2px 8px rgba(0,0,0,0.5)",
              }}
            >
              {cardPreview.title}
            </div>

            {/* 表と裏を並べて表示 */}
            <div
              style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                justifyContent: "center",
                alignItems: "flex-start",
              }}
            >
              {/* 表面 */}
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "1rem",
                    fontWeight: "600",
                    color: "#fff",
                    marginBottom: "8px",
                    textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                  }}
                >
                  Front
                </div>
                <img
                  src={cardPreview.src}
                  alt={`${cardPreview.title} - Front`}
                  style={{
                    width: "auto",
                    maxWidth: "350px",
                    maxHeight: "60vh",
                    height: "auto",
                    borderRadius: "12px",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                  }}
                />
              </div>

              {/* 裏面 */}
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "1rem",
                    fontWeight: "600",
                    color: "#fff",
                    marginBottom: "8px",
                    textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                  }}
                >
                  Back
                </div>
                <img
                  src={cardPreview.backSrc}
                  alt={`${cardPreview.title} - Back`}
                  style={{
                    width: "auto",
                    maxWidth: "350px",
                    maxHeight: "60vh",
                    height: "auto",
                    borderRadius: "12px",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                  }}
                />
              </div>
            </div>

            {/* 閉じるボタン */}
            <button
              onClick={() => setCardPreview(null)}
              style={{
                padding: "12px 32px",
                fontSize: "1rem",
                fontWeight: "bold",
                backgroundColor: "#3b82f6",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* マップボタン */}
      <MapButton />

      {/* ノートウィンドウ */}
      <NoteWindow currentPage="play" />
        </>
      )}
    </div>
  );
}
