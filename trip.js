// The passenger sits between the two folds of the paper fuselage.
export const plane = `<svg viewBox="0 0 400 255" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#43337f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<path d="M7 233Q69 242 118 178" stroke="#7250df" stroke-dasharray="6 10"/>
<g class="jets" stroke="none"><path d="M143 148Q70 152 27 206Q50 193 78 196L55 218Q135 195 143 148" fill="#ff8850"/><path d="M141 158Q92 164 70 190Q88 186 104 186L90 197Q122 184 141 158" fill="#fff1a3"/></g>
<path d="M35 119 377 44 124 164Z" fill="#efeaff"/>
<path d="M112 147 377 44 111 211Z" fill="#a897fc"/>
<path d="M111 211 159 154 218 154Z" fill="#6d51d2"/>
<g class="pilot">
<path d="M177 119Q173 100 156 99L143 103Q148 140 186 150" fill="#403373"/>
<path d="M175 116Q180 136 200 132L230 111 256 131" stroke="#292142" stroke-width="20"/>
<path d="M181 82Q154 89 168 129Q184 138 209 121L204 97Z" fill="#ffb642"/>
<path d="M180 91Q148 74 121 89T64 81L82 104Q118 117 143 99L180 99" fill="#ff644f" class="scarf"/>
<path d="M178 78 180 95 195 94 196 76" fill="#ec9462"/>
<g class="head">
<path d="M212 44Q221 52 219 61L225 67 218 71Q216 87 198 85L174 74 169 47Z" fill="#ffc394"/>
<path d="M170 75Q139 57 162 29Q171 18 196 23Q226 22 220 48L198 49 182 71Z" fill="#352459"/>
<path d="M156 49 197 44" stroke="#bf9aff" stroke-width="8"/>
<rect x="191" y="31" width="32" height="21" rx="9" fill="#a3ecff" transform="rotate(-7 206 41)"/>
<path d="M198 45 205 36M208 44 214 36" stroke="white"/>
<circle cx="178" cy="65" r="8" fill="#ffc394"/>
<path d="M210 59v3M216 76q-5 1-8-3"/>
<path d="M196 68h5" stroke="#f18a67" stroke-width="5"/>
</g>
<path d="M171 81Q188 92 201 85L203 96Q185 104 168 92Z" fill="#ff644f"/>
<path d="M185 106Q199 120 220 104L232 97" stroke-width="16"/>
<path d="M185 106Q199 120 220 104L232 97" stroke="#ffb642" stroke-width="10"/>
<path d="M233 91q4-12 9-5 11-5 12 4t-16 12Z" fill="#ffc394"/>
<path d="M242 78 251 114" stroke-width="5"/>
</g>
<path d="M149 161 377 44 243 236Z" fill="#c4b5ff"/>
<path d="M150 161 377 44 181 176Z" fill="#e5deff" stroke="none"/>
<path d="M149 161 377 44 243 236Z"/>
<path d="M246 141q4 15 19 12-14 6-13 21-5-14-19-13 14-6 13-20" fill="#fff" stroke="none"/>
<path d="M55 140 22 149M72 150 44 160M151 200 125 224" stroke="#fff" stroke-width="4"/>
</svg>`;
let active = false;
export function depart(open) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (active) return;
  if (reduce.matches || !Element.prototype.animate) return open();
  active = true;
  const source = document.querySelector("#airship");
  const box = source.getBoundingClientRect();
  const stage = document.createElement("div");
  stage.className = "trip";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML =
    '<div class="sky"></div><div class="traveller">' + plane + "</div>";
  document.body.append(stage);
  const craft = stage.lastElementChild;
  const size = Math.min(innerWidth * 0.75, 460, innerHeight * 0.62);
  const x = box.x + box.width / 2 - innerWidth / 2,
    y = box.y + box.height / 2 - innerHeight / 2;
  craft.style.width = size + "px";
  const base = "translate(-50%,-50%) ";
  const position = (dx, dy, k, a) =>
    base +
    "translate(" +
    dx +
    "px," +
    dy +
    "px) rotate(" +
    a +
    "deg) scale(" +
    k +
    ")";
  const flight = craft.animate(
    [
      { transform: position(x, y, box.width / size, 0) },
      {
        transform: position(-innerWidth * 0.085, innerHeight * 0.06, 1, 11),
        offset: 0.38,
        easing: "ease-in-out",
      },
      {
        transform: position(-innerWidth * 0.105, innerHeight * 0.08, 0.94, 4),
        offset: 0.58,
        easing: "ease-in",
      },
      {
        transform: position(
          innerWidth * 0.76 + size * 0.5,
          -innerHeight * 0.7,
          1.25,
          -7,
        ),
      },
    ],
    { duration: 1430, easing: "linear", fill: "forwards" },
  );
  stage.firstElementChild.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.29 },
      { opacity: 1, offset: 0.71 },
      { opacity: 0 },
    ],
    { duration: 1520, fill: "forwards" },
  );
  source.style.visibility = "hidden";
  document.querySelector("main").inert = true;
  document.querySelector("aside").inert = true;
  let entered = false;
  function enter() {
    if (entered) return;
    entered = true;
    document.querySelector("main").inert = false;
    document.querySelector("aside").inert = false;
    open();
  }
  function finish() {
    clearTimeout(jump);
    clearTimeout(safety);
    enter();
    stage.remove();
    source.style.visibility = "";
    active = false;
    document.removeEventListener("keydown", escape);
    reduce.removeEventListener("change", finish);
  }
  function escape(e) {
    if (e.key === "Escape") finish();
  }
  const jump = setTimeout(enter, 1050),
    safety = setTimeout(finish, 1530);
  stage.onclick = finish;
  document.addEventListener("keydown", escape);
  reduce.addEventListener("change", finish);
}
