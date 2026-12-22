import {
  sheets,
  recipes,
  type Dish,
  type SpriteName,
  type Station,
  type Ingredient,
} from "./recipes";
import type { Round } from "./progress";

const sprites = new Map<SpriteName, { url: string; grid: number; column: number; row: number }>();
for (const [name, cells] of Object.entries(sheets)) {
  const grid = Math.sqrt(cells.length);
  cells.forEach((id, i) =>
    sprites.set(id, {
      url: "/games/kitchen/" + name + ".webp",
      grid,
      column: i % grid,
      row: Math.floor(i / grid),
    }),
  );
}

export function Sprite({ name }: { name: SpriteName }) {
  const { url, grid, column, row } = sprites.get(name)!;
  return (
    <span
      aria-hidden="true"
      className="mk-sprite"
      data-sprite={name}
      style={{
        backgroundImage: "url(" + url + ")",
        backgroundSize: grid * 100 + "% " + grid * 100 + "%",
        backgroundPosition: (column * 100) / (grid - 1) + "% " + (row * 100) / (grid - 1) + "%",
      }}
    />
  );
}

// Food and tools share a square workspace. Positions describe sprite centers in percent.
type PieceProps = {
  name: SpriteName;
  size: number;
  x?: number;
  y?: number;
  angle?: number;
  height?: number;
  effect?: string;
};
function Piece({ name, size, x = 50, y = 55, angle = 0, height = 1, effect }: PieceProps) {
  return (
    <span
      className="mk-piece"
      data-fx={effect}
      style={{
        width: size + "%",
        left: x + "%",
        top: y + "%",
        rotate: angle + "deg",
        scale: "1 " + height,
      }}
    >
      <Sprite name={name} />
    </span>
  );
}

function Plate() {
  return <Piece name="plate" y={73} size={88} height={0.91} effect="shadow" />;
}
function Board() {
  return <Piece name="board" y={62} size={88} height={0.78} effect="shadow" />;
}

const bowlContents: Partial<Record<Ingredient, SpriteName>> = {
  butter: "butter",
  sugar: "sugar",
  chocolate: "chocolate",
  pastry: "pastry",
  zaatar: "herbs",
};
const bowlSpots = [
  [41, 47],
  [60, 47],
  [45, 54],
  [58, 54],
];

function Bowl({ items, blend = 0, dish }: { items: Ingredient[]; blend?: number; dish: Dish }) {
  const result = { cupcake: "cocoa", maamoul: "dough", kunafa: "nest" } as const;
  const blended =
    dish === "cupcake" || dish === "maamoul" || dish === "kunafa" ? result[dish] : "batter";
  return (
    <>
      <Piece name="bowl" y={61} size={70} effect="shadow" />
      <span className="mk-inside">
        <span className="mk-mix" style={{ opacity: 1 - blend }}>
          {items.map((item, i) => {
            const art = bowlContents[item],
              [x, y] = bowlSpots[i];
            if (art)
              return (
                <Piece
                  key={item}
                  name={art}
                  size={item === "pastry" ? 40 : 24}
                  x={x}
                  y={y}
                  height={0.75}
                  effect="drop"
                />
              );
            return (
              <span
                key={item}
                data-food={item}
                className="mk-pool"
                style={{ left: x + "%", top: y + "%" }}
              />
            );
          })}
        </span>
        {blend > 0 && (
          <span className="mk-mix" style={{ opacity: blend }}>
            <Piece name={blended} size={53} height={0.55} y={49} effect="blend" />
          </span>
        )}
      </span>
      <Piece name="bowl" y={61} size={70} effect="rim" />
    </>
  );
}

