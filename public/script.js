const STORAGE_KEY = "nowhere.profile.v1";
const POSTS_KEY = "nowhere.posts.v1";

const defaults = {
  name: "your_username",
  headline: "just another face on the internet",
  bio: "A little corner of the internet that belongs to me. Customize this page and make it yours.",
  mood: "✦ daydreaming",
  avatar: "",
  wallpaper: "",
  general: "music, art, internet, late nights",
  musicInterests: "indie, pop, alternative",
  movies: "cult classics & comfort movies",
  heroes: "people who create things",
  song: "",
  background: "#dce7f3",
  accent: "#345a86",
  text: "#263445"
};

const $ = (id) => document.getElementById(id);
const editor = $("editor");
const notice = $("notice");

function readProfile() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
  catch { return { ...defaults }; }
}
function readPosts() {
  try {
    const value = JSON.parse(localStorage.getItem(POSTS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function saveProfile(profile) { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); }
function showNotice(title, message) {
  $("notice-title").textContent = title;
  $("notice-message").textContent = message;
  if (typeof notice.showModal === "function") notice.showModal();
  else alert(`${title}\n\n${message}`);
}
function safeImage(url, fallback) {
  if (!url) return fallback;
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : fallback;
  } catch { return fallback; }
}

function renderProfile() {
  const p = readProfile();
  document.documentElement.style.setProperty("--page-bg", p.background);
  document.documentElement.style.setProperty("--accent", p.accent);
  document.documentElement.style.setProperty("--ink", p.text);
  $("display-name").textContent = p.name;
  $("hero-name").textContent = `${p.name}'s profile`;
  $("contact-name").textContent = p.name.toUpperCase();
  $("headline").textContent = p.headline;
  $("bio").textContent = p.bio;
  $("mood").textContent = p.mood;
  $("general-interests").textContent = p.general;
  $("music-interests").textContent = p.musicInterests;
  $("movie-interests").textContent = p.movies;
  $("heroes-interests").textContent = p.heroes;
  $("music-title").textContent = p.song || "Currently listening to...";
  $("music-description").textContent = p.song ? "your current soundtrack" : "add your song in profile editor";
  $("avatar").src = safeImage(p.avatar, "https://placehold.co/180x180/e8e8e8/333?text=your+photo");
  $("cover").style.backgroundImage = p.wallpaper
    ? `linear-gradient(#18243322,#18243322), url("${safeImage(p.wallpaper, "")}")`
    : "linear-gradient(120deg, #9fb5cc, #e6edf4 50%, #829db9)";
}

function openEditor() {
  const p = readProfile();
  const fields = {
    "edit-name": p.name, "edit-headline": p.headline, "edit-bio": p.bio,
    "edit-mood": p.mood, "edit-avatar": p.avatar, "edit-wallpaper": p.wallpaper,
    "edit-general": p.general, "edit-music-interests": p.musicInterests,
    "edit-movies": p.movies, "edit-heroes": p.heroes, "edit-song": p.song,
    "edit-background": p.background, "edit-accent": p.accent, "edit-text": p.text
  };
  Object.entries(fields).forEach(([id, value]) => { $(id).value = value; });
  editor.showModal();
}
function saveEditor() {
  const p = {
    name: $("edit-name").value.trim() || defaults.name,
    headline: $("edit-headline").value.trim(),
    bio: $("edit-bio").value.trim(),
    mood: $("edit-mood").value.trim(),
    avatar: $("edit-avatar").value.trim(),
    wallpaper: $("edit-wallpaper").value.trim(),
    general: $("edit-general").value.trim(),
    musicInterests: $("edit-music-interests").value.trim(),
    movies: $("edit-movies").value.trim(),
    heroes: $("edit-heroes").value.trim(),
    song: $("edit-song").value.trim(),
    background: $("edit-background").value,
    accent: $("edit-accent").value,
    text: $("edit-text").value
  };
  saveProfile(p);
  renderProfile();
  editor.close();
  showNotice("Profile updated!", "Your space has been customized in this browser.");
}
function renderPosts() {
  const container = $("posts");
  container.replaceChildren();
  const posts = readPosts();
  if (!posts.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.style.padding = "0 12px 12px";
    empty.textContent = "No bulletins yet. Be the first to post something!";
    container.append(empty);
    return;
  }
  posts.forEach((post) => {
    const article = document.createElement("article");
    article.className = "post-item";
    const meta = document.createElement("div");
    meta.className = "post-meta";
    const author = document.createElement("span");
    author.textContent = post.author;
    const date = document.createElement("span");
    date.textContent = post.date;
    const remove = document.createElement("button");
    remove.className = "delete-post";
    remove.textContent = "Delete";
    remove.type = "button";
    remove.addEventListener("click", () => {
      localStorage.setItem(POSTS_KEY, JSON.stringify(readPosts().filter((item) => item.id !== post.id)));
      renderPosts();
    });
    meta.append(author, date, remove);
    const body = document.createElement("p");
    body.textContent = post.text;
    article.append(meta, body);
    container.append(article);
  });
}

$("edit-open").addEventListener("click", openEditor);
$("music-edit").addEventListener("click", openEditor);
$("save-profile").addEventListener("click", saveEditor);
$("reset-profile").addEventListener("click", () => {
  saveProfile(defaults);
  renderProfile();
  openEditor();
});
$("post-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("post-input").value.trim();
  if (!text) return;
  const posts = readPosts();
  posts.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    author: readProfile().name,
    date: new Date().toLocaleString("pt-BR"),
    text
  });
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts.slice(0, 50)));
  $("post-input").value = "";
  renderPosts();
});
$("add-friend").addEventListener("click", () => showNotice("Friend request", "This demo button is ready for a future friends backend. It does not send a real request yet."));
$("message-button").addEventListener("click", () => showNotice("Messages", "Private conversations are not connected in this starter version."));
$("top8-button").addEventListener("click", () => showNotice("My friend space", "Your Top 8 editor can be connected when the friends system is added."));
document.querySelectorAll("[data-contact]").forEach((button) => {
  button.addEventListener("click", () => showNotice(button.dataset.contact, "This is a visual prototype action. A real account system and backend are still needed."));
});
$("notice-close").addEventListener("click", () => notice.close());
document.querySelector(".notice-close").addEventListener("click", () => notice.close());
document.querySelector(".notice-ok").addEventListener("click", () => notice.close());

renderProfile();
renderPosts();
