import { fonts, formats, type Board, type Words, type Sticker, type Photo } from "./model";

type Pen = CanvasRenderingContext2D;
export const sheet = "/vision/inspiration.webp";
export function drawSticker(c: Pen, { art }: Sticker, w: number, h: number) {
  c.save();
  c.scale(w / 100, h / 100);
  c.lineCap = "round";
  c.lineJoin = "round";
  function shape(d: string, color: string, edge = "#fffdf8", line = 5) {
    const path = new Path2D(d);
    c.lineWidth = line;
    c.strokeStyle = edge;
    c.stroke(path);
    c.fillStyle = color;
    c.fill(path);
  }
  if (art === "flower") {
    for (let j = 0; j < 8; j++) {
      c.translate(50, 50);
      c.rotate(Math.PI / 4);
      c.translate(-50, -50);
      shape("M50 50 C-8 5 104 -20 50 50", "#fffdf3", "#f1cbb3", 1.7);
    }
    c.beginPath();
    c.arc(50, 50, 15, 0, Math.PI * 2);
    c.fillStyle = "#faba42";
    c.fill();
  } else if (art === "stars") {
    shape("M37 9 Q40 49 70 52 Q40 55 37 95 Q33 55 4 52 Q33 49 37 9", "#ffcc5b");
    shape("M78 2 Q79 21 95 23 Q79 26 78 44 Q76 26 61 23 Q76 21 78 2", "#ffcc5b");
  } else if (art === "heart") {
    shape("M50 87 C-35 35 19 -9 50 31 C84 -12 132 39 50 87", "#e96889", "#fff", 6);
  } else if (art === "bow") {
    for (const side of [1, -1]) {
      c.save();
      if (side < 0) {
        c.translate(100, 0);
        c.scale(-1, 1);
      }
      shape("M46 36 Q36 65 11 76 L28 77 L26 94 Q47 79 53 39Z", "#ee739e");
      shape("M50 33 Q10 -14 7 18 C5 38 -7 78 49 41Z", "#ff95b5");
      shape("M7 48 Q14 33 46 38 Q14 61 7 48", "#c83d70", "#e0608d", 2);
      shape("M14 19 Q24 15 41 33 Q19 16 14 25", "#ffdfeb", "#ffddea", 1);
      c.restore();
    }
    shape("M42 27 Q50 23 58 27 L58 45 Q50 49 42 45Z", "#ffb5cd", "#d95887", 2);
  } else {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = '76px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    c.fillText(art, 50, 54);
  }
  c.restore();
}

function words(c: Pen, text: Words, w: number, h: number) {
  if (text.paper) {
    c.fillStyle = text.paper;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ac42644d";
    c.lineWidth = 1.8;
    c.setLineDash([7, 6]);
    c.strokeRect(10, 10, w - 20, h - 20);
    c.setLineDash([]);
  }
  c.shadowColor = "transparent";
  c.font = fonts[text.font];
  c.fillStyle = text.color;
  c.textAlign = text.align ?? "center";
  c.textBaseline = "middle";
  const lines = text.value.split("\n");
  const width = Math.max(1, ...lines.map((line) => c.measureText(line).width));
  const padding = text.paper ? 0.82 : 0.96;
  const scale =
    (text.size ?? 1) * Math.min((w * padding) / width, (h * padding) / (lines.length * 102));
  c.translate(w / 2, h / 2);
  c.scale(scale, scale);
  lines.forEach((line, i) => {
    c.direction = /^[^a-zA-Z]*[\u0600-\u06ff]/.test(line) ? "rtl" : "ltr";
    const x =
      ((w * padding) / 2 / scale) * (text.align === "left" ? -1 : text.align === "right" ? 1 : 0);
    c.fillText(line, x, 102 * (i - (lines.length - 1) / 2));
  });
}

