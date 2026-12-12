const $ = (id) => document.getElementById(id),
  paths = {
    download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    upload: "M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",
    search: "M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    undo: "M9 5 3 11l6 6M3 11h12q6 0 6 8",
    redo: "M15 5l6 6-6 6m6-6H9q-6 0-6 8",
    plus: "M12 5v14M5 12h14",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
    edit: "M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4",
    more: "M5 12h.1m6.9 0h.1m6.9 0h.1",
    hand: "M8 12V4a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v5a6 6 0 0 1-6 6h-2q-3 0-5-3l-4-6q0-3 3-2l2 3",
    check: "M4 12l5 5L20 6",
  };
function icon(k) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (k == "more" ? 3.5 : 1.9) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-i]")
  .forEach((b) => b.insertAdjacentHTML("afterbegin", icon(b.dataset.i)));
const pictures = cards,
  byId = new Map(db.map((d) => [d[0], d]));
let state = structuredClone(initial),
  custom = [],
  past = [],
  future = [],
  target = -1,
  found = [],
  limit,
  timer;
try {
  state = JSON.parse(localStorage.tosBoard || "null") || state;
  custom = JSON.parse(localStorage.tosImages || "[]");
  custom.forEach((d) => byId.set(d[0], d));
} catch {}
const esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  dateText = () => state.date.split("-").reverse().join("/"),
  src = (id) =>
    pictures[id] ? "data:image/webp;base64," + pictures[id] : byId.get(id)?.[5];
function toast(t) {
  $("toast").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").textContent = ""), 2600);
}
function change(fn) {
  past.push(structuredClone(state));
  if (past.length > 80) past.shift();
  future = [];
  fn();
  render();
}
function historyMove(from, to) {
  if (from.length) {
    to.push(state);
    state = from.pop();
    render();
  }
}
$("undo").onclick = () => historyMove(past, future);
$("redo").onclick = () => historyMove(future, past);
function tile(id) {
  let d = byId.get(id);
  return (
    '<button class=tile data-id="' +
    id +
    '" title="' +
    esc(
      [d[1], id, attributes[d[3]], races[d[2]], d[6]]
        .filter(Boolean)
        .join(" · "),
    ) +
    '"><img draggable=false alt="' +
    esc(d[1] || d[2]) +
    '" src="' +
    src(id) +
    '"></button>'
  );
}

