// src/app/room/[roomId]/page.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { usePreventBack } from "@/hooks/usePreventBack";
import { doc, getDoc, updateDoc, onSnapshot, runTransaction } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { addAuthKey } from "../../../../lib/firebase-auth";

export default function RoomPage() {
  const { roomId } = useParams();
  const router = useRouter();
  const { userName } = useUser();

  // ブラウザの戻るボタンを無効化
  usePreventBack();

  const [roomData, setRoomData] = useState<any>(null);
  const [minStops, setMinStops] = useState<number>(6);
  const [startPhase, setStartPhase] = useState<"solo" | "discussion">("solo");
  const hasNavigatedRef = useRef(false);

  // Join room (ensure current user is in participants)
  useEffect(() => {
    if (!roomId || typeof roomId !== "string") return;
    if (!userName) return;
    (async () => {
      try {
        const ref = doc(db, "rooms", roomId);
        await runTransaction(db, async (transaction) => {
          const snap = await transaction.get(ref);
          if (!snap.exists()) {
            alert("Room not found.");
            router.push("/");
            return;
          }
          const data = snap.data() as any;
          const parts = data.participants || {};
          const alreadyJoined = Object.values(parts).some((p: any) => {
            const val = typeof p === "string" ? p : p?.name;
            return val === userName;
          });
          if (alreadyJoined) return;
          const userId = crypto.randomUUID();
          transaction.update(ref, {
            participants: {
              ...parts,
              [userId]: {
                name: userName,
                joinedAt: Date.now(),
              },
            },
          });
        });
      } catch (error) {
        console.error("Error joining room:", error);
        setTimeout(() => window.location.reload(), 1000);
      }
    })();
  }, [roomId, userName, router]);

  // Subscribe room data (also watch gameStarted)
  useEffect(() => {
    if (!roomId || typeof roomId !== "string") return;
    const roomRef = doc(db, "rooms", roomId);
    const unsub = onSnapshot(roomRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as any;
      setRoomData(data);
      if (data.minStops !== undefined) setMinStops(data.minStops);
      if (data.startPhase !== undefined) setStartPhase(data.startPhase);

      if (data.gameStarted && !hasNavigatedRef.current) {
        hasNavigatedRef.current = true;
        router.push(`/room/${roomId}/second`);
      }
    });
    return () => unsub();
  }, [roomId, router]);

  // 「ゲーム開始」クリック時
  const handleStartGame = async () => {
    const parts = roomData?.participants || {};
    const cnt = Object.keys(parts).length;
    if (cnt < 2) {
      alert("Waiting for at least 2 participants.");
      return;
    }
    // Firestore にフラグを書き込む
    if (!roomId || typeof roomId !== 'string') return;
    const roomRef = doc(db, "rooms", roomId);
    await updateDoc(roomRef, addAuthKey({
      minStops,
      startPhase,
      gameStarted: true,
    }));
    // ホスト自身も常にsecondに遷移
    router.push(`/room/${roomId}/second`);
  };

  if (!roomData) return null;

  const participantCount = Object.keys(roomData.participants || {}).length;

  // 必要な「行きたい」カード枚数を計算（半分以上）
  const requiredWantCards = Math.ceil(minStops / 2);

  return (
    <>
      {/* Back button (top-left) */}
      <button
        onClick={() => router.push('/')}
        style={{
          position: "fixed",
          top: "16px",
          left: "16px",
          padding: "8px 16px",
          backgroundColor: "#6c757d",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "0.9rem",
          zIndex: 1000,
          boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
        }}
      >
        ← Back to Home
      </button>

      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: "#fff",
          padding: "32px",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          width: "360px",
          textAlign: "center",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h2 style={{ marginBottom: "8px" }}>User: {userName}</h2>
      <h3 style={{ marginBottom: "16px", color: "#555" }}>Room ID: {roomId}</h3>

      <div style={{ textAlign: "left", marginBottom: "24px" }}>
        <strong>Participants ({participantCount}/4)</strong>
        <ul style={{ listStyle: "none", padding: 0, margin: "8px 0" }}>
          {Object.entries(roomData.participants || {})
            .map(([id, data]: [string, any]) => ({
              id,
              name: typeof data === 'string' ? data : data?.name || id,
              joinedAt: typeof data === 'string' ? 0 : (data?.joinedAt || 0),
            }))
            .sort((a, b) => a.joinedAt - b.joinedAt)
            .map(({ id, name }) => (
              <li key={id} style={{ margin: "4px 0" }}>• {name}</li>
            ))}
        </ul>
      </div>

      {roomData.host === userName ? (
        <>
          {/* 周遊数入力 */}
          <div style={{ textAlign: "left", marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "4px", fontWeight: "bold" }}>
              Minimum number of stops:
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={minStops}
              onChange={e => setMinStops(+e.target.value)}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
                fontSize: "0.9rem",
              }}
            />
          </div>

          {/* フェーズ選択 */}
          <div style={{ textAlign: "left", marginBottom: "24px" }}>
            <label style={{ display: "block", marginBottom: "4px", fontWeight: "bold" }}>
              Which phase do you want to start from?
            </label>
            <select
              value={startPhase}
              onChange={e => setStartPhase(e.target.value as any)}
              style={{
                width: "100%",
                padding: "8px",
                fontSize: "0.9rem",
                lineHeight: 1.4,
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            >
              <option value="solo">Individual phase (organize your thoughts)</option>
              <option value="discussion">Discussion phase (start with a group discussion)</option>
            </select>
          </div>

          {/* ゲーム開始ボタン */}
          <button
            onClick={handleStartGame}
            style={{
              width: "100%",
              padding: "12px 0",
              backgroundColor: "#28a745",
              color: "#fff",
              fontSize: "1rem",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Start game
          </button>
        </>
      ) : (
        /* ゲスト画面 */
        <div style={{
          textAlign: "center",
          padding: "24px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          border: "1px solid #e9ecef",
          color: "#0f172a",
          fontSize: "1rem",
          lineHeight: 1.5,
          fontWeight: 700,
        }}>
          📍 The host is setting the<br />minimum number of stops
          <div style={{ marginTop: "8px", fontSize: "0.9rem", color: "#0f172a", fontWeight: 700 }}>
            Please wait...
          </div>
        </div>
      )}
      </div>
    </>
  );
}
