export const destinations = [
  {
    id: "dressup",
    en: "Dress-Up Studio",
    ar: "استوديو الأزياء",
    href: "/games#dressup",
    enHint: "Put a look together",
    arHint: "نسّقي إطلالتكِ",
  },
  {
    id: "tamagotchi",
    en: "Coco’s Room",
    ar: "غرفة كوكو",
    href: "/games#tamagotchi",
    enHint: "Care for your bunny",
    arHint: "اعتني بأرنوبتكِ",
  },
  {
    id: "hallmark",
    en: "Greeting Cards",
    ar: "بطاقات التهنئة",
    href: "/games#hallmark",
    enHint: "Make a card for a friend",
    arHint: "صمّمي بطاقة لصديقتكِ",
  },
  {
    id: "calm",
    en: "Calm Room",
    ar: "غرفة الهدوء",
    href: "/#calm",
    enHint: "Take a breathing break",
    arHint: "خذي استراحة تنفّس",
  },
  {
    id: "room",
    en: "Dressing Room",
    ar: "غرفة الأزياء",
    href: "/games/dressing-room",
    enHint: "Style, dance and sing",
    arHint: "نسّقي وارقصي وغنّي",
  },
  {
    id: "boba",
    en: "Pookie Boba Café",
    ar: "مقهى بوكي بوبا",
    href: "/games#boba",
    enHint: "Mix a dreamy drink",
    arHint: "حضّري مشروبكِ المفضّل",
  },
  {
    id: "kitchen",
    en: "Maryam’s Kitchen",
    ar: "مطبخ مريم",
    href: "/games#kitchen",
    enHint: "Cook with Maryam",
    arHint: "اطبخي مع مريم",
  },
  {
    id: "puzzles",
    en: "Pookie Puzzles",
    ar: "ألغاز بوكي",
    href: "/games#puzzles",
    enHint: "9 mini games",
    arHint: "٩ ألعاب صغيرة",
  },
  {
    id: "petal-lane",
    en: "Petal Lane",
    ar: "درب الزهور",
    href: "/games/petal-lane",
    enHint: "Treasure Valley & Maryam’s House",
    arHint: "وادي الكنوز وبيت مريم",
  },
] as const;

export type GameId = Exclude<(typeof destinations)[number]["id"], "room" | "calm" | "petal-lane">;

export function isGameId(target: string): target is GameId {
  return destinations.some(
    ({ id }) => id === target && id !== "room" && id !== "calm" && id !== "petal-lane",
  );
}