function render() {
  target = -1;
  try {
    localStorage.tosBoard = JSON.stringify(state);
    $("saved").innerHTML = icon("check") + "Autosaved";
  } catch {
    $("saved").textContent = "Local storage unavailable";
  }
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
  $("count").textContent = state.rows.flatMap((r) => r.ids).length + " ranked";
  $("board").innerHTML =
    '<div role=button tabindex=0 class="caption flex" onclick="editTitle()"><i class=bracket></i>' +
    esc(state.name) +
    '<i class="bracket right"></i>' +
    icon("edit") +
    "</div>" +
    state.rows
      .map(
        (r, i) =>
          `<div class=row data-row="${i}" style="--c:${r.color}"><button class=rank style="font-size:${r.name.length > 2 ? "15px" : ""}" onclick="editRow(${i})">${esc(r.name)}</button><div class=zone>${r.ids.map(tile).join("")}<button title="Add a card" class=plus onclick="choose(${i})">${icon("plus")}</button></div><button class="plain more" title="Edit tier" onclick="editRow(${i})">${icon("more")}</button></div>`,
      )
      .join("") +
    '<div class="caption date flex" onclick="editTitle()">' +
    (dateText() || "Add date") +
    icon("edit") +
    "</div>";
  filter(false);
}
function choose(i) {
  document
    .querySelectorAll(".plus")
    .forEach((b, j) => b.classList.toggle("selected", i === j && target !== i));
  target = target === i ? -1 : i;
  if (target >= 0) {
    toast("Pick a card for tier " + state.rows[i].name);
    $("query").focus();
  }
}
// Gallery metadata. Uploaded images have no gallery classifications.
const attributes = { 1: "Water", 2: "Fire", 3: "Earth", 4: "Light", 5: "Dark" };
const races = {
  1: "Human",
  2: "Beast",
  3: "Elf",
  4: "Dragon",
  5: "God",
  6: "Evolution Material",
  7: "Level Up Material",
  8: "Demon",
  10: "Machina",
};
const versions = [...new Set(db.map((d) => d[6]))].sort((a, b) =>
  b.localeCompare(a, "en", { numeric: true }),
);
const raceOrder = [1, 2, 3, 4, 5, 8, 10, 6, 7];
const selected = {
  attribute: new Set(),
  race: new Set(),
  rarity: new Set(),
  collab: new Set(),
};
const chipGroups = {};
for (const [key, options] of [
  ["attribute", attributes],
  ["race", races],
  [
    "rarity",
    Object.fromEntries(
      Array.from({ length: 8 }, (_, i) => [i + 1, i + 1 + "★"]),
    ),
  ],
  ["collab", { 1: "Non-Collab", 2: "Collab" }],
]) {
  const values = selected[key];
  chipGroups[key] = (
    key === "race"
      ? [0, ...raceOrder].map((id) => [
          id,
          { 0: "All", 6: "Evo Mat", 7: "Lv Mat" }[id] || races[id],
        ])
      : Object.entries({ 0: "All", ...options })
  ).map(([value, label]) => {
    const id = Number(value);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    if (key === "race" && id) button.title = races[id];
    button.onclick = () => {
      if (!id) values.clear();
      else if (values.has(id)) values.delete(id);
      else values.add(id);
      syncChips();
      filter();
    };
    $(key).append(button);
    return { button, id };
  });
}
function syncChips() {
  for (const [key, buttons] of Object.entries(chipGroups)) {
    const values = selected[key];
    for (const { button, id } of buttons)
      button.setAttribute(
        "aria-pressed",
        String(id ? values.has(id) : !values.size),
      );
  }
}
syncChips();
const years = new Map(db.map((d) => [d[6], d[9]]));
for (const year of [...new Set(years.values())].sort((a, b) =>
  a === "Unlisted" ? 1 : b === "Unlisted" ? -1 : Number(b) - Number(a),
))
  $("year").add(new Option(year, year));
