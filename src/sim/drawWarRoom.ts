type ScreenSpec = {
  x: number;
  y: number;
  w: number;
  h: number;
  tilt: number;
  kind: "radar" | "map" | "bars" | "orbit" | "grid";
};

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawScreenContents(
  ctx: CanvasRenderingContext2D,
  spec: ScreenSpec,
  frame: number,
): void {
  const { x, y, w, h, kind } = spec;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 4, y + 4, w - 8, h - 8);
  ctx.clip();

  if (kind === "radar") {
    const cx = x + w * 0.5;
    const cy = y + h * 0.55;
    const radius = Math.min(w, h) * 0.32;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, (radius * i) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();
    const sweep = (frame * 0.035) % (Math.PI * 2);
    ctx.fillStyle = "rgba(0, 229, 255, 0.16)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, sweep, sweep + 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.85)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweep) * radius, cy + Math.sin(sweep) * radius);
    ctx.stroke();
  } else if (kind === "map") {
    ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, y + h * 0.52, w * (0.18 + i * 0.06), h * (0.12 + i * 0.05), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0, 229, 255, 0.55)";
    ctx.beginPath();
    ctx.arc(x + w * 0.42, y + h * 0.46, 3, 0, Math.PI * 2);
    ctx.arc(x + w * 0.61, y + h * 0.58, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "bars") {
    const bars = 7;
    for (let i = 0; i < bars; i += 1) {
      const bh = h * (0.18 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.04 + i)));
      const bx = x + 10 + i * ((w - 20) / bars);
      ctx.fillStyle = i % 2 === 0 ? "rgba(0, 229, 255, 0.55)" : "rgba(245, 185, 66, 0.5)";
      ctx.fillRect(bx, y + h - 10 - bh, Math.max(4, w / 16), bh);
    }
  } else if (kind === "orbit") {
    const cx = x + w * 0.5;
    const cy = y + h * 0.52;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.28, h * 0.18, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.18, h * 0.28, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    const t = frame * 0.03;
    ctx.fillStyle = "#f5b942";
    ctx.beginPath();
    ctx.arc(cx + Math.cos(t) * w * 0.28, cy + Math.sin(t) * h * 0.18, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#67e8f9";
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    for (let i = 0; i < 6; i += 1) {
      const gy = y + 10 + i * ((h - 16) / 5);
      ctx.beginPath();
      ctx.moveTo(x + 8, gy);
      ctx.lineTo(x + w - 8, gy);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0, 229, 255, 0.7)";
    ctx.fillRect(x + 10, y + 12, w * (0.25 + 0.2 * Math.abs(Math.sin(frame * 0.02))), 4);
  }

  ctx.restore();
}

function drawWallScreen(
  ctx: CanvasRenderingContext2D,
  spec: ScreenSpec,
  frame: number,
): void {
  ctx.save();
  ctx.translate(spec.x + spec.w / 2, spec.y + spec.h / 2);
  ctx.rotate(spec.tilt);
  ctx.translate(-spec.w / 2, -spec.h / 2);
  const local: ScreenSpec = { ...spec, x: 0, y: 0, tilt: 0 };

  ctx.fillStyle = "rgba(4, 16, 32, 0.92)";
  roundedRect(ctx, 0, 0, spec.w, spec.h, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.92)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fillRect(3, 3, spec.w - 6, spec.h - 6);
  drawScreenContents(ctx, local, frame);

  ctx.fillStyle = "rgba(2, 8, 18, 0.18)";
  for (let y = 4; y < spec.h - 4; y += 4) {
    ctx.fillRect(4, y, spec.w - 8, 1);
  }
  ctx.restore();
}

