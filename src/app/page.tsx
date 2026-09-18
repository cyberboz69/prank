"use client";

import { useEffect, useRef, useState } from "react";

type Star = {
  x: number;
  y: number;
  z: number;
  pz: number;
};

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [name, setName] = useState("");
  const [screen, setScreen] = useState<"home" | "loading" | "result">("home");
  const [progress, setProgress] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [hyperspeed, setHyperspeed] = useState(false);

  const nameRef = useRef("");
  const speedRef = useRef(5);
  const hyperspeedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    nameRef.current = name;
  }, [name]);

  /* =========================
     STARFIELD
  ========================= */

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;

    const stars: Star[] = [];

    const STAR_COUNT = 550;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createStar = (): Star => {
      return {
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * width,
        pz: width,
      };
    };

    const resetStar = (star: Star) => {
      star.x = (Math.random() - 0.5) * width;
      star.y = (Math.random() - 0.5) * height;
      star.z = width;
      star.pz = width;
    };

    const initializeStars = () => {
      stars.length = 0;

      for (let i = 0; i < STAR_COUNT; i++) {
        const star = createStar();

        star.z = Math.random() * width;
        star.pz = star.z;

        stars.push(star);
      }
    };

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      for (const star of stars) {
        star.pz = star.z;

        star.z -= speedRef.current;

        if (star.z <= 1) {
          resetStar(star);
          continue;
        }

        const sx = (star.x / star.z) * width + centerX;
        const sy = (star.y / star.z) * height + centerY;

        const px = (star.x / star.pz) * width + centerX;
        const py = (star.y / star.pz) * height + centerY;

        if (
          sx < 0 ||
          sx > width ||
          sy < 0 ||
          sy > height
        ) {
          resetStar(star);
          continue;
        }

        const size = Math.max(0.5, (1 - star.z / width) * 3);

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);

        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.lineWidth = size;

        ctx.stroke();
      }

      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    initializeStars();
    draw();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);

      if (hyperspeedTimer.current) {
        clearTimeout(hyperspeedTimer.current);
      }
    };
  }, []);

  /* =========================
     HYPERSPEED
  ========================= */

  const activateSpeed = () => {
    if (screen !== "home") return;

    setHyperspeed(true);
    speedRef.current = 32;

    if (hyperspeedTimer.current) {
      clearTimeout(hyperspeedTimer.current);
    }

    hyperspeedTimer.current = setTimeout(() => {
      speedRef.current = 5;
      setHyperspeed(false);
    }, 1200);
  };

  /* =========================
     DINOSAUR JUMP
  ========================= */

  const dinosaurJump = (event: React.MouseEvent<HTMLImageElement>) => {
    event.stopPropagation();

    if (jumping) return;

    setJumping(true);

    setTimeout(() => {
      setJumping(false);
    }, 650);
  };

  /* =========================
     START SYSTEM
  ========================= */

  const startSystem = () => {
    if (!name.trim() || screen !== "home") return;

    setScreen("loading");
    setProgress(0);

    let current = 0;

    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 3;

      if (current >= 100) {
        current = 100;
        clearInterval(interval);

        setProgress(100);

        setTimeout(() => {
          setScreen("result");
        }, 700);
      } else {
        setProgress(current);
      }
    }, 120);
  };

  /* =========================
     ENTER KEY
  ========================= */

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter" && name.trim()) {
      startSystem();
    }
  };

  /* =========================
     RETURN
  ========================= */

  const returnHome = () => {
    setScreen("home");
    setProgress(0);
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          width: 100%;
          min-height: 100%;
          background: #000;
        }

        body {
          overflow-x: hidden;
          font-family: "Courier New", Courier, monospace;
        }

        button,
        input {
          font: inherit;
        }

        .website {
          position: relative;
          min-height: 100vh;
          width: 100%;
          overflow: hidden;
          background:
            radial-gradient(
              circle at center,
              rgba(0, 255, 100, 0.055),
              transparent 35%
            ),
            #000;
          color: #fff;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: crosshair;
        }

        .starfield {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
        }

        .vignette {
          position: fixed;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background:
            radial-gradient(
              ellipse at center,
              transparent 35%,
              rgba(0, 0, 0, 0.45) 70%,
              rgba(0, 0, 0, 0.95) 100%
            );
        }

        .content {
          position: relative;
          z-index: 2;
          width: min(900px, 94vw);
          min-height: 100vh;
          padding: 50px 20px 25px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .top-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 18px;
          padding: 8px 14px;
          border: 1px solid rgba(0, 255, 110, 0.35);
          border-radius: 999px;
          color: #49ff88;
          background: rgba(0, 255, 100, 0.06);
          box-shadow:
            0 0 15px rgba(0, 255, 100, 0.08),
            inset 0 0 15px rgba(0, 255, 100, 0.03);
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 700;
        }

        h1 {
          margin: 0;
          color: #fff;
          font-family: "Courier New", monospace;
          font-size: clamp(28px, 6vw, 68px);
          line-height: 1.05;
          letter-spacing: 3px;
          text-transform: uppercase;
          text-shadow:
            0 0 5px rgba(255, 255, 255, 0.8),
            0 0 20px rgba(0, 255, 100, 0.18);
        }

        h1 span {
          color: #46ff7a;
          text-shadow:
            0 0 5px rgba(70, 255, 122, 0.9),
            0 0 25px rgba(70, 255, 122, 0.35);
        }

        .subtitle {
          max-width: 650px;
          margin: 18px auto 0;
          color: rgba(255, 255, 255, 0.62);
          font-size: 13px;
          line-height: 1.7;
          letter-spacing: 1px;
        }

        .dino-container {
          position: relative;
          width: min(300px, 70vw);
          height: 190px;
          margin: 20px auto 5px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .dino-glow {
          position: absolute;
          width: 180px;
          height: 70px;
          left: 50%;
          bottom: 22px;
          transform: translateX(-50%);
          border-radius: 50%;
          background: rgba(0, 255, 80, 0.15);
          filter: blur(28px);
        }

        .dino {
          position: relative;
          z-index: 2;
          width: 190px;
          max-width: 65vw;
          image-rendering: pixelated;
          cursor: pointer;
          user-select: none;
          -webkit-user-drag: none;
          transition:
            filter 0.2s ease,
            transform 0.2s ease;
          filter:
            drop-shadow(0 0 5px rgba(0, 255, 80, 0.7))
            drop-shadow(0 0 18px rgba(0, 255, 80, 0.25));
        }

        .dino:hover {
          filter:
            drop-shadow(0 0 8px rgba(0, 255, 80, 1))
            drop-shadow(0 0 28px rgba(0, 255, 80, 0.4));
          transform: scale(1.04);
        }

        .dino.jumping {
          animation: dinoJump 0.65s cubic-bezier(0.2, 0.8, 0.3, 1);
        }

        @keyframes dinoJump {
          0% {
            transform: translateY(0) scale(1);
          }

          35% {
            transform: translateY(-65px) scale(1.05);
          }

          65% {
            transform: translateY(-35px) scale(1.03);
          }

          100% {
            transform: translateY(0) scale(1);
          }
        }

        .dino-hint {
          margin: -2px 0 18px;
          color: rgba(255, 255, 255, 0.35);
          font-size: 10px;
          letter-spacing: 2px;
        }

        .name-box {
          width: min(500px, 92vw);
          padding: 22px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.035);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow:
            0 15px 50px rgba(0, 0, 0, 0.5),
            inset 0 1px rgba(255, 255, 255, 0.05);
        }

        .name-box label {
          display: block;
          margin-bottom: 12px;
          color: #49ff88;
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .name-box input {
          width: 100%;
          height: 50px;
          padding: 0 16px;
          outline: none;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 12px;
          background: rgba(0, 0, 0, 0.65);
          color: #fff;
          font-size: 14px;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .name-box input::placeholder {
          color: rgba(255, 255, 255, 0.28);
        }

        .name-box input:focus {
          border-color: rgba(73, 255, 136, 0.65);
          box-shadow:
            0 0 0 3px rgba(73, 255, 136, 0.08),
            0 0 20px rgba(73, 255, 136, 0.08);
        }

        .name-box button {
          width: 100%;
          height: 50px;
          margin-top: 12px;
          border: 1px solid rgba(73, 255, 136, 0.45);
          border-radius: 12px;
          background: rgba(73, 255, 136, 0.1);
          color: #49ff88;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          cursor: pointer;
          transition:
            background 0.2s ease,
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .name-box button:hover:not(:disabled) {
          background: rgba(73, 255, 136, 0.18);
          box-shadow: 0 0 25px rgba(73, 255, 136, 0.12);
          transform: translateY(-1px);
        }

        .name-box button:active:not(:disabled) {
          transform: translateY(1px);
        }

        .name-box button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .speed-hint {
          margin: 17px 0 0;
          color: rgba(255, 255, 255, 0.28);
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        footer {
          width: 100%;
          margin-top: 25px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          color: rgba(255, 255, 255, 0.2);
          font-size: 9px;
          letter-spacing: 1px;
        }

        /* =========================
           LOADING SCREEN
        ========================= */

        .terminal {
          width: min(650px, 94vw);
          padding: 0;
          overflow: hidden;
          border: 1px solid rgba(73, 255, 136, 0.22);
          border-radius: 16px;
          background: rgba(0, 0, 0, 0.78);
          box-shadow:
            0 0 60px rgba(0, 255, 80, 0.08),
            inset 0 0 30px rgba(0, 255, 80, 0.02);
          text-align: left;
        }

        .terminal-header {
          height: 42px;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 0 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.025);
        }

        .terminal-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
        }

        .terminal-title {
          margin-left: 5px;
          color: rgba(255, 255, 255, 0.4);
          font-size: 9px;
        }

        .terminal-body {
          padding: 30px;
        }

        .terminal-line {
          margin: 0 0 10px;
          color: #49ff88;
          font-size: 12px;
          line-height: 1.7;
        }

        .terminal-line.dim {
          color: rgba(255, 255, 255, 0.38);
        }

        .terminal-progress {
          width: 100%;
          height: 16px;
          margin: 25px 0 12px;
          overflow: hidden;
          border: 1px solid rgba(73, 255, 136, 0.25);
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.04);
        }

        .terminal-progress-fill {
          height: 100%;
          background: #49ff88;
          box-shadow: 0 0 15px rgba(73, 255, 136, 0.6);
          transition: width 0.12s linear;
        }

        .progress-text {
          display: flex;
          justify-content: space-between;
          color: rgba(255, 255, 255, 0.45);
          font-size: 10px;
        }

        /* =========================
           RESULT
        ========================= */

        .result-card {
          width: min(650px, 94vw);
          padding: 45px 25px;
          border: 1px solid rgba(73, 255, 136, 0.2);
          border-radius: 24px;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
          box-shadow:
            0 0 70px rgba(0, 255, 80, 0.08),
            inset 0 0 30px rgba(0, 255, 80, 0.025);
        }

        .result-emoji {
          margin-bottom: 15px;
          font-size: clamp(55px, 12vw, 90px);
          line-height: 1;
          animation: laugh 1.2s ease-in-out infinite;
        }

        @keyframes laugh {
          0%,
          100% {
            transform: rotate(-3deg) scale(1);
          }

          50% {
            transform: rotate(3deg) scale(1.05);
          }
        }

        .result-card h2 {
          margin: 0;
          color: #49ff88;
          font-size: clamp(24px, 6vw, 48px);
          letter-spacing: 2px;
          text-shadow: 0 0 20px rgba(73, 255, 136, 0.25);
        }

        .result-card p {
          margin: 18px auto 0;
          max-width: 500px;
          color: rgba(255, 255, 255, 0.62);
          font-size: 13px;
          line-height: 1.8;
        }

        .result-card strong {
          color: #fff;
        }

        .return-button {
          margin-top: 28px;
          padding: 13px 22px;
          border: 1px solid rgba(73, 255, 136, 0.35);
          border-radius: 10px;
          background: rgba(73, 255, 136, 0.08);
          color: #49ff88;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
          transition:
            background 0.2s ease,
            transform 0.2s ease;
        }

        .return-button:hover {
          background: rgba(73, 255, 136, 0.16);
          transform: translateY(-1px);
        }

        .hyperspeed-message {
          position: fixed;
          left: 50%;
          bottom: 28px;
          z-index: 20;
          transform: translateX(-50%);
          padding: 9px 14px;
          border: 1px solid rgba(73, 255, 136, 0.25);
          border-radius: 999px;
          background: rgba(0, 0, 0, 0.7);
          color: #49ff88;
          font-size: 9px;
          letter-spacing: 1.5px;
          pointer-events: none;
          animation: messageIn 0.2s ease-out;
        }

        @keyframes messageIn {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(8px);
          }

          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        @media (max-width: 600px) {
          .content {
            padding: 35px 14px 20px;
          }

          .top-badge {
            font-size: 9px;
            letter-spacing: 2px;
          }

          h1 {
            font-size: clamp(25px, 9vw, 48px);
            letter-spacing: 1px;
          }

          .subtitle {
            font-size: 11px;
          }

          .dino-container {
            height: 160px;
            margin-top: 12px;
          }

          .dino {
            width: 160px;
          }

          .name-box {
            padding: 17px;
          }

          .terminal-body {
            padding: 22px 18px;
          }

          .terminal-line {
            font-size: 10px;
          }

          .result-card {
            padding: 35px 18px;
          }

          footer {
            font-size: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <main
        className="website"
        onClick={activateSpeed}
      >
        <canvas
          ref={canvasRef}
          className="starfield"
        />

        <div className="vignette" />

        <section
          className="content"
          onClick={(event) => event.stopPropagation()}
        >
          {screen === "home" && (
            <>
              <div className="top-badge">
                SYSTEM ONLINE
              </div>

              <h1>
                WELCOME TO
                <br />
                <span>THE WEBSITE</span>
              </h1>

              <p className="subtitle">
                A completely normal website with absolutely
                nothing suspicious happening here.
              </p>

              <div className="dino-container">
                <div className="dino-glow" />

                <img
                  src="https://dinopixel.com/preload/0422/Dino-.webp"
                  alt="Pixel dinosaur"
                  className={`dino ${jumping ? "jumping" : ""}`}
                  onClick={dinosaurJump}
                  draggable={false}
                />
              </div>

              <p className="dino-hint">
                CLICK THE DINOSAUR
              </p>

              <div className="name-box">
                <label htmlFor="name">
                  WHAT&apos;S YOUR NAME?
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="Enter your name..."
                  value={name}
                  maxLength={24}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  onClick={(event) =>
                    event.stopPropagation()
                  }
                  onKeyDown={handleKeyDown}
                />

                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    startSystem();
                  }}
                  disabled={!name.trim()}
                >
                  ENTER THE WEBSITE
                </button>
              </div>

              <p className="speed-hint">
                CLICK ANYWHERE ELSE FOR HYPERSPEED
              </p>

              <footer>
                <span>© 2026 THE WEBSITE</span>
                <span>•</span>
                <span>NOTHING TO SEE HERE</span>
              </footer>
            </>
          )}

          {screen === "loading" && (
            <div className="terminal">
              <div className="terminal-header">
                <span className="terminal-dot" />
                <span className="terminal-dot" />
                <span className="terminal-dot" />

                <span className="terminal-title">
                  system_terminal.exe
                </span>
              </div>

              <div className="terminal-body">
                <p className="terminal-line">
                  &gt; Hello, {name || nameRef.current}
                </p>

                <p className="terminal-line">
                  &gt; Initializing website access...
                </p>

                <p className="terminal-line dim">
                  &gt; Establishing completely legitimate
                  connection...
                </p>

                <p className="terminal-line dim">
                  &gt; Please wait...
                </p>

                <div className="terminal-progress">
                  <div
                    className="terminal-progress-fill"
                    style={{
                      width: `${progress}%`,
                    }}
                  />
                </div>

                <div className="progress-text">
                  <span>PROCESSING</span>
                  <span>{progress}%</span>
                </div>
              </div>
            </div>
          )}

          {screen === "result" && (
            <div className="result-card">
              <div className="result-emoji">
                🦖😂
              </div>

              <h2>
                GOT YOU!
              </h2>

              <p>
                <strong>
                  SYSTEM COMPROMISED.
                </strong>
                <br />
                Just kidding. No virus was downloaded.
                <br />
                Your computer is completely safe.
              </p>

              <p>
                {name || nameRef.current}, you have
                officially entered...
                <br />
                absolutely nowhere.
              </p>

              <button
                className="return-button"
                onClick={returnHome}
              >
                ← RETURN TO WEBSITE
              </button>
            </div>
          )}
        </section>

        {hyperspeed && (
          <div className="hyperspeed-message">
            HYPERSPEED ACTIVATED
          </div>
        )}
      </main>
    </>
  );
}
