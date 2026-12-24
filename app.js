import {
  parseLibrary,
  tagsFor,
  canonical,
  dragCollections,
  shareFile,
  localDay,
} from "./library.js";
import { tour } from "./tour.js";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { landscape } from "./scene.js";
import { measure, arrange, animate, theme } from "./motion.js";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-400.css";
import "./style.css";
import "./dashboard.css";
import { plane, depart } from "./trip.js";
import {
  createIcons,
  Settings2,
  Search,
  Menu,
  Plus,
  ArrowDownWideNarrow,
  ChevronDown,
  Bookmark,
  Heart,
  Archive,
  Folder,
  Link,
  Image,
  StickyNote,
  LayoutGrid,
  List,
  Ellipsis,
  X,
  Pencil,
  Trash2,
  ArchiveRestore,
  ArrowUpRight,
  Check,
  Globe,
  FolderPlus,
  Download,
  Upload,
  Clock,
  Camera,
  Moon,
  Sun,
  CalendarDays,
  House,
  ArrowRight,
} from "lucide";
const icons = {
  Settings2,
  Search,
  Menu,
  Plus,
  ArrowDownWideNarrow,
  ChevronDown,
  Bookmark,
  Heart,
  Archive,
  Folder,
  Link,
  Image,
  StickyNote,
  LayoutGrid,
  List,
  Ellipsis,
  X,
  Pencil,
  Trash2,
  ArchiveRestore,
  ArrowUpRight,
  Check,
  Globe,
  FolderPlus,
  Download,
  Upload,
  Clock,
  Camera,
  Moon,
  Sun,
  CalendarDays,
  House,
  ArrowRight,
};
const draw = () => createIcons({ icons });
const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  grid = $("#grid"),
  query = $("#query");
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const icon = (n) => '<i data-lucide="' + n + '"></i>';
const btn = (act, n, label = "", tip = label, cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-act="' +
  act +
  '" title="' +
  esc(tip) +
  '" aria-label="' +
  esc(tip) +
  '">' +
  (n ? icon(n) : "") +
  esc(label) +
  "</button>";
const colors = ["#9476ef", "#51b897", "#f49b5e", "#649fe8", "#e9819f"];
const cols = ["Design", "Travel", "Personal", "Learning", "Food & drinks"];
const seed = [
  [
    "Links",
    "Forma — Visual inspiration",
    0,
    "forma.svg",
    "https://www.are.na/",
    "Branding, typography and graphic forms.",
    1,
  ],
  [
    "Images",
    "A summer in Cinque Terre",
    1,
    "coast.jpg",
    "",
    "Pastel houses on the Italian Riviera.",
    0,
  ],
  [
    "Notes",
    "Weekend plans",
    2,
    "",
    "",
    "Visit the farmers’ market\nPick up fresh flowers\nTry a new pasta recipe\nWatch a Studio Ghibli film",
    1,
  ],
  [
    "Images",
    "Warm minimal interiors",
    0,
    "room.jpg",
    "",
    "Natural materials and sunlit rooms.",
    0,
  ],
  [
    "Notes",
    "A little reminder",
    2,
    "",
    "",
    "“The best way to predict the future is to invent it.”\n— Alan Kay",
    0,
  ],
  [
    "Links",
    "A field guide to slow travel",
    1,
    "forest.jpg",
    "https://www.lonelyplanet.com/",
    "A starting point for planning the next trip.",
    1,
  ],
  [
    "Links",
    "Coffee brewing guides",
    4,
    "coffee.jpg",
    "https://bluebottlecoffee.com/us/eng/brew-guides",
    "",
    0,
  ],
  ["Images", "Above the clouds", 1, "mountains.jpg", "", "", 0],
  [
    "Notes",
    "Books to read",
    3,
    "",
    "",
    "The Design of Everyday Things\nThe Creative Act\nThe Art of Noticing",
    0,
  ],
].map(([type, title, col, img, url, body, fav], i) => ({
  id: String(i),
  type,
  title,
  col,
  img,
  url,
  body,
  fav,
  sample: true,
  time: Date.now() - [2, 4, 6, 22, 26, 45, 54, 74, 124][i] * 3600000,
}));
const key = "keeply-v1",
  initial = { cols, items: seed, name: "Guest", view: "grid" };
let db = JSON.parse(localStorage.getItem(key) || "null") || initial,
  page = "Dashboard",
  type = "All",
  sort = "Newest",
  timer;
const types = { All: "", Links: "link", Notes: "sticky-note", Images: "image" };
if (!localStorage.getItem(key))
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {}
function toast(msg, undo) {
  clearTimeout(timer);
  const el = $("#toast");
  el.textContent = msg;
  if (undo) {
    const b = document.createElement("button");
    b.textContent = "Undo";
    b.onclick = () => {
      el.className = "";
      undo();
    };
    el.append(b);
  }
  el.className = "up";
  timer = setTimeout(() => (el.className = ""), 5000);
}
function commit(next, msg, undo = false) {
  $("#toast").className = "";

  const old = db;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    if (modal.open)
      $(".error").textContent = "Storage full. Try a smaller image.";
    else toast("Storage full");
    return;
  }
  db = next;
  modal.close();
  render();
  if (msg)
    toast(
      msg,
      undo
        ? () => {
            page = "All saves";
            commit(old, "Restored");
          }
        : null,
    );
}
const age = (time) => {
  let h = Math.max(0, (Date.now() - time) / 3600000);
  return h < 1
    ? "Just now"
    : h < 24
      ? Math.floor(h) + "h ago"
      : Math.floor(h / 24) + "d ago";
};
const subset = (k) =>
  db.items.filter((it) =>
    k === "Archive"
      ? it.archived
      : !it.archived &&
        (k === "All saves" || (k === "Favorites" ? it.fav : it.col === k)),
  );
