"use client";

import React, { useState } from "react";
import styles from "./MapButton.module.css";

export default function MapButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* フローティングマップボタン */}
      <button
        className={styles.floatingButton}
        onClick={() => setIsOpen(true)}
        aria-label="Open map"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z" />
          <line x1="8" y1="2" x2="8" y2="18" />
          <line x1="16" y1="6" x2="16" y2="22" />
        </svg>
        <span className={styles.buttonText}>Map</span>
      </button>

      {/* マップモーダル */}
      {isOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>USJ Park Map</h2>
              <button
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className={styles.modalBody}>
              <img
                src="/map/usj-map.png"
                alt="USJ park map"
                className={styles.mapImage}
                onError={(e) => {
                  // 画像が読み込めない場合のフォールバック
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent && !parent.querySelector('.mapPlaceholder')) {
                    const placeholder = document.createElement('div');
                    placeholder.className = 'mapPlaceholder';
                    placeholder.style.cssText = `
                      width: 100%;
                      height: 500px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                      color: white;
                      font-size: 18px;
                      font-weight: 600;
                      border-radius: 12px;
                      flex-direction: column;
                      gap: 16px;
                    `;
                    placeholder.innerHTML = `
                      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z" />
                        <line x1="8" y1="2" x2="8" y2="18" />
                        <line x1="16" y1="6" x2="16" y2="22" />
                      </svg>
                      <div>USJ Park Map</div>
                      <div style="font-size: 14px; opacity: 0.8;">Please place the map image at /public/map/usj-map.png</div>
                    `;
                    parent.appendChild(placeholder);
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