function photo(
  c: Pen,
  image: HTMLImageElement,
  { frame, source, zoom: crop = 1, panX = 50, panY = 50, effect = "original" }: Photo,
  w: number,
  h: number,
) {
  const border = frame === "print" || frame === "tape" ? Math.min(w, h) * 0.034 : 0;
  const dw = w - 2 * border,
    dh = h - 4 * border;
  let sx = 0,
    sy = 0,
    sw = image.naturalWidth,
    sh = image.naturalHeight;
  if (typeof source === "number") {
    sw = sh = image.naturalWidth / 3 - 4;
    sx = (source % 3) * (sw + 4) + 2;
    sy = Math.floor(source / 3) * (sh + 4) + 2;
  }
  const zoom = crop * Math.max(dw / sw, dh / sh);
  c.save();
  if (frame === "round") {
    c.beginPath();
    c.roundRect(0, 0, w, h, Math.min(w, h) * 0.15);
    c.clip();
  }
  if (border) {
    c.fillStyle = "#fffdf8";
    c.fillRect(0, 0, w, h);
    c.shadowColor = "transparent";
  }
  c.filter = {
    original: "none",
    mono: "grayscale(1)",
    warm: "sepia(.32) saturate(1.25)",
    dream: "brightness(1.12) contrast(.9) saturate(.8)",
  }[effect];
  c.drawImage(
    image,
    sx + ((sw - dw / zoom) * panX) / 100,
    sy + ((sh - dh / zoom) * panY) / 100,
    dw / zoom,
    dh / zoom,
    border,
    border,
    dw,
    dh,
  );
  c.restore();
  if (frame === "tape") {
    c.save();
    c.translate(w * 0.5, 0);
    c.rotate(-0.04);
    c.scale(w / 360, w / 360);
    c.shadowColor = "transparent";
    c.globalAlpha *= 0.86;
    c.fillStyle = "#ffe5e9";
    c.fillRect(-74, -20, 148, 40);
    c.fillStyle = "#ed769560";
    for (let x = -74; x < 74; x += 14) c.fillRect(x, -20, 7, 40);
    for (let y = -20; y < 20; y += 14) c.fillRect(-74, y, 148, 7);
    c.restore();
  }
}

export function paint(
  canvas: HTMLCanvasElement,
  board: Board,
  images: Map<string, HTMLImageElement>,
  ratio = 2,
) {
  const [w, h] = formats[board.format];

  if (canvas.width !== w * ratio || canvas.height !== h * ratio) {
    canvas.width = w * ratio;
    canvas.height = h * ratio;
  }
  const c = canvas.getContext("2d")!;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.fillStyle = board.background;
  c.fillRect(0, 0, w, h);
  if (board.grid) {
    c.fillStyle = "#ac577621";
    for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 1);
  }
  for (const { x, y, width, height, angle, content, opacity = 1 } of board.pieces) {
    c.save();
    c.globalAlpha = opacity;
    c.translate(x, y);
    c.rotate((angle * Math.PI) / 180);
    c.translate(-width / 2, -height / 2);
    c.shadowColor = "#5c213144";
    c.shadowOffsetY = 5 * ratio;
    c.shadowBlur = 10 * ratio;
    if (content.kind === "text") words(c, content, width, height);
    else if (content.kind === "sketch") {
      c.shadowColor = "transparent";
      c.scale(width / content.w, height / content.h);
      c.strokeStyle = content.color;
      c.lineWidth = content.size;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      for (const [x, y] of content.points) c.lineTo(x, y);
      c.stroke();
    } else if (content.kind === "sticker") drawSticker(c, content, width, height);
    else {
      const img = images.get(typeof content.source === "number" ? sheet : content.source);
      if (img) photo(c, img, content, width, height);
    }
    c.restore();
  }
}

export function download(
  canvas: HTMLCanvasElement,
  format: "png" | "jpeg",
  name = "girly-vibes-vision-board",
) {
  return new Promise<void>((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("PNG export failed"));
          return;
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = (name.trim() || "vision-board") + "." + format;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        resolve();
      },
      "image/" + format,
      0.94,
    ),
  );
}