function Skillet({
  dish,
  oil,
  food,
  flips,
}: {
  dish: Dish;
  food: boolean;
  oil: boolean;
  flips?: number;
}) {
  const raw = dish === "burger" ? "beef" : dish === "shawarma" ? "rawChicken" : "batter";
  const cooked = dish === "burger" ? "patty" : dish === "shawarma" ? "chicken" : "pancake";
  return (
    <>
      {!!flips && (
        <span className="mk-flipped">
          <Piece name="plate" size={31} x={83} y={85} />
          {Array.from({ length: flips }, (_, i) => (
            <Piece
              key={i}
              name="pancake"
              size={21}
              x={83}
              y={83 - i * 3}
              height={0.62}
              effect="drop"
            />
          ))}
        </span>
      )}
      <Piece name="pan" x={54} y={70} size={91} effect="shadow" />
      {oil && <span className="mk-oil" />}
      {food && (
        <span key={flips ?? "prep"}>
          <Piece
            name={raw}
            x={40}
            size={44}
            y={66}
            height={0.69}
            effect={flips === undefined ? "drop" : "sizzle"}
          />
          {flips !== undefined && (
            <>
              <Piece name={cooked} x={40} size={44} y={66} height={0.69} effect="cook" />
              <span className="mk-steam">
                <i />
                <i />
                <i />
              </span>
            </>
          )}
        </span>
      )}
    </>
  );
}

function Oven({ dish }: { dish: Dish }) {
  const inside: Partial<Record<Dish, SpriteName>> = {
    cake: "sponge",
    cupcake: "muffin",
    kunafa: "golden",
    maamoul: "cookie",
  };
  const food = inside[dish] ?? dish;
  return (
    <>
      <Piece name="oven" size={78} y={54} effect="shadow" />
      <span className="mk-oven-glow" />
      {dish === "maamoul" || dish === "cupcake" ? (
        [34, 50, 66].map((x) => <Piece name={food} size={16} key={x} x={x} y={61} effect="rise" />)
      ) : (
        <Piece
          name={food}
          size={dish === "cake" ? 29 : 42}
          height={dish === "cake" ? 0.76 : 0.56}
          y={61}
          effect="rise"
        />
      )}
    </>
  );
}

function Burger({ layers }: { layers: number }) {
  const stack: PieceProps[] = [
    { name: "bun", size: 56, y: 70 },
    { name: "patty", size: 54, y: 60 },
    { name: "cheddar", size: 58, y: 54 },
    { name: "tomato", size: 48, y: 49 },
    { name: "lettuce", size: 57, y: 43 },
    { name: "top", size: 57, y: 33 },
  ];
  return (
    <>
      <Plate />
      {stack.slice(0, layers).map((part) => (
        <Piece key={part.name} {...part} height={0.67} effect="drop" />
      ))}
    </>
  );
}

function PitaFlap({ left, folded }: { left: boolean; folded: number }) {
  // Reflect just the outside edge about the crease, keeping the filling still.
  const crease = left ? 36 : 64;
  return (
    <span
      className="mk-flap"
      style={{
        transformOrigin: crease + "% center",
        clipPath: left ? "inset(0 64% 0 0)" : "inset(0 0 0 64%)",
        transform: "scaleX(" + (1 - 2 * folded) + ")",
      }}
    >
      <Piece name="pita" size={72} y={59} height={0.75} />
    </span>
  );
}

