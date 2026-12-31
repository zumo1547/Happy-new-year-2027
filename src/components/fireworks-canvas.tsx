"use client";

import { useEffect, useRef } from "react";

type Rocket = { x: number; y: number; oldY: number; targetY: number; speed: number; color: string };
type Spark = { x: number; y: number; oldX: number; oldY: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: string };

const colors = ["#ffe6a0", "#fff7db", "#ff93c8", "#9edcff", "#d5a4ff", "#ffb477"];

export function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let nextLaunch = 280;
    let lastTime = 0;
    let colorIndex = 0;
    let pixelRatio = 0;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, bounds.width);
      const nextHeight = Math.max(1, bounds.height);
      const nextRatio = Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1 : 1.5);
      if (Math.abs(width - nextWidth) < 1 && Math.abs(height - nextHeight) < 1 && pixelRatio === nextRatio) return;
      width = nextWidth;
      height = nextHeight;
      pixelRatio = nextRatio;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const launch = () => {
      const color = colors[colorIndex++ % colors.length];
      rockets.push({
        x: width * (0.18 + Math.random() * 0.64),
        y: height + 8,
        oldY: height + 8,
        targetY: height * (0.2 + Math.random() * 0.29),
        speed: 4.5 + Math.random() * 2,
        color,
      });
    };

    const burst = (rocket: Rocket) => {
      const count = 72 + Math.floor(Math.random() * 34);
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = 1.15 + Math.random() * 3.5;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          oldX: rocket.x,
          oldY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 62 + Math.random() * 36,
          maxLife: 98,
          size: 0.8 + Math.random() * 1.9,
          color: Math.random() > 0.74 ? colors[Math.floor(Math.random() * colors.length)] : rocket.color,
        });
      }
      for (let i = 0; i < 14; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 1.2;
        sparks.push({ x: rocket.x, y: rocket.y, oldX: rocket.x, oldY: rocket.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 82, maxLife: 82, size: 2.3, color: "#fff4c8" });
      }
    };

    const draw = (time: number) => {
      const delta = lastTime ? Math.min((time - lastTime) / 16.67, 2) : 1;
      lastTime = time;
      context.clearRect(0, 0, width, height);

      if (!reduceMotion && time >= nextLaunch && rockets.length < 3) {
        launch();
        nextLaunch = time + 570 + Math.random() * 590;
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.oldY = rocket.y;
        rocket.y -= rocket.speed * delta;
        context.save();
        context.globalAlpha = 0.78;
        context.strokeStyle = rocket.color;
        context.lineWidth = 2;
        context.shadowColor = rocket.color;
        context.shadowBlur = 13;
        context.beginPath();
        context.moveTo(rocket.x, rocket.oldY + 15);
        context.lineTo(rocket.x, rocket.y);
        context.stroke();
        context.restore();
        if (rocket.y <= rocket.targetY) {
          burst(rocket);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.oldX = spark.x;
        spark.oldY = spark.y;
        spark.x += spark.vx * delta;
        spark.y += spark.vy * delta;
        spark.vx *= Math.pow(0.987, delta);
        spark.vy = spark.vy * Math.pow(0.987, delta) + 0.035 * delta;
        spark.life -= delta;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const alpha = Math.min(1, spark.life / 20) * Math.min(1, spark.life / spark.maxLife + 0.18);
        context.save();
        context.globalAlpha = alpha;
        context.strokeStyle = spark.color;
        context.lineWidth = spark.size;
        context.lineCap = "round";
        context.shadowColor = spark.color;
        context.shadowBlur = spark.size > 2 ? 12 : 7;
        context.beginPath();
        context.moveTo(spark.oldX, spark.oldY);
        context.lineTo(spark.x, spark.y);
        context.stroke();
        context.restore();
      }

      if (!reduceMotion) frame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    launch();
    if (reduceMotion) {
      for (const rocket of rockets.splice(0)) burst({ ...rocket, y: height * 0.48 });
    }
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />;
}
