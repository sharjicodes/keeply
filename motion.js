const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const animate = (el, frames, duration = 300, opts = {}) => {
  if (reduced.matches || !el) return;
  return el.animate(frames, {
    duration,
    easing: "cubic-bezier(.21,.86,.27,1)",
    ...opts,
  });
};
const select = (s) => document.querySelector(s);
const visible = (r) => r.bottom > 0 && r.top < innerHeight;
const indicators = ["#nav .active", "#views .chosen", "#filters .chosen"];
export function measure() {
  if (reduced.matches) return;
  const prev = new Map();
  document.querySelectorAll("article").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (visible(r)) prev.set(el.dataset.id, { r, el });
  });
  return {
    prev,
    marks: indicators.map((s) => select(s)?.getBoundingClientRect()),
    title: select("main h1").innerText,
    count: select("#count").innerText,
  };
}
export function arrange(state) {
  if (!state) return;
  const { prev, marks, title, count } = state;
  indicators.forEach((s, i) => {
    const el = select(s),
      old = marks[i],
      r = el?.getBoundingClientRect();
    if (!old || !r || (old.x === r.x && old.y === r.y)) return;
    animate(
      el,
      [
        {
          transform:
            "translate(" + (old.x - r.x) + "px," + (old.y - r.y) + "px)",
          color: "transparent",
        },
        { transform: "none" },
      ],
      270,
    );
  });
  if (select("main h1").innerText !== title)
    animate(select("main h1"), [
      { opacity: 0, transform: "translateY(8px)" },
      { opacity: 1, transform: "none" },
    ]);
  if (select("#count").innerText !== count)
    animate(
      select("#count"),
      [
        { transform: "scale(.6)" },
        { transform: "scale(1.18)", offset: 0.5 },
        { transform: "scale(1)" },
      ],
      330,
    );
  let n = 0;
  document.querySelectorAll("article").forEach((el) => {
    const old = prev.get(el.dataset.id)?.r;
    prev.delete(el.dataset.id);
    const r = el.getBoundingClientRect();
    if (!visible(r)) return;
    const delay = Math.min(6, n++) * (old ? 12 : 32);
    if (old) {
      const x = old.x - r.x,
        y = old.y - r.y;
      if (
        Math.abs(x) +
          Math.abs(y) +
          Math.abs(old.width - r.width) +
          Math.abs(old.height - r.height) <
        1
      )
        return;
      const scale = Math.max(0.8, Math.min(1.12, old.width / r.width));
      animate(
        el,
        [
          {
            transformOrigin: "0 0",
            transform:
              "translate(" + x + "px," + y + "px) scale(" + scale + ")",
            opacity: 0.52,
          },
          { transformOrigin: "0 0", transform: "none", opacity: 1 },
        ],
        410,
        { delay, fill: "backwards" },
      );
    } else
      animate(
        el,
        [
          { transform: "translateY(22px) scale(.96)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        435,
        { delay, fill: "backwards" },
      );
  });
  for (const { el, r } of prev.values()) {
    const ghost = document.createElement("div");
    ghost.innerHTML = el.innerHTML;
    ghost.style.cssText = el.style.cssText;
    ghost.removeAttribute("data-id");
    ghost.inert = true;
    const shell = document.createElement("div");
    shell.className = "ghost " + (r.width > r.height * 3 ? "list" : "grid");
    shell.setAttribute("aria-hidden", "true");
    Object.assign(shell.style, {
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
    });
    shell.append(ghost);
    document.body.append(shell);
    animate(
      shell,
      [
        { opacity: 0.68, transform: "none" },
        { opacity: 0, transform: "scale(.91) translateY(7px)" },
      ],
      155,
    )?.finished.finally(() => shell.remove());
  }
}
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("button,a,.sort,.search");
    if (!b || reduced.matches) return;
    const r = b.getBoundingClientRect(),
      x = e.detail ? e.clientX : r.x + r.width / 2,
      y = e.detail ? e.clientY : r.y + r.height / 2;
    const pulse = document.createElement("span");
    pulse.className = "pulse";
    const modal = b.closest("dialog"),
      m = modal?.getBoundingClientRect();
    pulse.style.left = x - (m?.x || 0) + "px";
    pulse.style.top = y - (m?.y || 0) + (modal?.scrollTop || 0) + "px";
    (modal || document.body).append(pulse);
    animate(
      pulse,
      [
        { opacity: 0.5, transform: "scale(.35)" },
        { opacity: 0, transform: "scale(2.3)" },
      ],
      355,
    )?.finished.finally(() => pulse.remove());
    if (b.dataset.act === "fav" && !b.classList.contains("on")) {
      for (let i = 0; i < 8; i++) {
        const dot = document.createElement("span"),
          angle = (i * Math.PI) / 4;
        dot.className = "confetti";
        dot.style.left = r.x + r.width / 2 + "px";
        dot.style.top = r.y + r.height / 2 + "px";
        document.body.append(dot);
        animate(
          dot,
          [
            { transform: "scale(0)" },
            {
              transform:
                "translate(" +
                Math.cos(angle) * 21 +
                "px," +
                Math.sin(angle) * 21 +
                "px)",
              opacity: 1,
              offset: 0.45,
            },
            {
              transform:
                "translate(" +
                Math.cos(angle) * 36 +
                "px," +
                Math.sin(angle) * 36 +
                "px) scale(.2)",
              opacity: 0,
            },
          ],
          460,
        )?.finished.finally(() => dot.remove());
      }
    }
  },
  true,
);
export function theme(e) {
  const root = document.documentElement;
  const dark = root.dataset.theme !== "dark";
  const update = () => {
    root.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("keeply-theme", root.dataset.theme);
    select("#theme").setAttribute("aria-pressed", String(dark));
  };
  if (reduced.matches || !document.startViewTransition) return update();
  const x = e.clientX || innerWidth * 0.85,
    y = e.clientY || 45;
  const transition = document.startViewTransition(update);
  transition.ready
    .then(() =>
      root.animate(
        {
          clipPath: [
            "circle(0 at " + x + "px " + y + "px)",
            "circle(" +
              Math.hypot(innerWidth, innerHeight) +
              "px at " +
              x +
              "px " +
              y +
              "px)",
          ],
        },
        {
          duration: 540,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    .catch(() => {});
}