function Flatbread({ dish, count, wrap }: { dish: Dish; count: number; wrap?: number }) {
  const pizza = dish === "pizza";
  if (wrap === 1)
    return (
      <>
        <Board />
        <Piece name="shawarma" y={57} size={61} angle={-12} effect="dish" />
      </>
    );
  return (
    <>
      <Board />
      <span
        className="mk-fold"
        style={{ clipPath: wrap === undefined ? undefined : "inset(0 35.8%)" }}
      >
        <Piece name={pizza ? "base" : "pita"} size={72} y={59} height={0.75} />
        {pizza ? (
          <>
            {count > 0 && <Piece name="marinara" size={58} y={58} height={0.72} effect="drop" />}
            {count > 1 && <Piece name="mozzarella" size={49} y={56} height={0.65} effect="drop" />}
            {count > 2 &&
              [
                [36, 52],
                [48, 66],
                [62, 51],
                [65, 62],
                [48, 47],
              ].map(([x, y]) => (
                <Piece
                  name="tomato"
                  key={x + "-" + y}
                  x={x}
                  y={y}
                  size={13}
                  height={0.73}
                  effect="drop"
                />
              ))}
            {count > 3 && <Piece name="basil" y={55} size={19} effect="drop" />}
          </>
        ) : (
          <>
            {count > 0 && <span className="mk-garlic" />}
            {count > 1 && <Piece name="chicken" size={45} y={56} height={0.68} effect="drop" />}
            {count > 2 && (
              <Piece name="pickle" size={22} x={41} y={54} height={0.66} effect="drop" />
            )}
            {count > 3 && (
              <Piece name="tomato" size={20} x={60} y={53} height={0.63} effect="drop" />
            )}
          </>
        )}
      </span>
      {wrap !== undefined && (
        <span className="mk-fold mk-flaps">
          <PitaFlap left folded={Math.min(1, 3 * wrap)} />
          <PitaFlap left={false} folded={Math.max(0, Math.min(1, 3 * wrap - 1))} />
        </span>
      )}
    </>
  );
}

function Pastry({ layers, ratio = 0 }: { layers: number; ratio?: number }) {
  return (
    <>
      <Board />
      <Piece name="nest" y={61} height={0.75} size={63} />
      {layers > 0 && <Piece name="mozzarella" size={52} y={57} height={0.61} effect="drop" />}
      {layers > 1 && (
        <Piece name="nest" y={51 + 6 * ratio} size={63 + 3 * ratio} height={0.72} effect="press" />
      )}
    </>
  );
}

const icingSpots = [
  [34, 40],
  [45, 36],
  [56, 36],
  [66, 41],
  [62, 47],
  [50, 49],
  [39, 47],
];
function Finish({ dish, count, icing = 1 }: { dish: Dish; count: number; icing?: number }) {
  return (
    <>
      <Plate />
      {dish === "cake" && (
        <>
          <Piece name="sponge" size={55} y={55} />
          {icingSpots.slice(0, Math.ceil(icing * icingSpots.length)).map(([x, y]) => (
            <Piece key={x} name="cream" size={12} x={x} y={y - 4} effect="drop" />
          ))}
          {count > 0 && <Piece name="berries" size={25} x={46} y={33} effect="drop" />}
          {count > 1 && <Piece name="heart" size={18} x={60} y={34} angle={13} effect="drop" />}
        </>
      )}
      {dish === "cupcake" && (
        <>
          <Piece name="muffin" size={47} y={60} />
          {icing > 0 && <Piece name="frosting" size={39} y={47 - 13 * icing} height={icing} />}
          {count > 0 && <Piece name="cherry" size={22} y={20} effect="drop" />}
        </>
      )}
      {dish === "kunafa" && (
        <>
          <Piece name="golden" y={58} size={63} height={0.78} />
          {count > 0 && <span className="mk-syrup" />}
          {count > 1 && <Piece name="nuts" size={26} y={50} effect="drop" />}
        </>
      )}
      {dish === "pancakes" && (
        <>
          {[68, 59, 50].map((y) => (
            <Piece name="pancake" size={55} y={y} key={y} height={0.62} />
          ))}
          {count > 0 && <span className="mk-syrup" />}
          {count > 1 && <Piece name="cream" size={34} y={37} effect="drop" />}
          {count > 2 && <Piece name="blueberries" size={18} x={38} y={41} effect="drop" />}
          {count > 3 && <Piece name="berries" size={18} x={54} y={32} effect="drop" />}
        </>
      )}
    </>
  );
}

