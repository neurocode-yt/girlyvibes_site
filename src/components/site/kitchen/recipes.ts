// The names are in reading order in each square sprite sheet.
export const sheets = {
  treats: [
    "cake",
    "burger",
    "pizza",
    "manoushe",
    "kunafa",
    "shawarma",
    "cupcake",
    "maamoul",
    "pancakes",
  ],
  pantry: [
    "flour",
    "milk",
    "eggs",
    "sugar",
    "butter",
    "chocolate",
    "berries",
    "cream",
    "dough",
    "oil",
    "zaatar",
    "pastry",
    "semolina",
    "dates",
    "pistachios",
    "syrup",
  ],
  savory: [
    "sauce",
    "mozzarella",
    "tomato",
    "basil",
    "bun",
    "patty",
    "cheddar",
    "top",
    "lettuce",
    "chicken",
    "pickle",
    "garlic",
    "pita",
    "blueberries",
    "cherry",
    "heart",
  ],
  tools: ["oven", "pan", "bowl", "plate", "board", "whisk", "pin", "bag", "mitt"],
  prep: [
    "batter",
    "cocoa",
    "sponge",
    "muffin",
    "herbs",
    "base",
    "marinara",
    "nest",
    "pancake",
    "rawChicken",
    "beef",
    "golden",
    "cookie",
    "paste",
    "nuts",
    "frosting",
  ],
} as const;

export type SpriteName = (typeof sheets)[keyof typeof sheets][number];
export type Dish = (typeof sheets.treats)[number];
export type Words = readonly [string, string];

export const ingredients = {
  flour: ["Flour", "دقيق"],
  milk: ["Milk", "حليب"],
  eggs: ["Eggs", "بيض"],
  sugar: ["Sugar", "سكر"],
  butter: ["Butter", "زبدة"],
  chocolate: ["Chocolate", "شوكولاتة"],
  berries: ["Strawberries", "فراولة"],
  cream: ["Cream", "كريمة"],
  oil: ["Olive oil", "زيت زيتون"],
  zaatar: ["Za’atar", "زعتر"],
  pastry: ["Kataifi", "شعيرية الكنافة"],
  semolina: ["Semolina", "سميد"],
  dates: ["Dates", "تمر"],
  pistachios: ["Pistachios", "فستق"],
  syrup: ["Syrup", "قطر"],
  sauce: ["Pizza sauce", "صلصة البيتزا"],
  mozzarella: ["Mozzarella", "موزاريلا"],
  tomato: ["Tomato", "طماطم"],
  basil: ["Basil", "ريحان"],
  bun: ["Bottom bun", "قاعدة الخبز"],
  patty: ["Grilled patty", "لحم مشوي"],
  cheddar: ["Cheddar", "شيدر"],
  top: ["Top bun", "غطاء الخبز"],
  lettuce: ["Lettuce", "خس"],
  chicken: ["Grilled chicken", "دجاج مشوي"],
  pickle: ["Pickles", "مخلل"],
  garlic: ["Garlic sauce", "ثومية"],
  blueberries: ["Blueberries", "توت أزرق"],
  cherry: ["Cherry", "كرزة"],
  heart: ["Candy heart", "قلب سكر"],
  beef: ["Beef patty", "قرص اللحم"],
  rawChicken: ["Chicken", "دجاج متبّل"],
  nuts: ["Crushed nuts", "فستق مجروش"],
} as const satisfies Partial<Record<SpriteName, Words>>;
export type Ingredient = keyof typeof ingredients;

export const names: Record<Dish, Words> = {
  cake: ["Berry cake", "كيكة الفراولة"],
  burger: ["Cheeseburger", "برغر بالجبنة"],
  pizza: ["Margherita pizza", "بيتزا مارغريتا"],
  manoushe: ["Za’atar manoushe", "منقوشة زعتر"],
  kunafa: ["Kunafa", "كنافة"],
  shawarma: ["Shawarma", "شاورما"],
  cupcake: ["Choco cupcake", "كب كيك"],
  maamoul: ["Date maamoul", "معمول بالتمر"],
  pancakes: ["Pancakes", "بان كيك"],
};

