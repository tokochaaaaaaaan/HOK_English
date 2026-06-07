export type ReasonIcon = {
  key: string;
  emoji: string;
  fullText: string; // 正式ラベル（play2/waiting準拠）
  src?: string;     // public配下のアイコンパス（存在する場合）
  synonyms?: string[]; // 旧ラベルや短縮形（play3/resultの旧定義など）
};

export const reasonIcons: ReasonIcon[] = [
  { key: "gourmet",    emoji: "🍴", fullText: "Local food",          src: "/emoji/gourmet.svg", synonyms: ["ご当地グルメ", "食事", "食"] },
  { key: "photo",      emoji: "📷", fullText: "Photo spot",          src: "/emoji/photo.svg",   synonyms: ["写真映え", "写"] },
  { key: "thrill",     emoji: "🎢", fullText: "Thrill",              src: "/emoji/thrill.svg",  synonyms: ["スリル", "激"] },
  { key: "experience", emoji: "🏃", fullText: "Experience",          src: "/emoji/experience.svg", synonyms: ["体験", "体"] },
  { key: "shopping",   emoji: "🛍", fullText: "Shopping",            src: "/emoji/shopping.svg", synonyms: ["買い物", "買"] },
  { key: "design",     emoji: "🖼", fullText: "Design & architecture", src: "/emoji/design.svg",   synonyms: ["建築・デザイン", "建築"] },
  { key: "scenery",    emoji: "🏞", fullText: "Scenery",             src: "/emoji/scenery.svg",  synonyms: ["景色", "景"] },
  { key: "time",       emoji: "⏱", fullText: "Time",                src: "/emoji/time.svg",     synonyms: ["時間", "時"] },
  { key: "cost",       emoji: "💰", fullText: "Value for money",     src: "/emoji/cost.svg",     synonyms: ["コスパ", "¥"] },
  { key: "friends",    emoji: "🤝", fullText: "With friends",        src: "/emoji/friends.svg",  synonyms: ["友達と一緒に", "友"] },
  { key: "family",     emoji: "👪", fullText: "Family-friendly",     src: "/emoji/family.svg",   synonyms: ["家族向け", "家"] },
  { key: "relax",      emoji: "🧘", fullText: "Relax",               src: "/emoji/relax.svg",    synonyms: ["リラックス", "休"] },
  { key: "other",      emoji: "❗", fullText: "Other",               src: "/emoji/other.svg",    synonyms: ["その他", "他"] },
];

export const findIconByLabel = (labelRaw: string | undefined): ReasonIcon | undefined => {
  const label = (labelRaw || "").trim();
  if (!label) return undefined;
  // 正式ラベル一致
  let icon = reasonIcons.find(i => i.fullText === label);
  if (icon) return icon;
  // 同義語一致
  icon = reasonIcons.find(i => (i.synonyms || []).includes(label));
  return icon;
};

// Parse a reason string into an emoji (if known) and a free-form text.
// e.g. "Design & architecture:I like the museum facade" -> emoji: 🖼, text: I like the museum facade
//      "Design & architecture" -> emoji: 🖼, text: "" (do not show the label itself)
//      "Photo spot:Want to post on Instagram" -> emoji: 📷, text: Want to post on Instagram
//      "Custom reason only" -> emoji: undefined, text: Custom reason only
export const parseReason = (reasonRaw: string | undefined): { emoji?: string; text?: string } => {
  const result: { emoji?: string; text?: string } = {};
  const reason = (reasonRaw || "").trim();
  if (!reason) return result;

  const colonIndex = reason.indexOf(":");
  if (colonIndex !== -1) {
    const iconPart = reason.substring(0, colonIndex).trim();
    const customPart = reason.substring(colonIndex + 1).trim();
    const icon = findIconByLabel(iconPart);
    if (icon) result.emoji = icon.emoji;
    // Do not display the label itself; display only the free-form part.
    result.text = customPart || "";
    return result;
  }

  // No colon: label-only or free-form-only
  const iconOnly = findIconByLabel(reason);
  if (iconOnly) {
    result.emoji = iconOnly.emoji;
    result.text = ""; // Do not display the label text
    return result;
  }

  // Otherwise treat it as free-form text
  result.text = reason;
  return result;
};