function Assembly({
  dish,
  count,
  items,
  station,
}: {
  dish: Dish;
  count: number;
  items: Ingredient[];
  station: Station;
}) {
  switch (station) {
    case "pan":
      return <Skillet dish={dish} oil={count > 0} food={count > 1} />;
    case "bowl":
      return <Bowl dish={dish} items={items.slice(0, count)} />;
    case "cap":
      return <Burger layers={count + 3} />;
    case "stack":
      return <Burger layers={count} />;
    case "flatbread":
      return <Flatbread dish={dish} count={count} />;
    case "finish":
      return <Finish dish={dish} count={count} />;
    case "pastry":
      return <Pastry layers={count} />;
    case "fill":
      return (
        <>
          <Board />
          <Piece name="dough" size={58} y={58} height={0.77} />
          {count > 0 && <Piece name="paste" size={20} y={51} effect="drop" />}
        </>
      );
  }
}

// Lower flat breads onto the plate, leaving space above for the taller desserts.
const servings: Record<Dish, Pick<PieceProps, "size" | "y" | "height" | "angle">> = {
  cake: { size: 63, y: 51 },
  burger: { size: 63, y: 52 },
  pizza: { size: 71, y: 68, height: 0.68 },
  manoushe: { size: 71, y: 68, height: 0.65 },
  kunafa: { size: 66, y: 61, height: 0.87 },
  shawarma: { size: 68, y: 61, height: 0.78, angle: 12 },
  cupcake: { size: 63, y: 53 },
  maamoul: { size: 66, y: 64, height: 0.76 },
  pancakes: { size: 63, y: 55 },
};

export function WorkspaceFood({
  dish,
  round,
  ratio,
  finishing = false,
}: {
  dish: Dish;
  round: Round;
  ratio: number;
  finishing?: boolean;
}) {
  const { count, stage } = round;
  const step = recipes[dish][stage];
  if (step.kind === "add")
    return <Assembly dish={dish} count={count + Number(finishing)} {...step} />;
  if (step.kind === "heat") {
    if (step.action === "bake") return <Oven dish={dish} />;
    return <Skillet dish={dish} food oil flips={count} />;
  }
  if (step.kind === "decorate")
    return (
      <>
        <Plate />
        <Piece name={dish} {...servings[dish]} effect="dish" />
        {round.garnishes.map(({ item, x, y }, i) => (
          <Piece
            key={i}
            name={item}
            x={x}
            y={y}
            angle={i % 2 ? 10 : -9}
            size={item === "nuts" ? 17 : 12}
            effect="drop"
          />
        ))}
      </>
    );
  const previous = recipes[dish][stage - 1];
  switch (step.action) {
    case "mix":
    case "whisk":
    case "knead":
      return (
        <>
          <Bowl dish={dish} items={previous.kind === "add" ? previous.items : []} blend={ratio} />
          {step.action !== "knead" && (
            <Piece name="whisk" size={47} y={29} x={57} angle={20} effect="whisk" />
          )}
        </>
      );
    case "roll":
      return (
        <>
          <Board />
          <Piece name="dough" size={44 + ratio * 25} height={1 - ratio * 0.3} y={57} />
          <Piece name="pin" size={77} y={52} effect="roll" />
        </>
      );
    case "spread":
      return (
        <>
          <Board />
          <Piece name="base" size={70} y={60} height={0.75} />
          <Piece name="herbs" size={17 + 40 * ratio} y={58} height={0.75} effect="spread" />
        </>
      );
    case "wrap":
      return <Flatbread dish={dish} count={4} wrap={ratio} />;
    case "press":
      return <Pastry layers={2} ratio={ratio} />;
    case "shape":
      return (
        <>
          <Board />
          <Piece name="dough" size={58 - ratio * 16} y={58} height={0.77} />
          {ratio < 0.5 && <Piece name="paste" size={21 - ratio * 20} y={50} />}
          <span style={{ opacity: ratio }}>
            <Piece name="cookie" size={52} y={57} />
          </span>
        </>
      );
    case "pipe":
      return (
        <>
          <Finish dish={dish} count={0} icing={ratio} />
          <Piece name="bag" size={37} y={19} x={60} angle={28} effect="pipe" />
        </>
      );
  }
}
