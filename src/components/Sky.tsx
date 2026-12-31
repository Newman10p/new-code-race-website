import { useEffect, useRef } from "react";
import { useTheme } from "../lib/theme";
import "./sky.css";

// Seeded particles keep their positions on resize and when changing themes.
function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function stars(ctx: CanvasRenderingContext2D, w: number, h: number, near: boolean) {
  const random = randomSource(near ? 109 : 32);
  const count = w * h / (near ? 5800 : 1300);
  for (let i = 0; i < count; i++) {
    const x = random() * w, y = random() * h;
    const r = near ? 0.65 + random() ** 3 * 1.3 : .3 + random() * .65;
    ctx.globalAlpha = .35 + random() * .65;
    if (r > 1.32) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 8*r);
      glow.addColorStop(0, "#bcf4ff");
      glow.addColorStop(.18, "#55adff99");
      glow.addColorStop(1, "#1773ff00");
      ctx.fillStyle = glow;
      ctx.fillRect(x-8*r, y-8*r, 16*r, 16*r);
      if (r > 1.73) {
        ctx.fillStyle = "#93ceffa8";
        ctx.fillRect(x-.5, y-6, 1, 12);
        ctx.fillRect(x-5, y-.5, 10, 1);
      }
    }
    ctx.fillStyle = random() > .42 ? "#f0fcff" : "#83bdff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2*Math.PI);
    ctx.fill();
  }
}

// Build one cloud bank from layered, sunlit billows. Reuse the bitmap at
// several scales. No noise generation or canvas drawing during scrolling.
function cloudBank(seed: number) {
  const random = randomSource(seed);
  const bank = document.createElement("canvas");
  bank.width = 880;
  bank.height = 350;
  const ctx = bank.getContext("2d")!;
  function puff(x: number, y: number, size: number, aspect: number, depth: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size * aspect);
    const light = ctx.createRadialGradient(-.23, -.56, .12, 0, 0, 1);
    light.addColorStop(0, "#ffffff");
    light.addColorStop(.49, "#fbfeff");
    light.addColorStop(.81, depth === 2 ? "#eff8ffef" : "#dcefffdb");
    light.addColorStop(1, "#d4edff00");
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    if (depth === 0) return;
    for (let j = 0; j < 7; j++) {
      const angle = Math.PI * (1 + (j + random()) / 7);
      puff(x + Math.cos(angle) * size * .72, y + Math.sin(angle) * size * aspect * .72,
        size * (.16 + random() * .22), .55 + random() * .5, depth - 1);
    }
  }
  for (let i = 0; i < 13; i++) {
    const x = 120 + 52*i;
    const t = Math.sin(i * Math.PI / 12);
    puff(x, 230 - t*(26 + random()*48), 63 + t*58, .32 + t*random()*.65, 2);
  }
  puff(430, 247, 310, .2, 1);
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, 0, 0, bank.height);
  fade.addColorStop(.45, "white");
  fade.addColorStop(.92, "transparent");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, bank.width, bank.height);
  return bank;
}

function clouds(ctx: CanvasRenderingContext2D, w: number, h: number, near: boolean) {
  const bank = cloudBank(near ? 12 : 67);
  const positions = near
    ? [[.03,.84,.68,.99], [.43,.97,.47,.92], [.98,.64,.48,.91], [.86,.11,.41,.72]]
    : [[.17,.17,.34,.62], [.6,.31,.6,.54], [.83,.79,.88,.84], [.1,.68,.42,.58]];
  for (const [x, y, span, alpha] of positions) {
    const width = Math.max(w,h*.9) * span;
    const height = Math.min(width*.4, h*.49);
    ctx.globalAlpha = alpha;
    for (const offset of [-h,0,h]) {
      ctx.drawImage(bank, w*x-width/2, h*y-height/2+offset, width, height);
    }
  }
}

export default function Sky() {
  const { theme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sky = ref.current!;
    let last = "";
    const paint = () => {
      const w = sky.clientWidth, h = sky.clientHeight;
      if (!w || !h || last === w + "/" + h) return;
      last = w + "/" + h;
      const dpr = Math.min(devicePixelRatio, 1.5, 1900/w, 1250/h);
      sky.querySelectorAll("canvas").forEach((canvas, i) => {
        canvas.width = Math.round(w * dpr);
        canvas.height = 2 * Math.round(h * dpr);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.scale(canvas.width/w, canvas.height/(2*h));
        (theme === "dark" ? stars : clouds)(ctx, w, h, i === 1);
        ctx.resetTransform();
        ctx.globalAlpha = 1;
        ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height/2, 0, canvas.height/2, canvas.width, canvas.height/2);
      });
    };
    const resize = new ResizeObserver(paint);
    resize.observe(sky);
    paint();
    return () => resize.disconnect();
  }, [theme]);
  return <div ref={ref} className="cq-sky" aria-hidden="true"><canvas/><canvas/></div>;
}
