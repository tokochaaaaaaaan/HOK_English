import { findCardByAnyTitle } from "@/data/cards";

export type CardInfo = {
  overview: string;
  details: string;
};

export const cardInfoByTitle: Record<string, CardInfo> = {
  "Jaws": {
    overview:
      "A suspense-filled boat tour where a giant man-eating shark turns a peaceful harbor cruise into a fight for survival.",
    details:
      "Features: Thrilling, family-friendly, splash possible\nService: Photo service\nHeight requirement: 122 cm\nWith supervising companion: No minimum height\nDuration: About 7 minutes\nCapacity: 48 guests (8 rows of 6)\nRide requirement: Small children must be able to sit alone\nType: Ride attraction\nSupport: Wigs OK, single rider, child switch, wheelchair accessible\nAverage wait: Sunny 55 min / Rainy 25 min",
  },
  "Amity Boardwalk Games": {
    overview:
      "A carnival game area by the Amity lagoon where you can take a break from rides and shows and try to win cute prizes.",
    details:
      "Fee: Paid attraction\nHeight requirement: None\nType: Game",
  },
  "WaterWorld": {
    overview:
      "A massive live action stunt show with explosions, gunfire, and intense water battles that put you right in the middle of the movie world.",
    details:
      "Features: Thrilling, splash possible\nHeight requirement: None\nDuration: About 20 minutes\nCapacity: 3,220 guests\nType: Show attraction\nSupport: Assistance dogs, wigs, pregnancy-friendly, wheelchair accessible",
  },
  "The Dragon's Pearl": {
    overview:
      "A Chinese restaurant set in San Francisco's Chinatown area.",
    details:
      "Service type: Quick service\nMenu: Low-allergen options, Chinese dishes, noodles\nPayment: Credit cards accepted\nHours: 10:00-17:00\nPrice range: JPY 1,000-2,000",
  },
  "Lombard's Landing": {
    overview:
      "A limited-time park restaurant that combines seasonal food with entertainment tied to special events and attractions.",
    details:
      "Service type: Quick service\nMenu: Low-allergen options, kids' menu\nHours: Ask a crew member for current hours\nPrice range: Unknown",
  },
  "Lost World Restaurant": {
    overview:
      "A hidden jungle restaurant in the Jurassic Park area.",
    details:
      "Service type: Quick service\nMenu: Low-allergen options, kids' menu, sandwiches, burgers\nPayment: Credit cards accepted\nHours: 10:30-18:00\nPrice range: JPY 1,000-2,000",
  },
  "Jurassic Park Dinosaur Meet & Greet": {
    overview:
      "A close-up encounter with powerful dinosaurs and baby dinos in a subtropical jungle setting.",
    details:
      "Features: Recommended for kids, family-friendly\nAge restriction: None\nHeight requirement: None\nType: Stage and street show",
  },
  "The Flying Dinosaur": {
    overview:
      "An extreme flying coaster where a raging pteranodon grabs you and sends you soaring face down through the Jurassic Park sky.",
    details:
      "Features: High thrill\nService: Photo service\nHeight requirement: 132-198 cm\nWith supervising companion: 132 cm or taller\nNo loose items: Lockers and metal detector check\nDuration: About 3 minutes\nRide requirement: Safety bar and seat width check\nSupport: Single rider, child switch, wheelchair accessible\nType: Ride attraction\nAverage wait: Sunny 72 min / Rainy 28 min",
  },
  "Detective Conan 4-D Live Show: Jewel in the Starry Sky": {
    overview:
      "A next-generation theater experience that drops you into the world of Detective Conan with live performers, 3D visuals, and physical effects.",
    details:
      "Features: Family-friendly, 3D/4D, splash possible\nHeight requirement: None\nDuration: About 30 minutes\nCapacity: 750 guests\nRide requirement: Small children must be able to sit alone\nType: Show attraction\nSupport: Assistance dogs, wigs, wheelchair accessible\nAverage wait: Sunny 42 min / Rainy 36 min",
  },
  "Kuromi Live": {
    overview:
      "A cute and rock-inspired live stage where you can sing and dance along with My Melody and Kuromi.",
    details:
      "Features: Recommended for kids, family-friendly\nAge restriction: None\nHeight requirement: None\nType: Stage show",
  },
  "Parkside Grill": {
    overview:
      "A scenic full-service restaurant where you can enjoy aged beef and beer in a relaxed setting.",
    details:
      "Service type: Full service\nMenu: Low-allergen options, kids' menu, Western dishes, bar drinks, plant-based menu, premium allergen menu\nService: Priority seating\nPayment: Credit cards accepted\nHours: 10:30-19:30\nPrice range: JPY 3,000 and up",
  },
  "SAIDO": {
    overview:
      "A stylish Japanese restaurant with a Manhattan apartment facade and a polished dining atmosphere.",
    details:
      "Service type: Full service\nMenu: Low-allergen options, kids' menu, Japanese dishes, noodles, rice dishes, bar drinks, premium allergen menu\nPayment: Credit cards accepted\nHours: 10:30-20:00\nPrice range: JPY 2,000-3,000",
  },
  "Delicious Me! The Cookie Kitchen": {
    overview:
      "A Minions snack spot serving cookie sandwiches made by a whimsical cookie machine, plus sundaes and drinks.",
    details:
      "Service type: Quick service\nMenu: Sweets and Minion-themed food\nPayment: Credit cards accepted\nHours: 09:30-18:00\nPrice range: Up to JPY 1,000",
  },
  "Space Killer": {
    overview:
      "A bazooka-style carnival game inspired by the Minions' favorite pastime, with prizes for successful players.",
    details:
      "Fee: Paid attraction\nHeight requirement: None\nType: Game",
  },
  "Minion Crazy Ice": {
    overview:
      "A chaotic ice race where the Minions accidentally freeze the area and send guests sliding across a wildly unpredictable rink.",
    details:
      "Features: Recommended for kids, splash possible\nHeight requirement: 122 cm\nWith supervising companion: 92 cm or taller\nDuration: About 1.5 minutes\nCapacity: 4 guests (2 rows of 2)\nRide requirement: Safety bar and seat width check\nSupport: Wigs OK, child switch, wheelchair accessible\nType: Ride attraction\nAverage wait: Sunny 42 min / Rainy 19 min",
  },
  "Despicable Me Minion Mayhem": {
    overview:
      "A high-energy dome ride that throws you into the middle of the Minions' hilarious and chaotic adventure.",
    details:
      "Features: Recommended for kids, thrilling\nHeight requirement: 122 cm\nWith supervising companion: 102 cm or taller\nDuration: About 25 minutes\nCapacity: 8 guests (2 rows of 4)\nRide requirement: Safety bar and seat width check\nSupport: Wigs OK, single rider, child switch, wheelchair accessible\nType: Ride attraction\nAverage wait: Sunny 57 min / Rainy 39 min",
  },
  "Mario Kart: Bowser's Challenge": {
    overview:
      "Race through the world of Mario Kart, throw shells at enemies, and charge toward the finish with Mario and Peach in a groundbreaking interactive ride.",
    details:
      "Features: High thrill\nHeight requirement: 122 cm\nWith supervising companion: 107 cm or taller\nDuration: About 5 minutes\nCapacity: 4 guests (2 rows of 2)\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nSupport: Wigs OK, single rider, child switch, wheelchair accessible\nAverage wait: Sunny 100 min / Rainy 95 min",
  },
  "Yoshi's Adventure": {
    overview:
      "Ride on Yoshi's back and go on a treasure hunt across the Mushroom Kingdom while searching for Captain Toad's missing eggs.",
    details:
      "Features: Recommended for kids, family-friendly\nService: Photo service\nHeight requirement: 122 cm\nWith supervising companion: 92 cm or taller\nDuration: About 5 minutes\nCapacity: 2 guests\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nSupport: Wigs OK, child switch, wheelchair accessible\nAverage wait: Sunny 72 min / Rainy 52 min",
  },
  "Toad's Cafe": {
    overview:
      "A cheerful restaurant inside Toad House where Chef Toad serves playful meals while the Mushroom Kingdom bustles outside the windows.",
    details:
      "Note: Timed entry tickets may be distributed and end once the planned quantity is reached\nService type: Quick service\nMenu: Low-allergen options, kids' menu, Western dishes, sandwiches, burgers, plant-based menu, premium allergen menu\nPayment: Credit cards accepted\nHours: 09:00-21:00\nPrice range: JPY 1,000-2,000",
  },
  "Pit Stop Popcorn": {
    overview:
      "A popcorn stand where you can recharge after the excitement of kart racing.",
    details:
      "Service type: Quick service\nMenu: Snacks\nPayment: Credit cards accepted\nHours: 08:30-21:30\nPrice range: JPY 3,000 and up",
  },
  "Three Broomsticks": {
    overview:
      "A long-established Hogsmeade pub and inn loved by Hogwarts students and teachers, with a dramatic timber interior and soaring ceiling.",
    details:
      "Service type: Quick service\nMenu: Low-allergen options, kids' menu, plant-based menu\nPayment: Credit cards accepted\nHours: 09:30-20:30\nPrice range: JPY 2,000-3,000",
  },
  "Ollivanders": {
    overview:
      "Step inside a dusty wand shop stacked to the ceiling and watch the classic moment when the wand chooses the wizard.",
    details:
      "Features: Recommended for kids, family-friendly\nHeight requirement: None\nDuration: About 10 minutes\nType: Show attraction\nSupport: Assistance dogs, wigs, pregnancy-friendly, wheelchair accessible\nAverage wait: Sunny 21 min / Rainy 17 min",
  },
  "Harry Potter and the Forbidden Journey": {
    overview:
      "Join Harry Potter on a powerful magical adventure with intense visuals, dragon fire, and Dementor cold that hit your whole body.",
    details:
      "Features: High thrill\nService: Photo service\nHeight requirement: 122 cm\nNo loose items: Lockers available\nDuration: About 5 minutes\nCapacity: 4 guests\nSupport: Wigs OK, single rider, child switch, wheelchair accessible\nType: Ride attraction\nAverage wait: Sunny 92 min",
  },
  "Flight of the Hippogriff": {
    overview:
      "A family-friendly coaster that lets you soar with a hippogriff after learning the proper approach from Hagrid.",
    details:
      "Features: Thrilling\nHeight requirement: 122-195 cm\nWith supervising companion: 92 cm or taller\nNo loose items: No lockers\nDuration: About 2 minutes\nCapacity: 16 guests\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nSupport: Child switch, wheelchair accessible\nAverage wait: Sunny 78 min / Rainy 46 min",
  },
  "Hollywood Dream - The Ride": {
    overview:
      "A flying-style coaster that pairs intense drops and speed with your choice of background music.",
    details:
      "Features: High thrill\nHeight requirement: 132 cm or taller\nWith supervising companion: 132 cm or taller\nNo loose items: Lockers and metal detector check\nDuration: About 3 minutes\nCapacity: 36 guests (9 rows of 4)\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nSupport: Single rider, child switch, wheelchair accessible\nAverage wait: Sunny 88 min / Rainy 54 min",
  },
  "Playing with Curious George": {
    overview:
      "A live show attraction where the endlessly curious George invites families into a playful and expressive world.",
    details:
      "Features: Recommended for kids, family-friendly\nHeight requirement: None\nDuration: About 20 minutes\nCapacity: 300 guests\nType: Show attraction\nSupport: Assistance dogs, wigs, pregnancy-friendly, wheelchair accessible",
  },
  "Sing On Tour": {
    overview:
      "A musical theater show featuring the beloved singers from Sing performing hit songs live on stage.",
    details:
      "Features: Recommended for kids\nHeight requirement: None\nDuration: About 20 minutes\nCapacity: 506 guests\nType: Show attraction\nSupport: Assistance dogs, wigs, pregnancy-friendly, wheelchair accessible",
  },
  "Studio Stars Restaurant": {
    overview:
      "A movie-studio cafeteria with a broad menu for the whole family, including services that make dining easier for parents with children.",
    details:
      "Service type: Quick service\nMenu: Low-allergen options, kids' menu, Western dishes, rice dishes, baby food, no-pork/no-alcohol options, premium allergen menu\nPayment: Credit cards accepted\nHours: 09:00-21:00\nPrice range: JPY 1,000-2,000",
  },
  "Beverly Hills Boulangerie": {
    overview:
      "A French-style cafe on a Beverly Hills street corner serving sandwiches and sweets.",
    details:
      "Service type: Quick service\nMenu: Sweets, sandwiches, burgers, plant-based menu\nPayment: Credit cards accepted\nHours: 08:00-22:00\nPrice range: JPY 1,000-2,000",
  },
  "Hello Kitty's Corner Cafe": {
    overview:
      "A snack stop filled with especially cute Hello Kitty-themed treats.",
    details:
      "Service type: Quick service\nMenu: Sweets, snacks\nPayment: Credit cards accepted\nHours: 08:00-22:00\nPrice range: Up to JPY 1,000",
  },
  "Snoopy Backlot Cafe": {
    overview:
      "A casual cafe where Snoopy and friends gather.",
    details:
      "Service type: Quick service\nMenu: Low-allergen options, kids' menu, sweets, noodles, pasta, sandwiches, burgers, baby food\nPayment: Credit cards accepted\nHours: 09:00-20:00\nPrice range: JPY 1,000-2,000",
  },
  "Hello Kitty's Ribbon Collection": {
    overview:
      "Explore Hello Kitty's stylish studio, enjoy the playful decor, and take a commemorative photo together.",
    details:
      "Features: Recommended for kids, family-friendly\nService: Photo service\nRecommended age: 3-6 years old\nAge restriction: None\nHeight requirement: None\nType: Playland / other\nSupport: Assistance dogs, wigs, pregnancy-friendly, wheelchair accessible\nAverage wait: Sunny 44 min / Rainy 34 min",
  },
  "Elmo's Go-Go Skateboard": {
    overview:
      "Ride a giant skateboard with Elmo as it dashes and swings across the slope with unpredictable motion.",
    details:
      "Features: Recommended for kids, thrilling\nHeight requirement: 122 cm\nWith supervising companion: 92 cm or taller\nDuration: About 2 minutes\nCapacity: 32 guests\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nSupport: Wigs OK, single rider, child switch, wheelchair accessible\nAverage wait: Sunny 41 min / Rainy 17 min",
  },
  "Elmo's Bubble Bubble": {
    overview:
      "A gentle indoor boat ride where you float through Elmo's dream world aboard Dorothy the goldfish.",
    details:
      "Features: Recommended for kids, family-friendly, splash possible\nHeight requirement: 122 cm\nWith supervising companion: 92 cm or taller\nDuration: About 3 minutes\nCapacity: 2 guests\nType: Ride attraction\nSupport: Wigs OK, child switch, wheelchair accessible\nAverage wait: Sunny 56 min / Rainy 37 min",
  },
  "Elmo's Little Drive": {
    overview:
      "A kiddie driving attraction where children ages 3 to 5 can take the wheel in Elmo-themed cars.",
    details:
      "Features: Recommended for kids\nRecommended age: 3-5 years old, including 6-year-old preschoolers\nHeight requirement: None\nDuration: About 2 minutes\nCapacity: 1 guest\nType: Ride attraction\nSupport: Wigs OK, wheelchair accessible\nAverage wait: Sunny 22 min / Rainy 8 min",
  },
  "Hello Kitty's Cupcake Dream": {
    overview:
      "Spin through Hello Kitty's sweet cupcake party in a colorful ride full of cute visuals.",
    details:
      "Features: Recommended for kids, family-friendly\nHeight requirement: 122 cm\nWith supervising companion: No minimum height\nDuration: About 2 minutes\nCapacity: 5 guests\nRide requirement: Small children must be able to sit alone\nType: Ride attraction\nSupport: Wigs OK, child switch, wheelchair accessible\nAverage wait: Sunny 20 min / Rainy 6 min",
  },
  "Big Bird's Big Top Circus": {
    overview:
      "A colorful Sesame Street carousel where Big Bird leads a cheerful circus of animals.",
    details:
      "Features: Recommended for kids, family-friendly\nHeight requirement: 122 cm\nWith supervising companion: No minimum height\nDuration: About 2 minutes\nCapacity: 71 guests\nType: Ride attraction\nSupport: Assistance dogs, wigs, child switch, wheelchair accessible\nAverage wait: Sunny 26 min / Rainy 12 min",
  },
  "Flying Snoopy": {
    overview:
      "Pilot your own Snoopy aircraft, rising and dipping as you fly around the Peanuts gang.",
    details:
      "Features: Recommended for kids, family-friendly\nService: Timed entry available\nHeight requirement: 122 cm\nWith supervising companion: 92 cm or taller\nDuration: About 2 minutes\nCapacity: 2 guests\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nSupport: Wigs OK, child switch, wheelchair accessible\nAverage wait: Sunny 55 min / Rainy 25 min",
  },
  "Moppy's Balloon Trip": {
    overview:
      "Take a balloon ride above Wonderland and spin your gondola while enjoying the colorful view below.",
    details:
      "Features: Recommended for kids, family-friendly\nService: Timed entry available\nHeight requirement: 122 cm\nWith supervising companion: 92 cm or taller\nDuration: About 2 minutes\nCapacity: 4 guests\nRide requirement: Safety bar and seat width check\nType: Ride attraction\nAverage wait: Sunny 44 min / Rainy 19 min",
  },
};

export const getCardInfo = (titleRaw: string | undefined): CardInfo | undefined => {
  const resolved = findCardByAnyTitle(titleRaw);
  const key = resolved?.title || (titleRaw || "").trim();
  return cardInfoByTitle[key];
};