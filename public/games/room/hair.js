import { litHair } from "./hair-light.js?v=2";

// The six colorways share the same cut and placement on the 734 × 1024 source.
// Each pair is the top-left of a trimmed layer, front first, then optional back.
const cuts = [
  ["Ripple fringe", "تموجات بغرة", [229, 95], [204, 334]],
  ["Twin buns", "كعكتان", [250, 84]],
  ["Flowing buns", "كعكتان منسدلتان", [243, 80], [154, 284]],
  ["Pearl clip", "مشبك لؤلؤ", [252, 83], [191, 290]],
  ["Retro flip", "أطراف مقلوبة", [244, 102]],
  ["Pearl bun", "كعكة اللؤلؤ", [273, 43]],
  ["Side braid", "ضفيرة جانبية", [267, 107]],
  ["Ringlets", "خصل لولبية", [209, 100], [168, 320]],
  ["Golden braids", "ضفائر ذهبية", [243, 94], [123, 316]],
  ["Cloud curls", "تجعيدات كثيفة", [177, 66], [147, 306]],
  ["Silk cascade", "شلال الحرير", [144, 94], [92, 294]],
  ["Curly pixie", "بيكسي مجعد", [264, 90]],
  ["Feathered crop", "قصير مدرج", [243, 88]],
  ["Playful ponies", "ذيلان قصيران", [195, 93]],
  ["Velvet band", "طوق مخملي", [224, 106]],
  ["Glam waves", "تموجات براقة", [244, 89], [201, 290]],
  ["Sleek layers", "طبقات ناعمة", [254, 81], [171, 284]],
  ["High pony", "ذيل حصان عالٍ", [219, 47], [101, 284]],
  ["Curly pony", "ذيل حصان مجعد", [196, 51], [153, 296]],
  ["Princess tiara", "تاج الأميرة", [238, 44], [143, 284]],
  ["Butterfly cut", "قصة الفراشة", [195, 96]],
  ["Side fringe", "غرة جانبية", [232, 97], [155, 298]],
  ["Soft volume", "تموجات ناعمة", [220, 81], [161, 324]],
  ["Ribbon band", "طوق بفيونكة", [198, 80]],
  ["Bubble tails", "ذيلان بفقاعات", [132, 96]],
  ["Polka scarf", "وشاح منقط", [243, 93]],
  ["Royal curls", "تجعيدات ملكية", [135, 55], [104, 310]],
  ["High pigtails", "ذيلان عاليان", [123, 85]],
  ["Mermaid curls", "خصل حورية البحر", [212, 92], [121, 308]],
  ["Big bow", "فيونكة كبيرة", [188, 33]],
  ["Crown bun", "كعكة بتاج", [243, 18]],
  ["Lily braid", "ضفيرة الزنبق", [245, 69]],
  ["Beach waves", "تموجات البحر", [233, 94], [203, 298]],
  ["Bouncy bob", "كاريه متموج", [239, 81]],
  ["Curly bangs", "غرة مجعدة", [232, 91]],
  ["Wavy fringe", "غرة وتموجات", [169, 75], [105, 299]],
  ["Curly bob", "كاريه مجعد", [225, 67]],
  ["Vintage roll", "خصل كلاسيكية", [237, 89]],
  ["Glossy curls", "خصل لامعة", [237, 92]],
  ["Low pigtails", "ذيلان منخفضان", [176, 94]],
  ["Ribbon braids", "ضفائر بشرائط", [266, 98], [131, 284]],
  ["Silk pony", "ذيل حصان حريري", [232, 76], [147, 290]],
  ["Wavy pony", "ذيل حصان مموج", [152, 31], [125, 284]],
  ["Teddy buns", "كعكتان بدببة", [241, 83]],
  ["Berry buns", "كعكتان بالفراولة", [249, 84], [119, 278]],
  ["Side curls", "تجعيدات جانبية", [250, 77]],
  ["Dragon pin", "دبوس التنين", [250, 32]],
  ["Golden bows", "فيونكات ذهبية", [130, 77]],
  ["Spiral tails", "ذيلان لولبيان", [222, 95], [188, 294]],
  ["Butterfly pins", "دبابيس فراشة", [255, 108], [199, 284]],
  ["Crown braid", "ضفيرة بتاج", [238, 40]],
  ["Side cascade", "شلال جانبي", [273, 101]],
  ["Satin ribbons", "شرائط ساتان", [231, 78], [117, 284]],
  ["Crystal ties", "ربطات كريستال", [212, 44], [152, 296]],
  ["Tassel buns", "كعكتان بشرابات", [236, 78], [146, 282]],
  ["Rounded bob", "كاريه مستدير", [242, 93]],
  ["Pixie curls", "خصل بيكسي", [253, 89]],
  ["Twisted bun", "كعكة ملتفة", [268, 46]],
  ["Braided halo", "إكليل مضفر", [264, 91]],
  ["Blossom braid", "ضفيرة الزهور", [263, 91]],
  ["Bunny clips", "مشابك أرنب", [234, 101]],
  ["Soft updo", "رفعة ناعمة", [254, 53]],
  ["Classic plait", "ضفيرة كلاسيكية", [266, 89]],
  ["Sleek bob", "كاريه ناعم", [255, 98]],
  ["Thick braid", "ضفيرة عريضة", [259, 104]],
  ["Loose pony", "ذيل حصان منسدل", [209, 63], [169, 320]],
  ["Curly twins", "ذيلان مجعدان", [186, 104]],
  ["Full curls", "تجعيدات منفوشة", [217, 72]],
  ["Satin waves", "تموجات الساتان", [196, 93], [66, 360]],
  ["Bow clip", "مشبك فيونكة", [223, 93], [196, 316]],
  ["Long plaits", "ضفيرتان طويلتان", [104, 88]],
  ["Loose waves", "خصل منسدلة", [205, 107]],
  ["Jewel clip", "مشبك مرصع", [242, 100]],
  ["Half up", "نصف رفعة", [255, 89], [146, 284]],
  ["Boho waves", "تموجات بوهيمية", [194, 94], [103, 294]],
  ["Braided crown", "إكليل بضفيرتين", [242, 91], [108, 302]],
];

