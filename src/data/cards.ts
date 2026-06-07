export type CardData = {
  id: number;
  title: string;
  legacyTitle?: string;
  frontSrc: string;  // 表面
  backSrc: string;   // 裏面
};

const cardTitles = [
  "Jaws",
  "Amity Boardwalk Games",
  "WaterWorld",
  "The Dragon's Pearl",
  "Lombard's Landing",
  "Lost World Restaurant",
  "Jurassic Park Dinosaur Meet & Greet",
  "The Flying Dinosaur",
  "Detective Conan 4-D Live Show: Jewel in the Starry Sky",
  "Kuromi Live",
  "Parkside Grill",
  "SAIDO",
  "Delicious Me! The Cookie Kitchen",
  "Space Killer",
  "Minion Crazy Ice",
  "Despicable Me Minion Mayhem",
  "Mario Kart: Bowser's Challenge",
  "Yoshi's Adventure",
  "Toad's Cafe",
  "Pit Stop Popcorn",
  "Three Broomsticks",
  "Ollivanders",
  "Harry Potter and the Forbidden Journey",
  "Flight of the Hippogriff",
  "Hollywood Dream - The Ride",
  "Playing with Curious George",
  "Sing On Tour",
  "Studio Stars Restaurant",
  "Beverly Hills Boulangerie",
  "Hello Kitty's Corner Cafe",
  "Snoopy Backlot Cafe",
  "Hello Kitty's Ribbon Collection",
  "Elmo's Go-Go Skateboard",
  "Elmo's Bubble Bubble",
  "Elmo's Little Drive",
  "Hello Kitty's Cupcake Dream",
  "Big Bird's Big Top Circus",
  "Flying Snoopy",
  "Moppy's Balloon Trip",
];

// Legacy Japanese titles for backward compatibility with existing Firestore logs.
const legacyCardTitlesJa = [
  "ジョーズ",
  "アミティ・ボードウォーク・ゲーム",
  "ウォーターワールド",
  "ザ・ドラゴン・パール",
  "ロンバーズ・ランディング",
  "ロストワールド・レストラン",
  "ジュラシック・パーク・ダイナソー・ミート&グリート",
  "ザ・フライング・ダイナソー",
  "名探偵コナン 4-D ライブ・ショー ~星空の宝石(ジュエル)~",
  "クロミ・ライブ",
  "パークサイド・グリル",
  "SAIDO",
  "デリシャス・ミー！ザ・クッキー・キッチン",
  "スペース・キラー",
  "ミニオン・ハチャメチャ・アイス",
  "ミニオン・ハチャメチャ・ライド",
  "マリオカート ~クッパの挑戦状~",
  "ヨッシー・アドベンチャー",
  "キノピオカフェ",
  "ピットストップ・ポップコーン",
  "三本の箒",
  "オリバンダーの店",
  "ハリー・ポッター・アンド・ザ・フォービドゥン・ジャーニー",
  "フライト・オブ・ザ・ヒッポグリフ",
  "ハリウッド・ドリーム・ザ・ライド",
  "プレイング・ウィズおさるのジョージ",
  "シング・オン・ツアー",
  "スタジオ・スターズ・レストラン",
  "ビバリーヒルズ・ブランジェリー",
  "ハローキティのコーナーカフェ",
  "スヌーピー・バックロット・カフェ",
  "ハローキティのリボン・コレクション",
  "エルモのゴーゴー・スケートボード",
  "エルモのバブル・バブル",
  "エルモのリトル・ドライブ",
  "ハローキティのカップケーキ・ドリーム",
  "ビッグバードのビッグトップ・サーカス",
  "フライング・スヌーピー",
  "モッピーのバルーン・トリップ",
];

export const cards: CardData[] = Array.from({ length: 39 }, (_, i) => {
  const id = i + 1;
  return {
    id,
    title: cardTitles[i],
    legacyTitle: legacyCardTitlesJa[i],
    frontSrc: `/pngs/USJ_${id}_surface-1.png`,
    backSrc: `/pngs/back/USJ_${id}_back-1.png`,
  };
});

export const findCardByAnyTitle = (titleRaw: string | undefined): CardData | undefined => {
  const title = (titleRaw || "").trim();
  if (!title) return undefined;
  return cards.find((c) => c.title === title || c.legacyTitle === title);
};
