/* ============================================================
   Кибербезопасность - логика страницы
   ============================================================ */

const nav = document.getElementById("nav");
const links = document.getElementById("links");
const burger = document.getElementById("burger");
const toTop = document.getElementById("toTop");

/* ---------- навигация ---------- */
const onScroll = () => {
  nav.classList.toggle("scrolled", window.scrollY > 24);
  toTop.classList.toggle("show", window.scrollY > 600);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

burger.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
});

links.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    links.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  });
});

/* активный пункт меню при скролле */
const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...links.querySelectorAll("a")];

const setActive = (id) => {
  navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
};

if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach((s) => spy.observe(s));
}

/* ---------- появление блоков ---------- */
const revealEls = [...document.querySelectorAll(".reveal")];
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add("visible"), i * 40);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}


/* ---------- форма ---------- */
const form = document.getElementById("contactForm");
const hint = document.getElementById("formHint");
const FORM_ENDPOINT = "https://formspree.io/f/mqpqodjw";

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = form.elements["name"].value.trim();
  const email = form.elements["email"].value.trim();
  const message = form.elements["message"].value.trim();

  if (!name || !email || !message) {
    hint.textContent = "Заполни все поля - иначе сообщение не уйдёт.";
    hint.classList.add("error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    hint.textContent = "Похоже, email с опечаткой.";
    hint.classList.add("error");
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = "Отправляю…";
  hint.classList.remove("error", "sent");
  hint.textContent = "";

  try {
    const data = new FormData(form);
    data.append("_subject", `Сообщение с сайта: ${name}`);

    const res = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
    });

    if (res.ok) {
      hint.textContent = "Готово! Сообщение у меня. Спасибо 🙌";
      hint.classList.add("sent");
      form.reset();
      btn.innerHTML = "Отправлено ✓";
      setTimeout(() => { btn.innerHTML = original; hint.classList.remove("sent"); }, 2200);
    } else {
      const err = await res.json().catch(() => ({}));
      const msg = (err.errors && err.errors.map((x) => x.message).join(", ")) || "Не получилось отправить.";
      hint.textContent = msg + " Попробуй ещё раз или напиши позже.";
      hint.classList.add("error");
    }
  } catch (err) {
    hint.textContent = "Нет соединения с сервером. Проверь интернет и попробуй снова.";
    hint.classList.add("error");
  } finally {
    btn.disabled = false;
    if (!hint.classList.contains("sent")) btn.innerHTML = original;
  }
});

/* ---------- источники изображений ---------- */
const modal = document.getElementById("creditsModal");
const creditsBtn = document.getElementById("creditsBtn");
const creditsClose = document.getElementById("creditsClose");
const creditsList = document.getElementById("creditsList");

const privacyModal = document.getElementById("privacyModal");
const privacyBtn = document.getElementById("privacyBtn");
const privacyClose = document.getElementById("privacyClose");

const LICENSES = {
  cc0: "CC0",
  by: "CC BY",
  "by-sa": "CC BY-SA",
  "by-nc": "CC BY-NC",
  "by-nc-sa": "CC BY-NC-SA",
  "by-nc-nd": "CC BY-NC-ND",
};

let lastFocused = null;

function openModal(m) {
  lastFocused = document.activeElement;
  m.classList.add("open");
  m.setAttribute("aria-hidden", "false");
  const first = m.querySelector(".modal-close");
  if (first) first.focus();
}

function closeModal(m) {
  m.classList.remove("open");
  m.setAttribute("aria-hidden", "true");
  if (lastFocused && lastFocused.focus) lastFocused.focus();
}

async function openCredits() {
  openModal(modal);
  if (creditsList.dataset.loaded) return;
  try {
    const data = window.CREDITS || [];
    if (!data.length) throw new Error("no data");
    creditsList.innerHTML = data
      .map((c) => {
        const lic = LICENSES[c.license] || c.license;
        const link = c.source ? `<a href="${c.source}" target="_blank" rel="noopener">источник</a>` : "";
        return `<li><b>${c.file}</b> - ${c.title}. Автор: ${c.creator}. Лицензия: ${lic}. ${link}</li>`;
      })
      .join("");
    creditsList.dataset.loaded = "1";
  } catch (e) {
    creditsList.innerHTML = "<li>Не удалось загрузить список источников.</li>";
  }
}

creditsBtn.addEventListener("click", openCredits);
creditsClose.addEventListener("click", () => closeModal(modal));

privacyBtn.addEventListener("click", () => openModal(privacyModal));
privacyClose.addEventListener("click", () => closeModal(privacyModal));

[modal, privacyModal].forEach((m) => {
  m.addEventListener("click", (e) => {
    if (e.target === m) closeModal(m);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  [modal, privacyModal].forEach((m) => {
    if (m.classList.contains("open")) closeModal(m);
  });
});

/* ---------- кастомный курсор ---------- */
(function initCursor() {
  const fine = window.matchMedia("(pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (!fine || reduce || !dot || !ring) return;

  document.documentElement.classList.add("cursor-ready");

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;
  let scale = 1;
  let targetScale = 1;

  window.addEventListener("pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
  }, { passive: true });

  const interactive = "a, button, .qs-card, .threat-card, summary, input, textarea";
  document.addEventListener("pointerover", (e) => {
    if (e.target.closest(interactive)) {
      ring.classList.add("hover");
      targetScale = 1.55;
    }
  });
  document.addEventListener("pointerout", (e) => {
    if (e.target.closest(interactive)) {
      ring.classList.remove("hover");
      targetScale = 1;
    }
  });

  window.addEventListener("pointerdown", () => { targetScale = 0.85; ring.classList.add("click"); });
  window.addEventListener("pointerup", () => {
    ring.classList.remove("click");
    targetScale = ring.classList.contains("hover") ? 1.55 : 1;
  });

  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    scale += (targetScale - scale) * 0.2;
    ring.style.transform = `translate(${rx}px, ${ry}px) scale(${scale.toFixed(3)})`;
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ---------- 3D-наклон карточек ---------- */
(function initTilt() {
  const fine = window.matchMedia("(pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;

  const selector =
    ".threat-card, .hygiene-card, .checklist-card, .glass-card, .qs-card, .author-card, .contact-form, .about-visual, .about-list div, .wide-visual, .faq-item, .faq-visual, .faq-note";

  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;

      card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (py * 100).toFixed(1) + "%");

      const max = 6;
      const ry = (px - 0.5) * max * 2;
      const rx = -(py - 0.5) * max * 2;

      card.style.transform =
        "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateZ(12px)";
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
})();


/* ---------- мягкий переход при загрузке с хэшем ---------- */
if (location.hash) {
  const target = document.querySelector(location.hash);
  if (target) {
    setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 120);
  }
}
