import { W, H } from "./wardrobe.js?v=wardrobe2";

// Composite the fitted layers in their resting pose. The live camera may be
// zoomed in on just the eyes or the bag, and the stage can be animating.
export async function downloadPortrait(parts, salon) {
  const canvas = document.createElement("canvas");
  const width = (canvas.width = 1536);
  const height = (canvas.height = 1920);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  // Crop above the lowest crystals so the chandelier clears the hairstyle.
  const top = 100;
  const cropHeight = salon.naturalHeight - top;
  const cropWidth = cropHeight * (width / height);
  ctx.drawImage(
    salon, (salon.naturalWidth - cropWidth) / 2, top, cropWidth, cropHeight,
    0, 0, width, height,
  );

  // Leave space for high buns and place the shoes on the salon rug.
  const floor = height - 126;
  const crown = Math.min(0, ...parts.map(({ bounds }) => bounds?.[1] ?? 0));
  const scale = (floor - 120) / (H - crown);
  ctx.translate(width / 2, floor);
  ctx.save();
  ctx.scale(300, 58);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadow.addColorStop(0, "#743a4470");
  shadow.addColorStop(1, "#743a4400");
  ctx.fillStyle = shadow;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.scale(scale, scale);
  ctx.translate(-W / 2, -H);
  for (const { map, bounds = [0, 0, W, H] } of parts) ctx.drawImage(map, ...bounds);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw Error("PNG encoding failed");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "girly-vibes-dressing-room.png";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
