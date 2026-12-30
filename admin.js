// Admin editor. GitHub checks the token, and saving commits to the repo below.
const OWNER = "Isaa6667", REPO = "experiencepage";
const $ = id => document.getElementById(id);
const api = `/repos/${OWNER}/${REPO}`;

const TEXT = [
  ["name", "Site name"],
  ["headline", "Headline (optional, put *stars* around the word to highlight)"],
  ["intro", "Line under the headline"],
];
// [name in content.js, heading, button label, [field, label, type]]
const LISTS = [
  ["builds", "Builds", "Add build", [["image", "Picture", "image"], ["title", "Title"]]],
  ["projects", "Projects", "Add project", [["image", "Picture (optional)", "image"], ["title", "Title"], ["text", "Description", "long"], ["link", "Link (optional)", "url"]]],
  ["services", "Services", "Add service", [["title", "Title"], ["text", "Description", "long"]]],
  ["extras", "Other services", "Add service", null],
  ["experience", "Experience", "Add experience", [["group", "Title or group"], ["role", "What you did, or when"]]],
  ["reviews", "Reviews", "Add review", [["quote", "Review", "long"], ["from", "Who said it"]]],
  ["contact", "Contact", "Add contact", [["text", "Name, like Discord"], ["username", "Username (optional)"], ["link", "Link (optional)", "url"]]],
];
const OPTIONAL = new Set(["projects.image", "projects.link", "contact.username", "contact.link"]);

let token = "", branch = "", site = null, contentSha = "", dirty = false;
const preparing = new Set(); // pictures still being processed
const uploads = new Map(); // file name -> { blob, url }

function status(text, kind = "") {
  $("status").textContent = text;
  $("status").className = kind;
}

async function github(path, method = "GET", body) {
  let res;
  try {
    res = await fetch("https://api.github.com" + path, {
      method,
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Couldn't reach GitHub. Check your connection and try again.");
  }
  if (res.ok) return res.json();
  const messages = {
    401: "GitHub didn't accept that token. It may be mistyped or expired.",
    403: "This token can't do that. It needs Contents set to Read and write for experiencepage.",
    404: "Not found on GitHub. Check that the site has been pushed and the token has access to experiencepage.",
    409: "The repo on GitHub is empty. Push the site first, then log in.",
    422: "GitHub rejected the change. Someone may have just updated the site. Reload and try again.",
  };
  const error = new Error(messages[res.status] || `GitHub returned an error (${res.status}). Try again in a minute.`);
  error.status = res.status;
  throw error;
}

const bytesToText = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));
async function toBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
}

// ---- Log in ----
async function login(user) {
  const me = await github("/user");
  if (me.login.toLowerCase() !== user.toLowerCase()) throw new Error(`That token belongs to ${me.login}, not ${user}.`);
  const repo = await github(api);
  if (!repo.permissions?.push) throw new Error("This account can't edit the site.");
  branch = repo.default_branch;
  const file = await github(`${api}/contents/content.js?ref=${encodeURIComponent(branch)}`);
  try {
    site = new Function(bytesToText(file.content) + "\nreturn site;")();
  } catch {
    throw new Error("content.js on GitHub has a typo. Fix that first, then log in.");
  }
  contentSha = file.sha;
  sessionStorage.setItem("admin", JSON.stringify({ user, token }));
  $("login").hidden = true;
  $("editor").hidden = false;
  render();
}
async function tryLogin(user, value) {
  token = value;
  status("Logging in…");
  $("login").querySelector("button").disabled = true;
  try {
    await login(user);
    status("");
  } catch (e) {
    token = "";
    sessionStorage.removeItem("admin");
    status(e.message, "bad");
  }
  $("login").querySelector("button").disabled = false;
}
$("login").onsubmit = e => {
  e.preventDefault();
  tryLogin($("user").value.trim(), $("token").value.trim());
};
$("logout").onclick = () => {
  if (dirty && !confirm("Log out and lose your unsaved changes?")) return;
  dirty = false;
  sessionStorage.removeItem("admin");
  location.reload();
};
addEventListener("beforeunload", e => { if (dirty) e.preventDefault(); });

// ---- Form ----
function el(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}
function button(text, onclick, disabled = false) {
  const b = el("button", text);
  b.type = "button";
  b.disabled = disabled;
  b.onclick = onclick;
  return b;
}
function changed() { dirty = true; status(""); }

function field(target, key, label, type, optional) {
  const wrap = el("label", label);
  if (type === "image") {
    const img = el("img");
    img.alt = "";
    const show = () => {
      img.hidden = !target[key];
      if (target[key]) img.src = uploads.get(target[key])?.url || `images/${target[key]}`;
    };
    show();
    const input = el("input");
    input.type = "file";
    input.accept = "image/*";
    input.required = !optional && !target[key];
    input.onchange = async () => {
      if (!input.files[0]) return;
      const job = prepare(input.files[0]);
      preparing.add(job);
      try {
        target[key] = await job;
        input.required = false;
        changed();
        show();
      } catch {
        input.value = "";
        status("That file couldn't be read as a picture. Try a PNG or JPG.", "bad");
      } finally {
        preparing.delete(job);
      }
    };
    wrap.append(input);
    const box = el("div");
    box.append(img, wrap);
    return box;
  }
  const input = el(type === "long" ? "textarea" : "input");
  if (type === "url") { input.type = "url"; input.placeholder = "https://"; input.pattern = "https?://.*"; }
  input.value = target[key] || "";
  input.required = !optional;
  input.oninput = () => { target[key] = input.value; changed(); };
  wrap.append(input);
  return wrap;
}

