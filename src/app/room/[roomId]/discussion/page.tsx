"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { usePreventBack } from "@/hooks/usePreventBack";
import MapButton from "@/components/MapButton";
import NoteWindow from "../components/NoteWindow";
import styles from "../play/page.module.css";
import { cards as allCards } from "@/data/cards";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../../../../lib/firebase";

export default function DiscussionPage() {
  const { roomId } = useParams();
  const { userName } = useUser();

  // ブラウザの戻るボタン無効化（play1の仕様を踏襲）
  usePreventBack();

  // ページ更新を防止（確認ダイアログ表示）
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
      return "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // 参加者情報の取得
  const [participants, setParticipants] = useState<Array<{ id: string; userName: string }>>([]);

  useEffect(() => {
    if (!roomId || typeof roomId !== "string") return;

    const unsub = onSnapshot(
      doc(db, "rooms", roomId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setParticipants([]);
          return;
        }
        const data = snapshot.data();
        const parts = data?.participants || {};
        const list = Object.entries(parts).map(([id, value]) => {
          const valueData = value as any;
          const name = typeof valueData === 'string' 
            ? (valueData.trim().length > 0 ? valueData.trim() : id)
            : (valueData?.name?.trim() || id);
          return {
            id,
            userName: name,
          };
        });
        setParticipants(list);
      }
    );

    return () => unsub();
  }, [roomId]);

  // Card overview/details are intentionally omitted here to keep the UI fully English.
  // (The previous Japanese dataset was removed.)
  const cardInfo: Record<string, { overview: string; details: string }> = {
    "Mario Kart: Bowser's Challenge": {
      overview:
        "Race your way to victory!\nIconic Mario Kart courses have been brought to life\nwith cutting-edge technology.\nChallenge enemies with shells!\nAim for the finish line with Mario and Peach!\nThe world's first interactive Mario Kart theme park ride will leave you with a rush of adrenaline!",
      details:
        "Attraction Features: Full of Thrills and Screams\nHeight Requirement: At least 122 cm\nWhen accompanied by a supervising companion: Guest must be 107 cm or taller\nTime Requirement: About 5 minutes\nCapacity: 4 people (2 rows of 2)\nAttraction Requirements: Safety Bar, Seat Width Check\nService/Support: Wigs OK, Has Single Rider Line, Child Switch Available, Wheelchair Accessible\nAverage Wait Time (August 2024): Weekdays 118 minutes / Weekends 106 minutes",
    },
  };

  // 表示用カード一覧（全39枚）
  const [cards] = useState(allCards);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentCard = useMemo(() => cards[selectedIndex] ?? null, [cards, selectedIndex]);
  const [showAll, setShowAll] = useState(false);
  const [cardPreview, setCardPreview] = useState<typeof allCards[number] | null>(null);
  const [indexBeforeModal, setIndexBeforeModal] = useState<number>(0); // モーダルを開く前のインデックスを記憶

  const overviewText = cardInfo[currentCard?.title ?? ""]?.overview || "No overview available.";
  const detailsText = cardInfo[currentCard?.title ?? ""]?.details || "No details available.";

  // 画面の高さに合わせて全UIを縮小して収める（playと同様）
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const updateScale = () => {
      const h = window.innerHeight || 0;
      if (h < 720) setScale(0.85);
      else if (h < 820) setScale(0.9);
      else if (h < 900) setScale(0.95);
      else setScale(1);
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  // 条件・投票ボタン・ログ関連のUIと処理は削除（議論のみ）

  if (!currentCard) return null;

  return (
    <div className={styles.wrapper}>
      {/* 参加者リスト（右上） */}
      <div
        style={{
          position: "fixed",
          top: "12px",
          right: "12px",
          padding: "12px 16px",
          backgroundColor: "#fff",
          border: "2px solid #3b82f6",
          borderRadius: "8px",
          fontSize: "0.85rem",
          fontWeight: "bold",
          zIndex: 100,
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          maxHeight: "calc(100vh - 24px)",
          overflowY: "auto",
        }}
      >
        <div style={{ color: "#3b82f6", marginBottom: "8px", fontSize: "0.9rem" }}>
          Participants
        </div>
        {participants.map((p) => (
          <div
            key={p.id}
            style={{
              color: "#374151",
              paddingLeft: "4px",
              marginBottom: "4px",
              whiteSpace: "nowrap",
            }}
          >
            • {p.userName}
          </div>
        ))}
      </div>

      <div className={styles.mainCardSection} style={{ transform: `scale(${scale})` }}>
        <div className={styles.cardTitle}>{currentCard.title}</div>

        {/* メインコンテンツエリア */}
        <div className={styles.contentWrapper}>
          {/* 左側: カード画像 */}
          <div className={styles.cardContainer}>
            <div className={styles.largeCard} onClick={() => setCardPreview(currentCard)}>
              <img src={currentCard.frontSrc} alt={currentCard.title} />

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
              <div className={styles.infoContent} style={{ whiteSpace: "pre-line", textAlign: "left" }}>
                {overviewText}
              </div>
            </div>
            <div className={styles.infoSection}>
              <h3 className={styles.infoTitle}>Details</h3>
              <div className={styles.infoContent} style={{ whiteSpace: "pre-line", textAlign: "left" }}>
                {detailsText}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 横スクロール可能なカード一覧 */}
      <div className={styles.cardScrollContainer}>
        <div className={styles.cardScrollWrapper}>
          {cards.map((card, index) => (
            <div
              key={card.id}
              className={`${styles.scrollCard} ${index === selectedIndex ? styles.scrollCardSelected : ""}`}
              onClick={() => {
                setSelectedIndex(index);
              }}
            >
              <img src={card.frontSrc} alt={card.title} />
              <div className={styles.scrollCardTitle}>{card.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* "View all" button */}
      <div style={{ textAlign: 'center', margin: '20px 0' }}>
        <button
          onClick={() => {
            setIndexBeforeModal(selectedIndex);
            setShowAll(true);
          }}
          style={{
            padding: '12px 32px',
            backgroundColor: '#3b82f6',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '600',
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
        <div className={styles.modalOverlay} onClick={() => {
          setSelectedIndex(indexBeforeModal); // 元のインデックスに戻す
          setShowAll(false);
        }}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            {cards.map((c, i) => (
              <div
                key={c.id}
                className={styles.modalCard}
                onClick={() => {
                  setSelectedIndex(i);
                  setShowAll(false);
                }}
              >
                <img src={c.frontSrc} alt={c.title} />
                <div className={styles.modalCardTitle}>{c.title}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* カードプレビューモーダル（表裏並べて表示） */}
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

            <div
              style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                justifyContent: "center",
                alignItems: "flex-start",
              }}
            >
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
                  src={cardPreview.frontSrc}
                  alt={`${cardPreview.title} - 表`}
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
                  alt={`${cardPreview.title} - 裏`}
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

      {/* マップボタン＆ノート */}
      <MapButton />
      <NoteWindow currentPage="discussion" />
    </div>
  );
}
