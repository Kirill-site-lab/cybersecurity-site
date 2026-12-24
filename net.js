/* ============================================================
   ФОН «НЕЙРОСЕТЬ» — canvas-частицы с соединениями
   На телефонах: меньше частиц, DPR 1, 30 fps.
   ============================================================ */

(function () {
  const canvas = document.getElementById("bgNet");
  if (!canvas) return;

  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduce = reduceQuery.matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1;
  let particles = [];
  let mouse = { x: -9999, y: -9999 };
  let isSmall = false;
  let LINK = 130;      // радиус соединения
  const MOUSE_R = 160; // радиус реакции на мышь
  let lastFrame = 0;
  let running = false;

  function checkSmall() {
    return window.matchMedia("(max-width: 860px)").matches ||
           window.matchMedia("(pointer: coarse)").matches;
  }

  function resize() {
    isSmall = checkSmall();
    if (isSmall) { running = false; return; }

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    LINK = 130;
    build();

    if (reduce) draw();
    else start();
  }

  function build() {
    const count = isSmall
      ? Math.min(45, Math.max(22, Math.floor((w * h) / 24000)))
      : Math.min(110, Math.max(35, Math.floor((w * h) / 18000)));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.6,
      });
    }
  }

  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  window.addEventListener("resize", resize);

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // связи
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          const o = (1 - d / LINK) * 0.32;
          ctx.strokeStyle = `rgba(34, 211, 238, ${o})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // точки
    for (const p of particles) {
      ctx.fillStyle = "rgba(180, 230, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function start() {
    if (running || reduce || isSmall) return;
    running = true;
    requestAnimationFrame(step);
  }

  function step(now) {
    if (reduce || isSmall) { running = false; return; }
    now = now || performance.now();

    // на мобильных 30 fps
    if (isSmall && now - lastFrame < 32) {
      requestAnimationFrame(step);
      return;
    }
    lastFrame = now;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      // отталкивание от курсора
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_R && dist > 0.1) {
        const force = (MOUSE_R - dist) / MOUSE_R;
        p.x += (dx / dist) * force * 1.4;
        p.y += (dy / dist) * force * 1.4;
      }

      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;
    }

    draw();
    requestAnimationFrame(step);
  }

  resize();
})();