function render() {
  const box = $("fields");
  box.replaceChildren();
  const text = el("fieldset");
  text.append(el("h2", "Top of the page"), ...TEXT.map(([k, l]) => field(site, k, l, "", k === "headline")));
  box.append(text);
  for (const list of LISTS) {
    const set = el("fieldset");
    box.append(set);
    renderList(set, list);
  }
}
function renderList(set, list) {
  const [name, heading, addLabel, fields] = list;
  const items = (site[name] ||= []);
  const again = () => { changed(); renderList(set, list); };
  set.replaceChildren(el("h2", heading));
  items.forEach((item, i) => {
    const card = el("div");
    card.className = "item";
    if (fields) card.append(...fields.map(([k, l, t]) => field(item, k, l, t, OPTIONAL.has(`${name}.${k}`))));
    else card.append(field(items, i, "Name"));
    const row = el("div");
    row.className = "row";
    const move = by => () => { [items[i], items[i + by]] = [items[i + by], items[i]]; again(); };
    row.append(
      button("Move up", move(-1), i === 0),
      button("Move down", move(1), i === items.length - 1),
      button("Remove", () => { if (confirm("Remove this?")) { items.splice(i, 1); again(); } }),
    );
    card.append(row);
    set.append(card);
  });
  set.append(button(addLabel, () => {
    items.push(fields ? {} : "");
    again();
    set.querySelector(".item:last-of-type input, .item:last-of-type textarea")?.focus();
  }));
}

// Shrinks a picture and gives it a safe, unique file name.
async function prepare(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = el("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((ok, no) => canvas.toBlob(b => (b ? ok(b) : no(new Error("encode"))), "image/webp", 0.85));
  const base = file.name.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "picture";
  const name = `${base}-${Date.now().toString(36)}.${blob.type === "image/webp" ? "webp" : "png"}`;
  uploads.set(name, { blob, url: URL.createObjectURL(blob) });
  return name;
}

// ---- Save ----
function serialize(data) {
  const key = k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
  const line = v => v && typeof v === "object" && !Array.isArray(v)
    ? `{ ${Object.entries(v).filter(([, x]) => x !== "" && x != null).map(([k, x]) => `${key(k)}: ${JSON.stringify(x)}`).join(", ")} }`
    : JSON.stringify(v);
  const body = Object.entries(data).map(([k, v]) =>
    Array.isArray(v) ? `  ${key(k)}: [\n${v.map(x => `    ${line(x)},\n`).join("")}  ],\n` : `  ${key(k)}: ${JSON.stringify(v)},\n`).join("\n");
  return `// Everything on the site comes from this file.
// Edit it here, or use "Admin login" at the bottom of the site.
//
// To add something by hand: copy a line, paste it underneath and change the words.
// Keep the "quotes" around text and the comma at the end of each line.
// Pictures go in the images folder. Sections with nothing in them are hidden.
// In the headline, the word in *stars* is shown in blue.

const site = {
${body}};
`;
}

async function save() {
  const now = await github(`${api}/contents/content.js?ref=${encodeURIComponent(branch)}`);
  if (now.sha !== contentSha) throw new Error("The site was changed somewhere else since you logged in. Copy anything you need, then reload this page.");
  const ref = await github(`${api}/git/ref/heads/${branch}`);
  const parent = ref.object.sha;
  const commit = await github(`${api}/git/commits/${parent}`);
  const text = serialize(site);
  const blob = (content, encoding) => github(`${api}/git/blobs`, "POST", { content, encoding });
  const content = await blob(text, "utf-8");
  const tree = [{ path: "content.js", mode: "100644", type: "blob", sha: content.sha }];
  const used = [...uploads].filter(([name]) => [...site.builds, ...site.projects].some(x => x.image === name));
  for (const [name, file] of used) {
    const b = await blob(await toBase64(file.blob), "base64");
    tree.push({ path: `images/${name}`, mode: "100644", type: "blob", sha: b.sha });
  }
  const newTree = await github(`${api}/git/trees`, "POST", { base_tree: commit.tree.sha, tree });
  const newCommit = await github(`${api}/git/commits`, "POST", { message: "Update site from admin page", tree: newTree.sha, parents: [parent] });
  await github(`${api}/git/refs/heads/${branch}`, "PATCH", { sha: newCommit.sha, force: false });
  contentSha = content.sha;
}
$("editor").onsubmit = async e => {
  e.preventDefault();
  $("save").disabled = true;
  $("fields").inert = true;
  status("Saving…");
  try {
    const pictures = await Promise.allSettled(preparing);
    if (pictures.some(p => p.status === "rejected")) throw new Error("One of the pictures couldn't be read. Choose another and save again.");
    await save();
    dirty = false;
    status("Saved. The live site usually updates within a few minutes.", "good");
  } catch (err) {
    status(err.message, "bad");
  }
  $("save").disabled = false;
  $("fields").inert = false;
};

// Stay logged in until this tab is closed.
try {
  const saved = JSON.parse(sessionStorage.getItem("admin"));
  if (saved) tryLogin(saved.user, saved.token);
} catch { sessionStorage.removeItem("admin"); }
