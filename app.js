// Turns content.js into the Studio page. You don't need to edit this.
const $ = id => document.getElementById(id);
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const img = (file, title) => `<img src="images/${e(file)}" alt="${e(title)}">`;

const ICONS = {
  folder: '<path fill="#e0ac3c" d="M1 3h5l1.5 2H15v8.500H1z"/>',
  model: '<path fill="#7f8b96" d="M8 1l6 3-6 3-6-3z"/><path fill="#a9b4bd" d="M2 5l5.500 2.800V15L2 12z"/><path fill="#5f6a74" d="M14 5L8.500 7.800V15L14 12z"/>',
  script: '<path fill="#fff" stroke="#6b7680" d="M3 1.500h7l3 3v10H3z"/><path stroke="#0b6fc2" d="M5 6.500h6M5 9h6M5 11.500h4"/>',
  tool: '<path fill="none" stroke="#0b6fc2" stroke-width="2.500" d="M3 13l6-6"/><path fill="#6b7680" d="M8 5l3-4 1 3 3 1-4 3z"/>',
  team: '<circle cx="8" cy="5" r="3" fill="#c9553d"/><path fill="#c9553d" d="M2 14.500c0-4 3-5.500 6-5.500s6 1.500 6 5.500z"/>',
  chat: '<path fill="#8a63c9" d="M1 2h14v9H7l-4 3.500V11H1z"/>',
  link: '<path fill="none" stroke="#0b6fc2" stroke-width="2" d="M7 3H3v10h10V9M9 2h5v5M14 2L7 9"/>',
};
const icon = name => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[name]}</svg>`;
const groupNote = "Any companies and schools here are Roblox groups, not the real ones.";
const title = text => `<h1>${e(text)}</h1>`;

function start() {
  // Each section: its items for the Explorer, and what the whole section looks like.
  const sections = [
    {
      id: "builds", name: "Builds", icon: "model", type: "Build",
      items: site.builds.map(b => ({ name: b.title, image: b.image })),
      page: s => `<div class="grid">${s.items.map((b, i) => `<a href="#builds/${i + 1}">${img(b.image, "")}<span>${e(b.name)}</span></a>`).join("")}</div>`,
    },
    {
      id: "projects", name: "Projects", icon: "script", type: "Project",
      items: site.projects.map(p => ({ name: p.title, text: p.text, image: p.image, link: p.link })),
      page: s => `<div class="grid two">${s.items.map((p, i) => `<a href="#projects/${i + 1}">${p.image ? img(p.image, "") : ""}<span>${e(p.name)}</span><small>${e(p.text)}</small></a>`).join("")}</div>`,
    },
    {
      id: "services", name: "Services", icon: "tool", type: "Service",
      items: [...site.services.map(s => ({ name: s.title, text: s.text })), ...(site.extras || []).map(x => ({ name: x }))],
      page: s => `<dl class="list">${s.items.filter(x => x.text).map(x => `<dt>${e(x.name)}</dt><dd>${e(x.text)}</dd>`).join("")}</dl>
        ${site.extras?.length ? `<p class="also"><b>I also do:</b> ${e(site.extras.join(", "))}</p>` : ""}`,
    },
    {
      id: "experience", name: "Experience", icon: "team", type: "Experience",
      items: site.experience.map(r => ({ name: r.group, text: r.role })),
      page: s => `<p>${groupNote}</p><dl class="list">${s.items.map(x => `<dt>${e(x.name)}</dt><dd>${e(x.text)}</dd>`).join("")}</dl>`,
    },
    {
      id: "reviews", name: "Reviews", icon: "chat", type: "Review",
      items: (site.reviews || []).map(r => ({ name: r.from, text: r.quote })),
      page: s => s.items.map(r => `<blockquote><p>${e(r.text)}</p><cite>${e(r.name)}</cite></blockquote>`).join(""),
    },
    {
      id: "contact", name: "Contact", icon: "link", type: "Link",
      items: site.contact.map(c => ({ name: c.text, text: c.username, link: c.link })),
      page: s => `<p>Have something to build? Find me here.</p>${s.items.filter(c => c.text).map(c => `<p class="big">${e(c.name)}: <b>${e(c.text)}</b></p>`).join("")}<p class="links">${s.items.filter(c => c.link).map(c => `<a class="button" href="${e(c.link)}">${e(c.name)}</a>`).join("")}</p>`,
    },
  ].filter(s => s.items.length);

  document.title = `${site.name} | Roblox developer`;
  document.querySelector(".name").textContent = site.name;
  $("tabs").innerHTML = `<a href="#home">Home</a>` + sections.map(s => `<a href="#${s.id}">${s.name}</a>`).join("");
  $("tree").innerHTML = sections.map(s => `<li data-id="${s.id}">
    <div class="row"><button type="button" class="arrow" aria-expanded="${s.id === "builds"}" aria-label="Show ${s.name}"></button><a href="#${s.id}">${icon("folder")}${s.name}</a></div>
    <ul>${s.items.map((x, i) => `<li><a href="#${s.id}/${i + 1}">${icon(s.icon)}<span>${e(x.name)}</span></a></li>`).join("")}</ul></li>`).join("");

  const branches = [...document.querySelectorAll("#tree > li")];
  const open = (li, on) => li.querySelector(".arrow").setAttribute("aria-expanded", on);
  branches.forEach(li => {
    const arrow = li.querySelector(".arrow");
    arrow.onclick = () => open(li, arrow.getAttribute("aria-expanded") !== "true");
  });
  $("filter").oninput = () => {
    const q = $("filter").value.trim().toLowerCase();
    branches.forEach(li => {
      const items = [...li.querySelectorAll("ul li")];
      items.forEach(x => (x.hidden = !x.textContent.toLowerCase().includes(q)));
      li.hidden = items.every(x => x.hidden);
      if (q) open(li, true);
    });
  };

  // ---- Show whatever the address points at, like #builds/2 ----
  function show(first) {
    const [id, n] = location.hash.slice(1).split("/");
    const section = sections.find(s => s.id === id);
    const item = section?.items[n - 1];
    const view = $("view");
    let props;
    view.className = "";
    if (item) {
      const more = item.link ? `<p><a class="button" href="${e(item.link)}">Open</a></p>` : "";
      if (item.image) {
        view.className = "picture";
        view.innerHTML = img(item.image, item.name) + `<div class="caption">${title(item.name)}${item.text ? `<p>${e(item.text)}</p>` : ""}</div>` + (item.link ? `<div class="over">${more}</div>` : "");
      } else {
        view.innerHTML = title(item.name) + (item.text ? `<p class="big">${e(item.text)}</p>` : "") + (id === "experience" ? `<p>${groupNote}</p>` : "") + more;
      }
      props = { Name: item.name, Type: section.type, Parent: section.name };
      if (item.text) props.About = item.text;
    } else if (section) {
      view.innerHTML = title(section.name) + section.page(section);
      props = { Name: section.name, Type: "Folder", Items: section.items.length };
    } else {
      const top = site.builds[0];
      view.className = "home";
      view.innerHTML = `${site.headline ? `<h1>${e(site.headline).replace(/\*(.+?)\*/g, "<mark>$1</mark>")}</h1>` : ""}<p class="big">${e(site.intro)}</p>
        ${top ? `<a class="feature" href="#builds">${img(top.image, "See my builds")}</a>` : ""}`;
      props = { Name: site.name, Type: "Roblox developer" };
    }
    $("props").innerHTML = Object.entries(props).map(([k, v]) => `<dt>${k}</dt><dd>${e(v)}</dd>`).join("");

    const here = item ? `#${id}/${n}` : section ? `#${id}` : "#home";
    document.querySelectorAll("#tree a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === here));
    document.querySelectorAll("#tabs a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === (section ? `#${id}` : "#home")));
    if (item) open(branches.find(li => li.dataset.id === id), true);
    document.querySelector("#tree [aria-current]")?.scrollIntoView({ block: "nearest" });
    $("output").textContent = first ? "Pick something in the Explorer, or press Play to see my builds." : `Opened ${props.Name}`;
    view.scrollTop = 0;
    if (!first && !timer) scrollTo(0, 0);
  }

  // ---- Play: a slideshow of the builds ----
  let timer = 0, at = 0;
  function setPlay(on) {
    clearInterval(timer);
    timer = 0;
    const step = () => { at = (at % site.builds.length) + 1; location.replace(`#builds/${at}`); };
    if (on) { at = 0; timer = setInterval(step, 3500); step(); }
    $("play").classList.toggle("on", on);
    $("play").querySelector("path").setAttribute("d", on ? "M3 3h10v10H3z" : "M4 2l10 6-10 6z");
    $("play").querySelector("span").textContent = on ? "Stop" : "Play";
  }
  $("play").hidden = !site.builds.length;
  $("play").onclick = () => setPlay(!timer);
  document.addEventListener("click", ev => { if (timer && ev.target.closest("a")) setPlay(false); });
  setPlay(false);
  addEventListener("hashchange", () => show(false));
  show(!location.hash);
}

if (typeof site === "undefined") {
  $("problem").hidden = false;
  document.body.classList.remove("studio");
} else start();
