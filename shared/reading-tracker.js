/* Reading tracker: behaviour only, shared by every author's page.
 *
 * Each page supplies its own index.html (the element ids used below), theme.css
 * and data.js (documented there), then calls startReadingTracker with:
 *   storageKey       where progress is saved. Never change it once published.
 *   progressHeading  first line of the copied progress
 *   downloadName     file name used when the clipboard isn't available
 *   categories       the colour-coded groups, as [{ id, name, color }]
 *   categoryField    the book field holding a category id, e.g. "genre"
 *   books, paths     the content
 *   startingRead     optional; book ids already read on a first visit
 *
 * Whatever a page calls its categories, their markup uses the "genre" ids and classes.
 */
"use strict";

function startReadingTracker({ storageKey, progressHeading, downloadName, categories: categoryList,
  categoryField, books: bookList, paths: pathList, startingRead = [] }) {
  const LINK_TYPES = ["direct", "shared", "theme"];
  const $ = id => document.getElementById(id);

  /** Build an element. Strings become text nodes, so data never needs escaping. */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "color") node.style.setProperty("--c", value);
      else if (key === "class") node.className = value;
      else if (key.startsWith("on")) node[key] = value;
      else node.setAttribute(key, value);
    }
    node.append(...children);
    return node;
  }

  /* ── Read the data, skipping anything mistyped ─────────────── */
  const problem = message => console.warn(`data.js: ${message}`);
  const categories = new Map(categoryList.map(c => [c.id, c]));
  const books = new Map();
  for (const book of bookList) {
    const category = categories.get(book[categoryField]);
    if (books.has(book.id)) problem(`two books share the id "${book.id}"; using the first`);
    else if (!category) problem(`"${book.id}" has an unknown ${categoryField} "${book[categoryField]}"`);
    else books.set(book.id, { ...book, category, color: category.color, related: new Map() });
  }
  // Links are written once in the data and shown on both books.
  for (const book of books.values()) {
    for (const [id, why] of Object.entries(book.links || {})) {
      const other = books.get(id);
      if (!other) { problem(`"${book.id}" links to unknown book "${id}"`); continue; }
      book.related.set(id, why);
      if (!other.related.has(book.id)) other.related.set(book.id, why);
    }
  }
  const paths = pathList.map(path => ({
    ...path,
    steps: path.steps.filter(step => {
      if (!books.has(step.book)) problem(`path "${path.id}" includes unknown book "${step.book}"`);
      else if (step.link && !LINK_TYPES.includes(step.link)) problem(`path "${path.id}" has unknown link "${step.link}"`);
      return books.has(step.book);
    }),
  }));
  const shelved = new Set(paths.flatMap(p => p.steps.map(s => s.book)));
  const loose = [...books.keys()].filter(id => !shelved.has(id));
  if (loose.length) {
    paths.push({ id: "unshelved", name: "Also on the shelf", description: "Not part of a reading path yet.", steps: loose.map(book => ({ book })) });
  }

  /* ── State ─────────────────────────────────────────────────── */
  const firstVisit = () => new Set(startingRead.filter(id => books.has(id)));
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved?.read)) return new Set(saved.read.filter(id => books.has(id)));
    } catch { /* unavailable or unreadable: start fresh */ }
    return firstVisit();
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ read: [...read] }));
      return true;
    } catch {
      $("status").textContent = "This browser is blocking storage, so progress will be lost when you leave.";
      return false;
    }
  }
  let read = load();
  const filter = { path: "all", category: "all", term: "", suggested: false };
  const isSuggested = book => Boolean(book.suggested) && !read.has(book.id);
  let selected = [...books.values()].find(isSuggested) || books.values().next().value;
  let opener = null; // the cover to return focus to when the mobile page closes

  const matches = book =>
    (filter.category === "all" || book.category.id === filter.category) &&
    (!filter.term || book.title.toLowerCase().replace(/’/g, "'").includes(filter.term)) &&
    (!filter.suggested || isSuggested(book));
  const countRead = list => list.filter(id => read.has(id)).length;

  /* ── Build once ────────────────────────────────────────────── */
  const byYear = [...books.values()].sort((a, b) => a.year - b.year);
  byYear.forEach((book, i) => {
    const spine = el("i", { color: book.color, "data-spine": book.id });
    spine.style.setProperty("--h", `${62 + (i * i * 7 + i * 13) % 38}%`);
    $("spines").append(spine);
  });
  $("spine-years").append(el("span", {}, String(byYear[0].year)), el("span", {}, String(byYear.at(-1).year)));
  $("total-count").textContent = books.size;
  $("spines").setAttribute("aria-valuemax", books.size);

  const categoryButtons = categoryList.map(category => {
    const ids = [...books.values()].filter(b => b.category === category).map(b => b.id);
    const count = el("small");
    const button = el("button", { class: "genre", type: "button", color: category.color,
      onclick: () => { filter.category = filter.category === category.id ? "all" : category.id; filter.suggested = false; update(true); } },
      el("i"), category.name, count);
    $("genres").append(button);
    return { category, ids, count, button };
  });

  const pathButtons = [{ id: "all", name: "All paths", steps: [] }, ...paths].map(path => {
    const count = el("small");
    const button = el("button", { type: "button",
      onclick: () => { filter.path = path.id; update(true); } }, el("span", {}, path.name), count);
    $("contents").append(button);
    return { path, count, button };
  });

  const covers = [];
  const shelves = paths.map(path => {
    const count = el("span");
    const track = el("ol", { class: "track" });
    path.steps.forEach((step, i) => {
      const book = books.get(step.book);
      const cover = el("button", { class: "book", type: "button", color: book.color, onclick: () => select(book, cover) },
        el("b", {}, book.title),
        el("span", { class: "year" }, String(book.year)),
        el("span", { class: "kind" }, book.category.name));
      covers.push({ book, path, cover });
      const item = el("li");
      if (i && step.link) {
        const type = LINK_TYPES.includes(step.link) ? step.link : "theme";
        item.append(el("span", { class: "edge" }, step.label || "", el("i", { class: `wire ${type}` })));
      }
      item.append(cover);
      track.append(item);
    });
    const section = el("section", { class: "shelf" },
      el("div", { class: "shelf-head" }, el("h2", {}, path.name), count),
      el("p", {}, path.description), track);
    $("shelves").append(section);
    return { path, section, track, count };
  });

  /* ── Update in place, so focus and scroll position survive ─── */
  function update(rescroll = false) {
    $("read-count").textContent = read.size;
    $("spines").setAttribute("aria-valuenow", read.size);
    $("spines").setAttribute("aria-valuetext", `${read.size} of ${books.size} books read`);
    for (const spine of $("spines").children) spine.classList.toggle("read", read.has(spine.dataset.spine));

    for (const { category, ids, count, button } of categoryButtons) {
      count.textContent = `${countRead(ids)}/${ids.length}`;
      button.setAttribute("aria-pressed", filter.category === category.id);
    }
    for (const { path, count, button } of pathButtons) {
      if (path.id !== "all") count.textContent = `${countRead(path.steps.map(s => s.book))}/${path.steps.length}`;
      button.setAttribute("aria-pressed", filter.path === path.id);
    }
    $("suggested").setAttribute("aria-pressed", filter.suggested);

    for (const { book, cover } of covers) {
      const isRead = read.has(book.id);
      cover.classList.toggle("read", isRead);
      cover.classList.toggle("dim", !matches(book));
      cover.setAttribute("aria-pressed", book === selected);
      cover.setAttribute("aria-label", `${book.title}, ${book.year}, ${book.category.name}${isRead ? ", read" : ""}`);
    }

    let visible = 0;
    for (const { path, section, track, count } of shelves) {
      const ids = path.steps.map(s => s.book);
      const show = (filter.path === "all" || filter.path === path.id) && ids.some(id => matches(books.get(id)));
      section.hidden = !show;
      section.classList.toggle("solo", filter.path === path.id);
      count.textContent = `${countRead(ids)} of ${ids.length} read`;
      if (!show) continue;
      visible++;
      if (rescroll) {
        const first = track.querySelector(".book:not(.dim)");
        track.scrollLeft = first === track.querySelector(".book") ? 0 : first.offsetLeft - 80;
      }
    }
    $("empty").hidden = visible > 0;
    drawPage();
  }

  function drawPage() {
    const book = selected;
    const isRead = read.has(book.id);
    const page = $("page");
    const refocus = page.contains(document.activeElement) && document.activeElement.classList.contains("mark");
    const mark = el("button", { class: "mark", type: "button", "aria-pressed": isRead, onclick: toggleRead },
      isRead ? "✓ Read" : "Mark as read");
    page.replaceChildren(
      el("button", { class: "close", type: "button", onclick: closePage }, "Close"),
      el("div", { class: "kind", color: book.color }, el("i"), `${book.category.name}, ${book.year}`),
      el("h2", {}, book.title),
      el("p", { class: "blurb" }, book.blurb),
      ...(isSuggested(book) ? [el("p", { class: "tip" }, "Suggested as a next read")] : []),
      mark,
      ...(book.related.size ? [
        el("h3", {}, "Connected books"),
        el("ul", {}, ...[...book.related].map(([id, why]) => {
          const other = books.get(id);
          return el("li", {}, el("button", { type: "button", color: other.color, onclick: () => jumpTo(other) },
            el("i"), el("span", {}, el("b", {}, other.title), el("small", {}, why))));
        })),
      ] : []),
    );
    if (refocus) mark.focus();
  }

  /* ── Actions ───────────────────────────────────────────────── */
  const isSheet = () => matchMedia("(max-width: 820px)").matches;

  function select(book, cover) {
    selected = book;
    opener = cover;
    update();
    $("page").scrollTop = 0;
    $("page").classList.add("open");
    if (isSheet()) $("page").focus({ preventScroll: true });
  }
  function closePage() {
    $("page").classList.remove("open");
    if (isSheet()) opener?.focus({ preventScroll: true });
  }
  function toggleRead() {
    const adding = !read.has(selected.id);
    if (adding) read.add(selected.id); else read.delete(selected.id);
    for (const { book, cover } of covers) cover.classList.toggle("just-read", adding && book === selected);
    if (save()) $("status").textContent = "";
    update();
  }
  function clearFilters() {
    Object.assign(filter, { path: "all", category: "all", term: "", suggested: false });
    $("search").value = "";
  }
  /** Follow a connection: make sure its cover is on show, then bring it into view. */
  function jumpTo(book) {
    const onShow = () => covers.filter(c => c.book === book && (filter.path === "all" || filter.path === c.path.id));
    if (!matches(book) || !onShow().length) clearFilters();
    // In several paths? Stay on the current one if possible, then prefer the book's own category.
    const here = covers.find(c => c.cover === opener)?.path;
    const { cover } = onShow().find(c => c.path === here)
      || onShow().find(c => c.path[categoryField] === book.category.id) || onShow()[0];
    select(book, cover);
    if (!isSheet()) cover.focus({ preventScroll: true });
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    cover.scrollIntoView({ block: "center", inline: "center", behavior: smooth ? "smooth" : "auto" });
  }

  $("search").oninput = event => {
    filter.term = event.target.value.trim().toLowerCase().replace(/’/g, "'");
    filter.suggested = false;
    if (filter.term) filter.path = "all";
    update(true);
  };
  $("suggested").onclick = () => {
    const on = !filter.suggested;
    clearFilters();
    filter.suggested = on;
    update(true);
  };
  $("clear").onclick = () => { clearFilters(); update(true); };
  $("reset").onclick = () => {
    const start = firstVisit();
    const question = start.size
      ? `Reset your progress? Only the ${start.size} books this tracker starts with will stay marked as read.`
      : "Reset your progress? Every book will go back to unread.";
    if (!confirm(question)) return;
    read = start;
    clearFilters();
    if (save()) $("status").textContent = "Progress reset.";
    update(true);
  };
  $("copy").onclick = async () => {
    const list = wanted => [...books.values()].filter(b => read.has(b.id) === wanted).map(b => `${wanted ? "✓" : "○"} ${b.title}`).join("\n");
    const text = `${progressHeading}\nRead (${read.size}):\n${list(true)}\n\nStill to read:\n${list(false)}\n`;
    try {
      await navigator.clipboard.writeText(text);
      $("status").textContent = "Progress copied.";
    } catch {
      // No clipboard access: hand it over as a file instead.
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      el("a", { href: url, download: downloadName }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("status").textContent = "Couldn't reach the clipboard, so progress was saved as a text file.";
    }
  };
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isSheet() && $("page").classList.contains("open")) closePage();
  });
  // Keep other open tabs in step.
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) { read = load(); update(); }
  });

  update();
}