const shades = [
  ["Black", "أسود", "#29252f"],
  ["Copper", "نحاسي", "#be633a"],
  ["Chestnut", "كستنائي", "#704435"],
  ["Honey blonde", "أشقر عسلي", "#e3b679"],
  ["Red", "أحمر", "#951e38"],
  ["Soft pink", "وردي ناعم", "#f4b5cb"],
];

export function hairColors(tr) {
  return shades.map(([en, ar, swatch], shade) => {
    const name = tr(en, ar);
    const items = cuts.map(([enCut, arCut, front, back], cut) => {
      const key = String(cut + 1).padStart(2, "0") + "-" + shade;
      const path = "../room/hair/" + key;
      const label = tr(enCut, arCut);
      return {
        group: "hair",
        id: "hair-" + key,
        name: label + " · " + name,
        label,
        cut,
        shade,
        file: path + ".webp",
        backFile: back && path + "-back.webp",
        card: "./hair/cards/" + key + ".webp",
        front,
        back,
      };
    });
    return { name, swatch, items };
  });
}

// Both layers share a transform so the join follows the head during a pose.
function hairPart(item, map, origin) {
  const scale = 1.37;
  const [x, y] = origin;
  const bounds = [x * scale - 30, y * scale - 98, map.width * scale, map.height * scale];
  return { kind: "hair", id: item.id, map, bounds };
}

export function hairLayers(item, image, rear, preview = false) {
  const front = hairPart(item, image, item.front);
  const back = rear && hairPart(item, rear, item.back);
  const lining = hairLining(front, back);
  const layers = { front, back, lining };
  return preview ? layers : litHair(item, layers);
}

// Continue the inside edge behind the ears and jaw. The five portraits have
// slightly different outlines, especially where the jaw meets the neck.
function hairLining(front, back) {
  const map = document.createElement("canvas");
  map.width = 500;
  map.height = 400;
  const g = map.getContext("2d");
  g.scale(2, 2);
  g.translate(-346, -176);
  g.clip(new Path2D("M353 200H590L576 302L545 367H412L388 287L350 254Z"));
  // Narrow the silhouette toward the midline on the hidden side only.
  g.translate(472, 186);
  g.scale(0.87, 0.95);
  g.translate(-472, -186);
  if (back) g.drawImage(back.map, ...back.bounds);
  g.drawImage(front.map, ...front.bounds);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(51,12,30,.28)";
  g.fillRect(300, 120, 400, 360);
  return { kind: "hair", map, bounds: [346, 176, 250, 200] };
}
