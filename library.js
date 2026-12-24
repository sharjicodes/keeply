export function tagsFor(text) {
  const topics = {
    design: /design|figma|typography|layout|illustration/i,
    travel: /trip|travel|flight|hotel|itinerary/i,
    food: /coffee|recipe|food|cook|pasta/i,
    code: /github|javascript|python|developer|programming/i,
    reading: /book|read|article|essay/i,
    learning: /course|tutorial|guide|lesson/i,
  };
  return Object.keys(topics)
    .filter((t) => topics[t].test(text))
    .join(", ");
}
export function canonical(value) {
  const u = new URL(value);
  for (const k of [...u.searchParams.keys()])
    if (/^utm_|^fbclid$|^gclid$/i.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  return u.href;
}
export function localDay() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function dragCollections(move) {
  let id = null;
  const target = (e) => e.target.closest("[data-shelf],[data-page]");
  const index = (b) => Number(b?.dataset.shelf ?? b?.dataset.page);
  const clear = () =>
    document
      .querySelectorAll(".dropHere")
      .forEach((x) => x.classList.remove("dropHere"));
  document.addEventListener("dragstart", (e) => {
    const el = e.target.closest("article");
    if (!el) return;
    id = el.dataset.id;
    e.dataTransfer.setData(
      "text/plain",
      el.querySelector("strong").textContent,
    );
    e.dataTransfer.effectAllowed = "move";
  });
  document.addEventListener("dragover", (e) => {
    if (!id) return;
    const b = target(e);
    if (!b?.classList.contains("dropHere")) clear();
    if (Number.isInteger(index(b))) {
      e.preventDefault();
      b.classList.add("dropHere");
    }
  });
  document.addEventListener("drop", (e) => {
    if (!id) return;
    const col = index(target(e));
    if (Number.isInteger(col)) {
      e.preventDefault();
      move(id, col);
    }
    clear();
    id = null;
  });
  document.addEventListener("dragend", () => {
    clear();
    id = null;
  });
}
export function shareFile(name, items, esc) {
  const cards = items
    .map(
      (i) =>
        `<section>${i.img?.startsWith("data:image/webp;base64,") ? `<img alt="" src="${esc(i.img)}">` : ""}<h2>${esc(i.title)}</h2><p>${esc(i.body)}</p>${i.url ? `<a rel="noreferrer" href="${esc(i.url)}">${esc(new URL(i.url).hostname)} ↗</a>` : ""}</section>`,
    )
    .join("");
  const file = new Blob(
    [
      `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><title>${esc(name)} · Keeply</title><style>body{background:#f5f3ff;color:#271e49;font:17px/1.6 system-ui;max-width:720px;margin:6vh auto;padding:20px;overflow-wrap:anywhere}section{background:white;padding:24px;border-radius:20px;margin-bottom:20px}img{max-width:100%}p{white-space:pre-wrap}</style>KEEP​LY / SHARED COLLECTION<h1>${esc(name)}</h1>${cards}`,
    ],
    { type: "text/html" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = "Keeply collection.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function parseLibrary(json) {
  const d = JSON.parse(json);
  const string = (s) => typeof s === "string";
  if (
    !string(d.name) ||
    !d.name.trim() ||
    !["grid", "list"].includes(d.view) ||
    !Array.isArray(d.cols) ||
    !d.cols.length ||
    !d.cols.every((c) => string(c) && c.trim()) ||
    !Array.isArray(d.items)
  )
    throw Error("Invalid library");
  const ids = new Set();
  for (const i of d.items) {
    if (
      !string(i.id) ||
      !/^[-a-zA-Z0-9]+$/.test(i.id) ||
      ids.has(i.id) ||
      !Number.isInteger(i.col) ||
      !d.cols[i.col] ||
      !["Links", "Images", "Notes"].includes(i.type) ||
      ![i.title, i.body, i.url, i.img].every(string) ||
      !Number.isFinite(i.time)
    )
      throw Error("Invalid save");
    if (i.url && !["http:", "https:"].includes(new URL(i.url).protocol))
      throw Error("Unsupported link");
    if (
      i.img &&
      !/^(?:forma\.svg|(?:room|forest|coffee|coast|mountains)\.jpg|data:image\/webp;base64,[A-Za-z0-9+/=]+)$/.test(
        i.img,
      )
    )
      throw Error("Unsupported cover");
    ids.add(i.id);
  }
  return d;
}
