import "./tour.css";
export function tour(seed, icon) {
  const hero = document.querySelector("#landing");
  hero
    .querySelector(".brand")
    .insertAdjacentHTML(
      "beforeend",
      '<button id="explore">How it works ↓</button>',
    );
  hero
    .querySelector("#airship")
    .insertAdjacentHTML(
      "beforeend",
      '<span class="orbit"></span><span class="orbit second"></span>',
    );
  hero.insertAdjacentHTML(
    "afterend",
    `<div id="tour">
 <div class="tourInner">
 <small>01 &nbsp; / &nbsp; TRY THE LIBRARY</small>
 <h2>One place for <em>everything.</em></h2>
 <div id="tabs"></div><div id="examples" class="grid"></div>
 <small>02 &nbsp; / &nbsp; HOW IT WORKS</small>
 <h2>From a first idea to <em>a plan.</em></h2>
 <div class="steps">${[
   ["bookmark", "Save a find", "Paste a link, write a note or pick a photo."],
   [
     "folder",
     "Give it a home",
     "Drag a save into a collection or choose one when editing.",
   ],
   [
     "search",
     "Pick up where you left off",
     "Search by topic or set a date to revisit a save.",
   ],
 ]
   .map(([i, h, p]) => `<div>${icon(i)}<h3>${h}</h3>${p}</div>`)
   .join("")}</div>
 <button class="primary" id="startTour">Try Keeply ${icon("arrow-right")}</button>
 <footer>Keeply &nbsp; · &nbsp; Made by Sharjith <a href="https://sharjithaportfolio.vercel.app/">Portfolio ↗</a></footer></div></div>`,
  );
  const tabs = document.querySelector("#tabs"),
    examples = document.querySelector("#examples");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const scroll = (el) =>
    el.scrollIntoView({ behavior: reduced.matches ? "instant" : "smooth" });
  document.querySelector("#explore").onclick = () =>
    scroll(document.querySelector("#tour"));
  document.querySelector("#startTour").onclick = () => {
    window.scrollTo(0, 0);
    document.querySelector("#launch").click();
  };
  function filter(kind) {
    for (const b of tabs.children)
      b.setAttribute("aria-pressed", b.textContent === kind);
    examples.innerHTML = seed
      .filter((i) => kind === "All" || kind === i.type)
      .slice(0, 3)
      .map(
        (i) =>
          `<div class="example">${i.img ? `<img src="${i.img}" alt="">` : `<p>${i.body}</p>`}<strong>${i.title}</strong></div>`,
      )
      .join("");
  }
  for (const kind of ["All", "Links", "Notes", "Images"]) {
    const b = document.createElement("button");
    b.textContent = kind;
    b.onclick = () => filter(kind);
    tabs.append(b);
  }
  filter("All");
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("revealed");
    }),
  );
  document
    .querySelectorAll("#tour h2,.steps>div")
    .forEach((el) => io.observe(el));
  window.addEventListener(
    "scroll",
    () => {
      if (!reduced.matches && document.body.classList.contains("landing"))
        hero.style.setProperty(
          "--lift",
          -Math.min(scrollY, innerHeight) * 0.22 + "px",
        );
    },
    { passive: true },
  );
}
