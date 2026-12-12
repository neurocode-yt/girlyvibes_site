import { makeOrbit } from "./orbit.js";
import { W, H } from "./wardrobe.js";

// The rest position, emotes and every angle share this renderer. In
// particular, an idle frame is just a frame with zero joint angles.
export function createModel(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return flatModel(canvas);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const model = makeOrbit(gl);
  let dressed = false;
  return {
    canTurn: true,
    wear(parts, look, tone) {
      model.wear(parts, look, tone);
      dressed = true;
    },
    draw(...args) {
      if (dressed) model.draw(...args);
    },
  };
}

function flatModel(canvas) {
  const g = canvas.getContext("2d");
  let stack = [];
  return {
    canTurn: false,
    wear(parts) {
      stack = parts;
    },
    draw(_, h) {
      g.clearRect(0, 0, canvas.width, canvas.height);
      const w = (W * h) / H;
      for (const p of stack)
        g.drawImage(p.map, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    },
  };
}
