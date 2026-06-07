"use client";

import React from "react";
import { reasonIcons } from "@/utils/reasonIcons";

export default function ReasonIconsPreviewPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: "28px 16px" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: "#0f172a" }}>Reason icon labels (Preview)</h1>
        <div style={{ marginTop: 8, color: "#475569" }}>This preview shows a short label under each icon.</div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: 12,
            marginTop: 16,
          }}
        >
          {reasonIcons.map((icon) => (
            <div
              key={icon.key}
              title={`${icon.fullText}`}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: 12,
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {icon.src ? (
                <img src={icon.src} alt={icon.fullText} style={{ width: 48, height: 48 }} />
              ) : (
                <div style={{ fontSize: 32, lineHeight: 1 }}>{icon.emoji}</div>
              )}
              <div style={{ fontSize: 13, fontWeight: 800, color: "#111827", letterSpacing: 0.5 }}>{icon.fullText}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20, fontSize: 12, color: "#64748b" }}>
          Hover to see the label. Legacy Japanese labels are supported via synonyms.
        </div>
      </div>
    </div>
  );
}
