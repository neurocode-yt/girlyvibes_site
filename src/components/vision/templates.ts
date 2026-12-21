import { starter, type Board, type Piece, type Content } from "./model";

export function templates(ar: boolean) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const photo = (source: number): Content => ({ kind: "photo", source, frame: "plain" });
  const text = (
    value: string,
    color: string,
    paper = "",
    font: "script" | "classic" | "simple" = "classic",
  ): Content => ({ kind: "text", value, font, color, paper });
  const piece = (
    x: number,
    y: number,
    width: number,
    height: number,
    content: Content,
    angle = 0,
  ) => ({ x, y, width, height, content, angle });
  function layout(
    name: string,
    format: Board["format"],
    background: string,
    items: Omit<Piece, "id">[],
  ): Board {
    return {
      name,
      format,
      background,
      grid: false,
      pieces: items.map((item, i) => ({ ...item, id: String(i) })),
    };
  }
  const cream = "#fffaf2";
  return [
    layout(t("Blank canvas", "لوحة فارغة"), "landscape", cream, []),
    { ...starter(ar), name: t("Dream journal", "دفتر الأحلام") },
    layout(t("Slow mornings", "صباح هادئ"), "square", "#f8f3e9", [
      piece(276, 306, 438, 498, photo(4)),
      piece(728, 216, 424, 318, photo(3)),
      piece(276, 762, 438, 374, photo(6)),
      piece(728, 707, 424, 484, photo(8)),
      piece(
        504,
        486,
        638,
        184,
        text(t("A slower life", "حياة هادئة"), "#3e533b", cream, "script"),
        -3,
      ),
      piece(794, 396, 117, 117, { kind: "sticker", art: "flower" }),
    ]),
    layout(t("Next stop", "وجهتي القادمة"), "phone", "#ffefe7", [
      piece(360, 334, 720, 668, photo(2)),
      piece(360, 966, 720, 628, photo(7)),
      piece(
        360,
        659,
        650,
        208,
        text(t("See the world", "أكتشف العالم"), "#364c66", cream, "script"),
      ),
      piece(360, 1120, 610, 92, text(t("One city at a time", "مدينة تلو الأخرى"), cream)),
    ]),
    layout(t("My priorities", "أولوياتي"), "desktop", "#ede9f5", [
      piece(
        640,
        94,
        920,
        110,
        text(t("This season, I choose", "هذا الموسم أختار"), "#513851", "", "script"),
      ),
      ...[5, 8, 0, 6].flatMap((source, i) => [
        piece(179 + i * 307, 372, 282, 390, photo(source)),
        piece(
          179 + i * 307,
          622,
          282,
          83,
          text(
            (ar
              ? ["الحركة", "الإبداع", "المغامرة", "التعلّم"]
              : ["Movement", "Creativity", "Adventure", "Learning"])[i],
            "#503653",
            cream,
          ),
        ),
      ]),
    ]),
    layout(t("In bloom", "وقت التفتّح"), "portrait", "#6d3644", [
      piece(400, 300, 800, 600, photo(1)),
      piece(400, 764, 690, 190, text(t("Room to grow", "مساحة للنمو"), cream, "", "script")),
      piece(215, 1024, 348, 285, photo(8)),
      piece(585, 1024, 348, 285, photo(4)),
      piece(400, 600, 136, 114, { kind: "sticker", art: "bow" }),
    ]),
  ];
}