export function drawWarRoom(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#071526");
  sky.addColorStop(0.42, "#06101d");
  sky.addColorStop(1, "#02060d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const cyanGlow = ctx.createRadialGradient(width * 0.5, height * 0.18, 20, width * 0.5, height * 0.22, width * 0.55);
  cyanGlow.addColorStop(0, "rgba(0, 229, 255, 0.28)");
  cyanGlow.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, width, height);

  const amberGlow = ctx.createRadialGradient(width * 0.12, height * 0.08, 10, width * 0.18, height * 0.2, width * 0.35);
  amberGlow.addColorStop(0, "rgba(245, 185, 66, 0.26)");
  amberGlow.addColorStop(1, "rgba(245, 185, 66, 0)");
  ctx.fillStyle = amberGlow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#0a1628";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, height * 0.18);
  ctx.quadraticCurveTo(width * 0.5, height * 0.28, 0, height * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(245, 185, 66, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.07);
  ctx.lineTo(width * 0.28, height * 0.07);
  ctx.moveTo(width * 0.72, height * 0.07);
  ctx.lineTo(width * 0.92, height * 0.07);
  ctx.stroke();

  const wallTop = height * 0.12;
  const wallHeight = Math.max(92, height * 0.28);
  const screens: ScreenSpec[] =
    width < 520
      ? [
          { x: width * 0.06, y: wallTop, w: width * 0.4, h: wallHeight * 0.72, tilt: -0.06, kind: "radar" },
          { x: width * 0.54, y: wallTop, w: width * 0.4, h: wallHeight * 0.72, tilt: 0.06, kind: "map" },
          { x: width * 0.18, y: wallTop + wallHeight * 0.78, w: width * 0.64, h: wallHeight * 0.42, tilt: 0, kind: "orbit" },
        ]
      : [
          { x: width * 0.04, y: wallTop + 18, w: width * 0.18, h: wallHeight * 0.78, tilt: -0.12, kind: "bars" },
          { x: width * 0.23, y: wallTop, w: width * 0.24, h: wallHeight, tilt: -0.04, kind: "radar" },
          { x: width * 0.5, y: wallTop - 6, w: width * 0.22, h: wallHeight * 1.05, tilt: 0, kind: "map" },
          { x: width * 0.74, y: wallTop + 8, w: width * 0.22, h: wallHeight * 0.9, tilt: 0.08, kind: "orbit" },
        ];

  for (const screen of screens) {
    drawWallScreen(ctx, screen, frame);
  }

  const floorTop = height * 0.58;
  const floor = ctx.createLinearGradient(0, floorTop, 0, height);
  floor.addColorStop(0, "#08111d");
  floor.addColorStop(1, "#03070e");
  ctx.fillStyle = floor;
  ctx.fillRect(0, floorTop, width, height - floorTop);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i += 1) {
    const y = floorTop + ((height - floorTop) * i) / 9;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let i = -6; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + i * 18, floorTop);
    ctx.lineTo(width * 0.5 + i * width * 0.12, height);
    ctx.stroke();
  }

  const tableX = width * 0.5;
  const tableY = height * 0.7;
  const tableW = Math.min(width * 0.62, 520);
  const tableH = Math.min(height * 0.16, 92);

  ctx.fillStyle = "rgba(8, 20, 38, 0.95)";
  ctx.beginPath();
  ctx.ellipse(tableX, tableY + 18, tableW * 0.52, tableH * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 185, 66, 0.35)";
  ctx.stroke();

  const holo = ctx.createRadialGradient(tableX, tableY, 8, tableX, tableY - 20, tableW * 0.42);
  holo.addColorStop(0, "rgba(0, 229, 255, 0.46)");
  holo.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = holo;
  ctx.beginPath();
  ctx.ellipse(tableX, tableY - 8, tableW * 0.38, tableH * 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(0, 229, 255, 0.7)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(tableX, tableY, tableW * 0.28, tableH * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(tableX, tableY, tableW * 0.18, tableH * 0.7, 0.2, 0, Math.PI * 2);
  ctx.stroke();

  const globeR = Math.min(tableW * 0.12, 46);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.8)";
  ctx.beginPath();
  ctx.arc(tableX, tableY - globeR * 0.7, globeR, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(tableX, tableY - globeR * 0.7, globeR * Math.cos((i * Math.PI) / 8), globeR, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(tableX, tableY - globeR * 0.7, globeR, globeR * 0.38, 0, 0, Math.PI * 2);
  ctx.stroke();

  const orbit = frame * 0.02;
  ctx.fillStyle = "#f5b942";
  ctx.beginPath();
  ctx.arc(
    tableX + Math.cos(orbit) * tableW * 0.28,
    tableY + Math.sin(orbit) * tableH * 0.42,
    3.2,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  const sweep = (frame * 0.03) % (Math.PI * 2);
  ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
  ctx.beginPath();
  ctx.moveTo(tableX, tableY);
  ctx.ellipse(tableX, tableY, tableW * 0.3, tableH * 0.48, 0, sweep, sweep + 0.55);
  ctx.closePath();
  ctx.fill();

  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    Math.min(width, height) * 0.2,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  vignette.addColorStop(0, "rgba(2, 6, 13, 0)");
  vignette.addColorStop(1, "rgba(2, 6, 13, 0.32)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