dragCollections((id, col) => {
  const item = db.items.find((i) => i.id === id);
  if (item && item.col !== col && db.cols[col])
    commit(
      {
        ...db,
        items: db.items.map((i) =>
          i === item ? { ...i, col, sample: false } : i,
        ),
      },
      "Moved to " + db.cols[col],
      true,
    );
});
function card(it) {
  let { id, title, img, body, url, col, fav } = it;
  let note = it.type === "Notes",
    quote = id === "4",
    domain = url ? new URL(url).hostname.replace(/^www\./, "") : "";
  const cover = img
    ? '<img alt="" src="' + esc(img) + '">'
    : note
      ? '<div class="paper ' +
        (quote ? "quote" : "") +
        '">' +
        (quote
          ? "<div>" + esc(body) + "</div>"
          : "<b>" +
            esc(title) +
            "</b><p>" +
            esc(
              body
                .split("\n")
                .map((line) => "○  " + line)
                .join("\n"),
            ) +
            "</p>") +
        "</div>"
      : '<div class="web generated"><b>' +
        esc(domain[0]?.toUpperCase()) +
        "</b>" +
        esc(domain) +
        "</div>";
  return (
    '<article draggable="true" data-id="' +
    id +
    '" style="--color:' +
    colors[col % 5] +
    '"><button class="open" data-act="open" aria-label="Open ' +
    esc(title) +
    '"><div class="cover">' +
    cover +
    '<span class="collection-chip">' +
    icon("folder") +
    esc(db.cols[col]) +
    "</span>" +
    '</div><div class="info"><strong>' +
    esc(title) +
    '</strong><div class="meta">' +
    icon(types[it.type]) +
    esc(domain || it.type.slice(0, -1)) +
    "<span>·</span>" +
    (it.due ? esc(it.due <= localDay() ? "Due now" : it.due) : age(it.time)) +
    "</div></div></button>" +
    btn(
      "fav",
      "heart",
      "",
      fav ? "Unfavorite" : "Favorite",
      "heart " + (fav ? "on" : ""),
    ) +
    btn("open", "ellipsis", "", "More options", "more") +
    "</article>"
  );
}
document.documentElement.dataset.theme =
  localStorage.getItem("keeply-theme") || "light";