function updateVersions() {
  const year = $("year").value;
  $("version").options.length = 1;
  $("version").value = "";
  for (const v of versions)
    if (!year || years.get(v) === year) $("version").add(new Option(v, v));
}
updateVersions();
$("year").onchange = () => {
  updateVersions();
  filter();
};
$("version").onchange = () => filter();
$("toggleFilters").onclick = () => {
  const hidden = ($("filters").hidden = !$("filters").hidden);
  $("toggleFilters").setAttribute("aria-expanded", String(!hidden));
  $("toggleFilters").textContent = hidden ? "Filters ▾" : "Filters ▴";
};
let descending = true;
function sortDirection(desc) {
  descending = desc;
  $("direction").textContent = desc ? "↓" : "↑";
  $("direction").title = desc
    ? "Descending · switch to ascending"
    : "Ascending · switch to descending";
}
sortDirection(true);
$("direction").onclick = () => {
  sortDirection(!descending);
  filter();
};
function resetFilters(order = 0) {
  Object.values(selected).forEach((group) => group.clear());
  syncChips();
  $("query").value = $("year").value = "";
  updateVersions();
  $("sort").selectedIndex = order;
  sortDirection(true);
  filter();
}
$("resetFilters").onclick = () => resetFilters();
function filter(reset = true) {
  const version = $("version").value,
    year = $("year").value;
  let q = $("query").value.trim().toLowerCase(),
    used = new Set(state.rows.flatMap((r) => r.ids)),
    order = $("sort").selectedIndex;
  found = [...custom, ...(order === 5 ? [] : db)].filter(
    (d) =>
      !used.has(d[0]) &&
      (!selected.attribute.size || selected.attribute.has(d[3])) &&
      (!selected.race.size || selected.race.has(d[2])) &&
      (!selected.rarity.size || selected.rarity.has(d[7])) &&
      (!selected.collab.size ||
        (d[8] !== undefined && selected.collab.has(d[8] ? 2 : 1))) &&
      (!year || d[9] === year) &&
      (!version || d[6] === version) &&
      (!q || [d[0], d[1], d[4]].join(" ").toLowerCase().includes(q)),
  );
  found.sort((a, b) => {
    if (order >= 1 && order <= 3 && Boolean(a[5]) !== Boolean(b[5]))
      return a[5] ? 1 : -1;
    const diff =
      order === 1
        ? a[3] - b[3]
        : order === 2
          ? raceOrder.indexOf(a[2]) - raceOrder.indexOf(b[2])
          : order === 3
            ? a[7] - b[7]
            : order === 4
              ? a[1].localeCompare(b[1], "en")
              : a[0] - b[0];
    return (descending ? -1 : 1) * diff || b[0] - a[0];
  });
  $("results").textContent =
    found.length.toLocaleString("en-US") +
    (found.length === 1 ? " card" : " cards");
  let pos = reset ? 0 : $("grid").scrollTop;
  $("grid").innerHTML = "";
  limit = 0;
  more(Math.max(75, Math.ceil(pos / 40) * 6 + 75));
  $("grid").scrollTop = pos;
}
function more(n) {
  $("grid").insertAdjacentHTML(
    "beforeend",
    found.length
      ? found
          .slice(limit, limit + n)
          .map((d) => tile(d[0]))
          .join("")
      : "<small>No matching unranked cards</small>",
  );
  limit += n;
}
$("grid").onscroll = function () {
  if (
    this.scrollHeight - this.scrollTop - this.clientHeight < 200 &&
    limit < found.length
  )
    more(75);
};
$("query").oninput = () => filter();
$("sort").onchange = () => {
  sortDirection([0, 3, 5].includes($("sort").selectedIndex));
  filter();
};
const modal = $("modal");
function popup(title, body, ok, fn) {
  modal.innerHTML =
    "<h3>" +
    esc(title) +
    "</h3>" +
    body +
    '<div class=flex style="margin-top:20px"><div class=grow></div><button onclick="modal.close()">Close</button>' +
    (ok ? "<button class=primary id=ok>" + ok + "</button>" : "") +
    "</div>";
  if (ok)
    $("ok").onclick = () => {
      if (fn() !== false) modal.close();
    };
  modal.showModal();
}
modal.onclick = (e) => {
  if (e.target === modal && e.target.getBoundingClientRect().top > e.clientY)
    modal.close();
};
function editTitle() {
  popup(
    "Board settings",
    '<label>Title<input maxlength=80 id=nameField value="' +
      esc(state.name) +
      '"></label><label>Date (leave blank to hide)<input id=dateField type=date value="' +
      state.date +
      '"></label>',
    "Save",
    () =>
      change(() => {
        state.name = $("nameField").value.trim() || "TIER LIST";
        state.date = $("dateField").value;
      }),
  );
}
function editRow(i) {
  let rows = state.rows,
    r = rows[i] || { name: "E", color: "#9dacf9", ids: [] };
  popup(
    rows[i] ? "Edit tier" : "Add tier",
    '<label>Tier name<input id=level maxlength=8 value="' +
      esc(r.name) +
      '"></label><label>Tier color<input type=color id=color value="' +
      r.color +
      '"></label>' +
      (rows[i]
        ? "<div class=flex><button id=up>Up</button><button id=down>Down</button><button class=danger id=del>Delete</button></div>"
        : ""),
    "Save",
    () =>
      change(() => {
        r.name = $("level").value.trim() || r.name;
        r.color = $("color").value;
        rows[i] = r;
      }),
  );
  if (!rows[i]) return;
  $("up").disabled = i === 0;
  $("down").disabled = i === rows.length - 1;
  $("del").disabled = rows.length === 1;
  for (let [id, step] of [
    ["up", -1],
    ["down", 1],
    ["del", 0],
  ])
    $(id).onclick = () => {
      change(() => {
        rows.splice(i, 1);
        if (step) rows.splice(i + step, 0, r);
      });
      modal.close();
    };
}
$("addRow").onclick = () => editRow(state.rows.length);
$("clearBtn").onclick = () =>
  popup(
    "Clear the board?",
    "<p>All cards will return to the library. Tier names and colors will stay the same.</p>",
    "Clear board",
    () => change(() => state.rows.forEach((r) => (r.ids = []))),
  );