export const actions = {
  whisk: ["Whisk", "اخفقي"],
  mix: ["Mix", "اخلطي"],
  knead: ["Knead", "اعجني"],
  roll: ["Roll", "افردي"],
  spread: ["Spread", "وزّعي"],
  press: ["Press", "اضغطي"],
  shape: ["Shape", "شكّلي"],
  pipe: ["Pipe icing", "زيّني بالكريمة"],
  wrap: ["Wrap", "لفّي"],
} as const;
export type Action = keyof typeof actions;
export type Heat = "bake" | "grill" | "flip";
export type Station = "bowl" | "pan" | "stack" | "cap" | "flatbread" | "fill" | "pastry" | "finish";
export type AddStep = { kind: "add"; station: Station; items: Ingredient[]; tray: Ingredient[] };
export type Step =
  | AddStep
  | { kind: "move"; action: Action }
  | { kind: "heat"; action: Heat }
  | { kind: "decorate"; toppings: Ingredient[] };

function add(station: Station, items: Ingredient[], others: Ingredient[] = []): AddStep {
  // A stable layout keeps the tray in place as ingredients leave it.
  const choices = [...items, ...others];
  return {
    kind: "add",
    station,
    items,
    tray: [2, 0, 3, 1].filter((i) => i < choices.length).map((i) => choices[i]),
  };
}
const move = (action: Action): Step => ({ kind: "move", action });
const heat = (action: Heat): Step => ({ kind: "heat", action });
const decorate = (...toppings: Ingredient[]): Step => ({ kind: "decorate", toppings });

export const recipes: Record<Dish, Step[]> = {
  cake: [
    add("bowl", ["flour", "eggs", "sugar", "milk"]),
    move("whisk"),
    heat("bake"),
    move("pipe"),
    add("finish", ["berries", "heart"], ["nuts", "blueberries"]),
    decorate("heart", "cream", "cherry", "blueberries"),
  ],
  burger: [
    add("pan", ["oil", "beef"], ["eggs", "milk"]),
    heat("grill"),
    add("stack", ["bun", "patty", "cheddar"], ["top"]),
    add("cap", ["tomato", "lettuce", "top"], ["pickle"]),
    decorate("pickle", "tomato", "lettuce", "basil"),
  ],
  pizza: [
    move("roll"),
    add("flatbread", ["sauce", "mozzarella", "tomato", "basil"]),
    heat("bake"),
    decorate("basil", "tomato", "mozzarella", "chicken"),
  ],
  manoushe: [
    move("roll"),
    add("bowl", ["zaatar", "oil"], ["sugar", "butter"]),
    move("spread"),
    heat("bake"),
    decorate("tomato", "basil", "mozzarella", "pickle"),
  ],
  kunafa: [
    add("bowl", ["pastry", "butter"], ["flour", "semolina"]),
    move("mix"),
    add("pastry", ["mozzarella", "pastry"], ["chocolate", "milk"]),
    move("press"),
    heat("bake"),
    add("finish", ["syrup", "pistachios"], ["dates", "cream"]),
    decorate("nuts", "cream", "heart", "berries"),
  ],
  shawarma: [
    add("pan", ["oil", "rawChicken"], ["beef", "butter"]),
    heat("grill"),
    add("flatbread", ["garlic", "chicken", "pickle", "tomato"]),
    move("wrap"),
    decorate("pickle", "tomato", "basil", "lettuce"),
  ],
  cupcake: [
    add("bowl", ["flour", "eggs", "milk", "chocolate"]),
    move("whisk"),
    heat("bake"),
    move("pipe"),
    add("finish", ["cherry"], ["butter", "berries", "heart"]),
    decorate("cherry", "heart", "cream", "nuts"),
  ],
  maamoul: [
    add("bowl", ["semolina", "butter", "sugar", "milk"]),
    move("knead"),
    add("fill", ["dates"], ["nuts", "berries", "chocolate"]),
    move("shape"),
    heat("bake"),
    decorate("nuts", "dates", "heart", "blueberries"),
  ],
  pancakes: [
    add("bowl", ["flour", "milk", "eggs", "butter"]),
    move("whisk"),
    heat("flip"),
    add("finish", ["syrup", "cream", "blueberries", "berries"]),
    decorate("berries", "blueberries", "cream", "heart"),
  ],
};

export function targetCount(step: Step) {
  switch (step.kind) {
    case "add":
      return step.items.length;
    case "move":
      return step.action === "wrap" ? 3 : 4;
    case "heat":
      return step.action === "flip" ? 3 : 1;
    case "decorate":
      return 1;
  }
}