$("#theme").innerHTML = icon("sun") + icon("moon");
$("#theme").setAttribute(
  "aria-pressed",
  String(document.documentElement.dataset.theme === "dark"),
);
$("#welcome").insertAdjacentHTML("afterbegin", landscape);
document.body.insertAdjacentHTML(
  "afterbegin",
  `
<section id="landing" aria-label="Welcome to Keeply">
  <div class="brand"><img src="mark.svg" alt="">Keeply</div>
  <div class="intro">
    <div>
      <h1>Save it now.<br>Find it <em>later.</em></h1>
      <p>Keep links, notes and images together. Group them into collections and search everything in seconds.</p>
      <button id="launch" class="primary" data-act="launch">Open dashboard ${icon("arrow-right")}</button>
    </div>
    <button id="airship" data-act="launch" aria-label="Fly into the dashboard">${plane}</button>
  </div>
  <div class="localNote">Saved in this browser &nbsp; · &nbsp; Works offline &nbsp; · &nbsp; No account needed</div>
</section>`,
);
tour(seed, icon);
function route() {
  const capture = location.hash.startsWith("#save?");
  const landing = location.hash !== "#dashboard" && !capture;
  document.body.classList.toggle("landing", landing);
  menu();
  window.scrollTo(0, 0);
  if (landing) {
    if (modal.open) modal.close();
    document.title = "Keeply — Your personal library";
  } else {
    openLibrary("All", "Dashboard");
    if (capture) {
      const q = new URLSearchParams(location.hash.slice(6));
      history.replaceState(null, "", "#dashboard");
      if (/^https?:\/\//i.test(q.get("url")))
        edit({
          img: /^data:image\/webp;base64,[a-zA-Z0-9+\/=]+$/.test(q.get("cover"))
            ? q.get("cover")
            : "",
          url: q.get("url"),
          title: q.get("title")?.slice(0, 180),
          body: q.get("body")?.slice(0, 500),
        });
    }
  }
}
window.addEventListener("hashchange", route);
$("#welcome").insertAdjacentHTML("afterend", '<div id="summary"></div>');
$(".toolbar").insertAdjacentHTML(
  "beforeend",
  btn("viewAll", "arrow-right", "View all", "View all saves", "seeAll"),
);
$(".seeAll").id = "recentLink";
grid.insertAdjacentHTML(
  "afterend",
  '<section id="dashboardCollections"><h2>Collections</h2><div class="shelves"></div></section>',
);
$("#summary").insertAdjacentHTML("afterend", '<div id="reminders"></div>');
$(".toolbar").insertAdjacentHTML("afterend", '<div id="sharing"></div>');
function reminders() {
  const due = subset("All saves")
    .filter((i) => i.due)
    .sort((a, b) => a.due.localeCompare(b.due));
  $("#reminders").innerHTML = due
    .map(
      (i) =>
        `<button data-reminder="${esc(i.id)}">${icon("calendar-days")} ${i.due <= localDay() ? "Due now" : esc(i.due)} · ${esc(i.title)}</button>`,
    )
    .join("");
}
function dashboard() {
  reminders();
  const active = subset("All saves");
  $("#summary").innerHTML = [
    ["All saves", "bookmark", "#8456ef"],
    ["Links", "link", "#417ee6"],
    ["Notes", "sticky-note", "#d68a29"],
    ["Images", "image", "#219d83"],
  ]
    .map(([name, n, color]) => {
      const total =
        name === "All saves"
          ? active.length
          : active.filter((x) => x.type === name).length;
      return (
        '<button data-stat="' +
        name +
        '" style="--accent:' +
        color +
        '">' +
        icon(n) +
        "<span><b>" +
        total +
        "</b>" +
        name +
        "</span></button>"
      );
    })
    .join("");
  $(".shelves").innerHTML = db.cols
    .map(
      (name, i) =>
        '<button data-shelf="' +
        i +
        '" style="--accent:' +
        colors[i % 5] +
        '">' +
        icon("folder") +
        "<span><b>" +
        esc(name) +
        "</b>" +
        subset(i).length +
        " saved</span></button>",
    )
    .join("");
}
function openLibrary(filter = "All", destination = "All saves") {
  page = destination;
  type = filter;
  query.value = "";
  window.scrollTo(0, 0);
  render();
  $("main h1").tabIndex = -1;
  $("main h1").focus({ preventScroll: true });
}
new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  if (width > 0 && height > 0)
    $(".sun").setAttribute(
      "transform",
      "translate(848 88) scale(" +
        (height * 1160) / (width * 208) +
        " 1) translate(-848 -88)",
    );
}).observe($(".scenery"));
function welcome() {
  const now = new Date(),
    hour = now.getHours();
  $("#date").innerHTML =
    icon("calendar-days") +
    now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  $("#greeting").innerHTML =
    "Good " +
    (hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening") +
    (db.name === "Guest" ? "<em>!" : ", <em>" + esc(db.name.split(" ")[0])) +
    "</em>";
}
setInterval(() => {
  welcome();
  if (page === "Dashboard") reminders();
  draw();
}, 60000);
function render() {
  const snapshot = measure();
  const home = page === "Dashboard";
  document.body.classList.toggle("home", home);
  document.title = home ? "Keeply — Dashboard" : "Keeply — Your library";
  if (home) dashboard();
  else {
    $("#summary").replaceChildren();
    $(".shelves").replaceChildren();
  }
  welcome();
  $("#sharing").innerHTML =
    typeof page === "number" && subset(page).length
      ? btn("share", "download", "Share collection")
      : "";
  $(".avatar").textContent = Array.from(db.name)[0].toUpperCase();
  const nav = (k, n, name) =>
    '<button class="nav ' +
    (k === page ? "active" : "") +
    '" data-page="' +
    k +
    '" style="--color:' +
    colors[k % 5] +
    '">' +
    icon(n) +
    "<span>" +
    esc(name || k) +
    "</span><small>" +
    subset(k).length +
    "</small></button>";
  $("#nav").innerHTML =
    '<button data-page="Dashboard" class="nav ' +
    (home ? "active" : "") +
    '">' +
    icon("house") +
    "Dashboard</button>" +
    nav("All saves", "bookmark") +
    nav("Favorites", "heart") +
    nav("Archive", "archive") +
    '<div class="collections">Collections' +
    btn("collection", "plus", "", "New collection") +
    "</div>" +
    db.cols.map((c, i) => nav(i, "folder", c)).join("");
  $("main h1").textContent = home
    ? "Recent saves"
    : typeof page === "number"
      ? db.cols[page]
      : page;
  $("#filters").innerHTML = Object.entries(types)
    .map(([k, n]) => btn("filter" + k, n, k, k, k === type ? "chosen" : ""))
    .join("");
  $("#views").innerHTML = ["grid", "list"]
    .map((v) =>
      btn(
        v,
        v === "grid" ? "layout-grid" : "list",
        "",
        v + " view",
        db.view === v ? "chosen" : "",
      ),
    )
    .join("");
  let items = subset(home ? "All saves" : page).filter(
    (i) =>
      (type === "All" || i.type === type) &&
      [
        i.title,
        i.tags ?? tagsFor(i.title + " " + i.body),
        i.body,
        i.url,
        db.cols[i.col],
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
  );
  items.sort((a, b) =>
    sort === "Newest"
      ? b.time - a.time
      : sort === "Oldest"
        ? a.time - b.time
        : a.title.localeCompare(b.title),
  );
  $("#count").textContent = items.length;
  if (home) items = items.sort((a, b) => b.time - a.time).slice(0, 3);
  grid.className = home ? "grid" : db.view;
  grid.innerHTML =
    items.map(card).join("") ||
    (home
      ? '<div class="blank"><h2>Start your library</h2>' +
        btn("new", "plus", "Add a save") +
        "</div>"
      : "") ||
    '<div class="blank">' +
      icon("bookmark") +
      "<h2>" +
      (query.value ? "No matches" : "Nothing here yet") +
      "</h2>" +
      btn(
        "reset",
        "",
        query.value || type !== "All" ? "Clear filters" : "Back to all saves",
      ) +
      "</div>";
  draw();
  arrange(snapshot);
}
function show(html) {
  modal.innerHTML =
    btn("close", "x", "", "Close", "close") +
    html +
    '<div role="alert" class="error"></div>';
  draw();
  if (!modal.open) modal.showModal();
  else
    animate(
      modal.querySelector("form"),
      [
        { opacity: 0.35, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      240,
    );
}
const input = (label, name, v = "", req = true) =>
  "<label>" +
  label +
  '<input name="' +
  name +
  '" value="' +
  esc(v) +
  '" maxlength="180" ' +
  (req ? "required" : "") +
  "></label>";
const submit = (label) => '<button class="primary">' + label + "</button>";
function edit(it = {}, kind = it.type || "Links") {
  let picture = it.img || "";
  show(
    "<h2>" +
      (it.id ? "Edit save" : "Add new") +
      "</h2><form>" +
      (!it.id
        ? '<div class="kinds">' +
          Object.keys(types)
            .slice(1)
            .map((k) =>
              btn(
                "kind" + k,
                types[k],
                k.slice(0, -1),
                k,
                k === kind ? "chosen" : "",
              ),
            )
            .join("") +
          "</div>"
        : "") +
      (kind === "Links"
        ? '<label>Website URL<input type="url" name="url" placeholder="https://example.com" required value="' +
          esc(it.url) +
          '"></label>'
        : "") +
      (picture
        ? '<img style="max-width:100%;max-height:120px;border-radius:12px" alt="Cover preview" src="' +
          esc(picture) +
          '">'
        : "") +
      input("Title", "title", it.title, kind !== "Links") +
      "<label>" +
      (kind === "Notes" ? "Note" : "Description (optional)") +
      '<textarea name="body" rows="4" ' +
      (kind === "Notes" ? "required" : "") +
      ">" +
      esc(it.body) +
      "</textarea></label>" +
      (kind !== "Notes"
        ? "<label>" +
          (kind === "Images" ? "Image" : "Cover (optional)") +
          '<input type="file" name="file" accept="image/jpeg,image/png,image/webp"></label>'
        : "") +
      '<label>Collection<select name="col">' +
      db.cols
        .map(
          (c, i) =>
            '<option value="' +
            i +
            '" ' +
            ((it.col ?? page) === i ? "selected" : "") +
            ">" +
            esc(c) +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      '<details class="extras" ' +
      (it.due || it.tags ? "open" : "") +
      "><summary>Tags & reading reminder</summary>" +
      input("Tags (auto if blank)", "tags", it.tags, false) +
      '<label>Show on dashboard from<input type="date" name="due" value="' +
      esc(it.due) +
      '"></label></details>' +
      submit("Save") +
      "</form>",
  );
  const form = $("form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    let title = d.title.trim(),
      url = d.url || "";
    try {
      if (url) {
        const u = new URL(url);
        if (!["http:", "https:"].includes(u.protocol))
          throw Error("Enter an HTTP or HTTPS link.");
        if (
          db.items.some(
            (i) =>
              i.url && i.id !== it.id && canonical(i.url) === canonical(url),
          )
        )
          throw Error(
            "This link is already saved. Search for it by domain, including in Archive.",
          );
        const slug = u.pathname.split("/").filter(Boolean).pop() || "";
        title ||=
          slug && !/^[0-9]+$/.test(slug)
            ? decodeURIComponent(slug)
                .replace(/[-_]+/g, " ")
                .replace(/\.html?$/, "") +
              " · " +
              u.hostname
            : u.hostname;
      }
      if (!title || (kind === "Notes" && !d.body.trim()))
        throw Error("Add a title and content.");
      if (d.file?.size) {
        const pic = await createImageBitmap(d.file),
          c = document.createElement("canvas"),
          scale = Math.min(1, 1300 / Math.max(pic.width, pic.height));
        c.width = pic.width * scale;
        c.height = pic.height * scale;
        c.getContext("2d").drawImage(pic, 0, 0, c.width, c.height);
        picture = c.toDataURL("image/webp", 0.82);
        pic.close();
      }
      if (kind === "Images" && !picture) throw Error("Choose an image.");
      if (!modal.open || !form.isConnected) return;
      const item = {
        ...it,
        id: it.id || crypto.randomUUID(),
        title,
        time: it.time || Date.now(),
        col: Number(d.col),
        url,
        type: kind,
        img: picture,
        tags: d.tags.trim() || tagsFor([title, url, d.body].join(" ")),
        due: d.due,
        body: d.body,
        sample: false,
      };
      if (!it.id) {
        page =
          typeof page === "number" && page === item.col ? page : "All saves";
        query.value = "";
        type = "All";
      }
      commit(
        { ...db, items: [item, ...db.items.filter((i) => i.id !== it.id)] },
        "Saved",
      );
    } catch (err) {
      $(".error").textContent = err.message;
    }
  };
}
function detail(i) {
  show(
    '<div class="detail">' +
      (i.img ? '<img alt="" src="' + esc(i.img) + '">' : "") +
      "<small>" +
      esc(db.cols[i.col]) +
      " · " +
      age(i.time) +
      "</small><h2>" +
      esc(i.title) +
      "</h2>" +
      (i.due ? "<p>Reminder · " + esc(i.due) + "</p>" : "") +
      "<small>" +
      esc(i.tags ?? tagsFor(i.title + " " + i.body)) +
      "</small><p>" +
      esc(i.body) +
      "</p>" +
      (i.url
        ? '<a href="' +
          esc(i.url) +
          '" rel="noopener noreferrer" target="_blank">' +
          esc(new URL(i.url).hostname) +
          icon("arrow-up-right") +
          "</a>"
        : "") +
      '<div class="row">' +
      btn("edit", "pencil", "Edit") +
      btn(
        "archive",
        i.archived ? "archive-restore" : "archive",
        i.archived ? "Restore" : "Archive",
      ) +
      btn("delete", "trash-2", "", "Delete", "danger") +
      "</div></div>",
  );
  modal.dataset.id = i.id;
}
function reset() {
  query.value = "";
  type = "All";
  render();
}
const config = import.meta.env.VITE_FIREBASE_CONFIG;
let cloud, email;
if (config)
  import("./cloud.js")
    .then((m) => {
      m.setup(JSON.parse(config));
      cloud = m;
    })
    .catch(() => toast("Cloud setup unavailable"));
async function sync(action) {
  try {
    if (action === "logout") {
      await cloud.logout();
      email = null;
      manage(true);
      return;
    }
    if (!email) email = await cloud.login();
    show("<h2>Sync library</h2><p>Checking your private copy…</p>");
    const previous = await cloud.read();
    if (!modal.open) return;
    show(
      "<h2>Sync library</h2><p>" +
        esc(email) +
        "</p><p>" +
        (previous
          ? "Cloud copy from " + esc(previous.updated.toDate().toLocaleString())
          : "No cloud copy yet.") +
        " Each transfer replaces the destination, including notes and images. Export a backup first. Signing out leaves local saves in this browser.</p>" +
        btn("export", "download", "Export library") +
        '<button id="uploadCopy">Replace cloud with this device</button>' +
        (previous
          ? '<button id="restoreCopy">Replace this device with cloud</button>'
          : "") +
        btn("logout", "", "Sign out"),
    );
    $("#uploadCopy").onclick = async (e) => {
      if (
        !confirm(
          "Upload this entire library and replace any existing cloud copy?",
        )
      )
        return;
      e.target.disabled = true;
      try {
        await cloud.upload(db, previous);
        modal.close();
        toast("Cloud copy updated");
      } catch (err) {
        $(".error").textContent = err.message;
        e.target.disabled = false;
      }
    };
    if (previous)
      $("#restoreCopy").onclick = () => {
        if (!confirm("Replace all local saves with the cloud copy?")) return;
        try {
          const next = parseLibrary(previous.payload);
          page = "Dashboard";
          query.value = "";
          type = "All";
          commit(next, "Library restored", true);
        } catch {
          $(".error").textContent = "Invalid cloud copy";
        }
      };
  } catch (e) {
    manage(true);
    $(".error").textContent = e.message;
  }
}
function manage(settings) {
  show(
    "<h2>" +
      (settings ? "Settings" : "New collection") +
      "</h2><form>" +
      input(
        settings ? "Display name" : "Collection name",
        "name",
        settings ? db.name : "",
      ) +
      submit(settings ? "Save changes" : "Create collection") +
      "</form>" +
      (settings
        ? "<p>Your saves live in this browser on this device. Clearing site data removes them. Export a copy for safekeeping.</p>" +
          (cloud
            ? btn(
                "sync",
                "arrow-right",
                email ? "Sync library" : "Sign in with Google",
              )
            : "") +
          (email ? btn("logout", "", "Sign out") : "") +
          btn("export", "download", "Export library") +
          '<label>Restore a Keeply backup<input type="file" id="backup" accept=".json"></label>' +
          (db.items.some((i) => i.sample)
            ? btn("samples", "trash-2", "Remove sample saves")
            : "")
        : ""),
  );
  if (settings)
    $("#backup").onchange = async (e) => {
      try {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 6000000) throw Error("Backup too large");
        const next = parseLibrary(await file.text());
        if (
          confirm("Replace local library with " + next.items.length + " saves?")
        ) {
          page = "Dashboard";
          query.value = "";
          type = "All";
          commit(next, "Restored", true);
        }
      } catch (err) {
        $(".error").textContent = err.message;
      }
    };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const name = new FormData(e.target).get("name").trim();
    if (
      !name ||
      (!settings && db.cols.some((c) => c.toLowerCase() === name.toLowerCase()))
    )
      return ($(".error").textContent = "Enter a unique name.");
    if (settings) commit({ ...db, name }, "Updated");
    else {
      page = db.cols.length;
      query.value = "";
      type = "All";
      commit({ ...db, cols: [...db.cols, name] }, "Collection created");
    }
  };
}
const menu = () => document.body.classList.remove("menu");
$("#shade").onclick = menu;
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const a = b.dataset.act,
    k = b.dataset.page;
  if (a === "sync" || a === "logout") return sync(a);
  if (b.dataset.reminder)
    return detail(db.items.find((i) => i.id === b.dataset.reminder));
  if (a === "share")
    return show(
      "<h2>Share " +
        esc(db.cols[page]) +
        "</h2><p>Download a read-only page with all " +
        subset(page).length +
        " active saves in this collection, including notes, links and uploaded images. Anyone you send it to can keep a copy.</p>" +
        btn("downloadCollection", "download", "Download HTML"),
    );
  if (a === "downloadCollection") {
    shareFile(db.cols[page], subset(page), esc);
    modal.close();
    return;
  }
  if (a === "launch") {
    depart(() => {
      history.pushState(null, "", "#dashboard");
      route();
    });
    return;
  }
  if (a === "viewAll" || b.dataset.stat === "All saves") {
    openLibrary();
    return;
  }
  if (b.dataset.stat) {
    openLibrary(b.dataset.stat);
    return;
  }
  if (b.dataset.shelf != null) {
    openLibrary("All", Number(b.dataset.shelf));
    return;
  }
  if (k != null) {
    const destination = isNaN(+k) ? k : +k;
    const changed = destination !== page || type !== "All";
    page = destination;
    menu();
    reset();
    if (destination === "Dashboard") {
      window.scrollTo(0, 0);
      return;
    }
    if (changed) {
      if ($(".toolbar").getBoundingClientRect().top < 0)
        $(".toolbar").scrollIntoView({ block: "start" });
    }
    return;
  }
  if (!a) return;
  if (a === "theme") return theme(e);
  if (a === "menu") return document.body.classList.add("menu");
  menu();
  const i = db.items.find(
    (x) => x.id === (b.closest("article")?.dataset.id || modal.dataset.id),
  );
  if (a.startsWith("filter")) {
    if (type === a.slice(6)) return;
    type = a.slice(6);
    render();
  }
  if (a.startsWith("kind")) {
    const d = Object.fromEntries(new FormData($("form")));
    edit(
      { title: d.title, body: d.body, tags: d.tags, due: d.due, col: +d.col },
      a.slice(4),
    );
  }
  if ((a === "list" || a === "grid") && db.view !== a) {
    commit({ ...db, view: a });
  }
  if (a === "open") {
    const r = b.closest("article").getBoundingClientRect();
    detail(i);
    const m = modal.getBoundingClientRect();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const dx = r.x + r.width / 2 - m.x - m.width / 2,
        dy = r.y + r.height / 2 - m.y - m.height / 2;
      modal.animate(
        [
          {
            opacity: 0,
            transform: "translate(" + dx + "px," + dy + "px) scale(.58)",
          },
          { opacity: 1, transform: "none" },
        ],
        { duration: 360, easing: "cubic-bezier(.18,.8,.26,1)" },
      );
    }
  }
  if (a === "edit") edit(i);
  if (a === "close") dismiss();
  if (a === "new") edit();
  if (a === "collection" || a === "settings") manage(a === "settings");
  if (a === "fav") {
    $("#toast").className = "";
    const old = b.closest("article");
    old.classList.add("pop");
    const next = {
      ...db,
      items: db.items.map((j) =>
        j === i ? { ...i, fav: !i.fav, sample: false } : j,
      ),
    };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      return toast("Storage full");
    }
    db = next;
    if (page === "Favorites") render();
    else {
      b.classList.toggle("on");
      b.title = b.ariaLabel = i.fav ? "Favorite" : "Unfavorite";
      $('[data-page="Favorites"] small').textContent =
        subset("Favorites").length;
      setTimeout(() => old.classList.remove("pop"), 480);
    }
  }
  if (a === "archive")
    commit(
      {
        ...db,
        items: db.items.map((j) =>
          j === i ? { ...j, archived: !i.archived, sample: false } : j,
        ),
      },
      i.archived ? "Restored" : "Archived",
      true,
    );
  if (a === "delete")
    commit({ ...db, items: db.items.filter((j) => j !== i) }, "Deleted", true);
  if (a === "reset") {
    if (!query.value && type === "All") page = "All saves";
    reset();
  }
  if (a === "samples")
    commit(
      { ...db, items: db.items.filter((j) => !j.sample) },
      "Samples removed",
      true,
    );
  if (a === "export") {
    const l = document.createElement("a");
    l.href = URL.createObjectURL(
      new Blob([JSON.stringify(db)], { type: "application/json" }),
    );
    l.download = "keeply.json";
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 3000);
  }
});
let searchTimer;
query.oninput = () => {
  if (query.value && page !== "Archive") {
    page = "All saves";
    type = "All";
  }
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 100);
};
$(".sort select").onchange = (e) => {
  sort = e.target.value;
  $(".sort span").textContent = sort;
  render();
};
document.onkeydown = (e) => {
  if (document.body.classList.contains("landing") || modal.open || $(".trip"))
    return;
  if (e.key === "Escape") menu();
  if (e.key === "/" && e.target !== query) {
    e.preventDefault();
    query.focus();
  }
};
function dismiss() {
  const leave = animate(
    modal,
    [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(10px) scale(.96)" },
    ],
    145,
  );
  if (!leave) return modal.close();
  leave.finished.then(() => modal.close());
}
modal.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
modal.onclick = (e) => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dismiss();
};
render();
route();