$("help").onclick = () =>
  popup(
    "How to use Tier Studio",
    '<p>Drag cards into tiers or tap a card to choose its tier. Drop a card on another to insert it before that card. Drag it back to the library to remove it.</p><p>Tap a tier label to change its name, color or position. Tap the title or date to edit it.</p><p>Select multiple attributes, races and rarities. Choose Non-Collab or Collab and narrow versions by release year. Use the arrow to reverse the sort order. Tap a selected button again to remove it, or tap All to clear that group. Unlisted means the gallery has no version for that card. Ranked cards are hidden from the library. Reset filters clears the search and all filters.</p><p>Your board and uploads are saved in this browser.</p><p class=muted>Data and images from <a href="https://gallery.tosgame.com/#/" target=_blank rel=noopener>TOS Gallery</a> · ' +
      db.length +
      " cards</p><button id=demo>Load DATE A LIVE example</button>",
  );
modal.addEventListener("click", (e) => {
  if (e.target.id === "demo") {
    change(() => (state = structuredClone(initial)));
    modal.close();
  }
});

function move(id, i, before) {
  if (before === id) return;
  change(() => {
    for (let r of state.rows) r.ids = r.ids.filter((v) => v !== id);
    if (i >= 0) {
      let ids = state.rows[i].ids,
        j = ids.indexOf(before);
      ids.splice(j < 0 ? ids.length : j, 0, id);
    }
  });
}
function pick(id) {
  if (target >= 0) {
    move(id, target);
    $("board").scrollIntoView({ block: "nearest" });
    return;
  }
  let d = byId.get(id),
    at = state.rows.findIndex((r) => r.ids.includes(id));
  popup(
    "Choose a tier",
    `<div class="cardInfo"><img src="${src(id)}" alt=""><div><small>${d[5] ? "My uploads" : "#" + id}</small><h3>${esc(d[1])}</h3></div></div>
<dl class="cardStats"><dt>Attribute / Race</dt><dd>${attributes[d[3]] || "—"} / ${races[d[2]] || "—"}</dd>
<dt>Rarity</dt><dd class="stars">${d[7] ? d[7] + " ★" : "—"}</dd>
<dt>Version</dt><dd>${esc(d[6] || "—")}${d[9] && d[9] !== "Unlisted" ? " · " + d[9] : ""}</dd></dl><div class="flex wrap">` +
      state.rows
        .map(
          (r, i) =>
            `<button style="background:${r.color};color:black;font-weight:bold" onclick="move(${id},${i});modal.close()">${esc(r.name)}</button>`,
        )
        .join("") +
      "</div>" +
      (at >= 0
        ? '<p><button class=danger onclick="move(' +
          id +
          ',-1);modal.close()">Remove from board</button></p>'
        : ""),
  );
}

let drag;
document.addEventListener("pointerdown", (e) => {
  let b = e.target.closest(".tile");
  if (!b || modal.open || e.button !== 0 || !e.isPrimary) return;
  drag = { b, x: e.clientX, y: e.clientY, id: +b.dataset.id };
  b.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!drag) return;
  let d = drag,
    x = e.clientX,
    y = e.clientY;
  if (!d.g && Math.hypot(x - d.x, y - d.y) < 6) return;
  if (!d.g) {
    d.g = d.b.cloneNode(true);
    d.g.classList.add("ghost");
    document.body.append(d.g);
  }
  Object.assign(d.g.style, { left: x + "px", top: y + "px" });
  d.over?.classList.remove("over");
  d.over = document.elementFromPoint(x, y)?.closest(".row,aside");
  d.over?.classList.add("over");
  if (y < 40 || y > innerHeight - 40) scrollBy(0, y < 40 ? -18 : 18);
});
function stop() {
  drag?.g?.remove();
  drag?.over?.classList.remove("over");
  drag = null;
}
document.addEventListener("pointercancel", stop);
document.addEventListener("pointerup", (e) => {
  if (!drag) return;
  let { id, g, over, b } = drag;
  stop();
  if (!g) pick(id);
  else if (over?.matches(".row"))
    move(
      id,
      +over.dataset.row,
      +document.elementFromPoint(e.clientX, e.clientY)?.closest(".tile")
        ?.dataset.id,
    );
  else if (over && b.closest(".row")) move(id, -1);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") stop();
  if (modal.open || e.target.matches("input")) return;
  if (e.key === "Enter" && e.target.matches(".caption")) editTitle();
  if (e.target.matches(".tile") && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    pick(+e.target.dataset.id);
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    $(e.shiftKey ? "redo" : "undo").click();
  }
});
$("upload").onclick = () => $("files").click();
$("files").onchange = async function () {
  for (let f of this.files) {
    try {
      let im = await createImageBitmap(f),
        c = document.createElement("canvas"),
        s = Math.min(im.width, im.height);
      c.width = c.height = 160;
      c.getContext("2d").drawImage(
        im,
        (im.width - s) / 2,
        (im.height - s) / 2,
        s,
        s,
        0,
        0,
        160,
        160,
      );
      im.close();
      let id = Date.now();
      while (byId.has(id)) id++;
      let d = [id, f.name, "", 0, "", c.toDataURL("image/webp", 0.9)];
      localStorage.tosImages = JSON.stringify([...custom, d]);
      custom.push(d);
      byId.set(id, d);
    } catch {
      alert("Unable to upload. Check the file and available browser storage.");
      break;
    }
  }
  this.value = "";
  resetFilters(5);
};

$("exportBtn").onclick = async function () {
  this.disabled = true;
  try {
    await document.fonts.ready;
    let { name, rows } = structuredClone(state),
      date = dateText(),
      c = document.createElement("canvas"),
      unit = 160,
      w = (c.width = unit * 12),
      h = (c.height =
        unit *
        ((date ? 2 : 1) +
          rows.reduce(
            (n, r) => n + Math.max(1, Math.ceil(r.ids.length / 11)),
            0,
          ))),
      ctx = c.getContext("2d");
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    function label(t, x, y, color, size, width) {
      ctx.fillStyle = color;
      ctx.font = size + "px Anton,K,sans-serif";
      ctx.fillText(t, x, y, width);
    }
    await document.fonts.load("90px Anton");
    label(name, w / 2, 80, "white", 90, w - 180);
    let half = Math.min(ctx.measureText(name).width, w - 180) / 2;
    for (let sign of [-1, 1]) {
      ctx.save();
      ctx.translate(w / 2 + sign * (half + 48), 80);
      ctx.scale(-sign, 1);
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(36, -50);
      ctx.quadraticCurveTo(-13, 0, 36, 50);
      ctx.lineTo(0, 50);
      ctx.fill();
      ctx.restore();
    }
    if (date) label(date, w / 2, h - 80, "white", 82, w - 75);
    let y = unit;
    for (let r of rows) {
      let height = unit * Math.max(1, Math.ceil(r.ids.length / 11));
      ctx.fillStyle = r.color;
      ctx.fillRect(0, y, w, height);
      label(r.name, 80, y + height / 2, "black", 105, 142);
      await Promise.all(
        r.ids.map(async (id, j) => {
          let img = new Image();
          img.src = src(id);
          await img.decode();
          ctx.drawImage(
            img,
            (1 + (j % 11)) * unit,
            y + Math.floor(j / 11) * unit,
            unit,
            unit,
          );
        }),
      );
      y += height;
    }
    let blob = await new Promise((resolve) => c.toBlob(resolve)),
      link = document.createElement("a");
    link.download = name + ".png";
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    alert("Export failed. Try again with fewer cards.");
  } finally {
    this.disabled = false;
  }
};
render();
