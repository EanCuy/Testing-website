// ===== Data =====
let games = [
  { name: "Elden Ring",      genre: "RPG",       dev: "FromSoftware", platform: "PC",              date: "2022-02-25", desc: "Open world action RPG.",       img: "", status: "Active" },
  { name: "FIFA 24",         genre: "Sports",     dev: "EA Sports",    platform: "PlayStation 5",   date: "2023-09-29", desc: "Annual football simulation.",   img: "", status: "Active" },
  { name: "Starfield",       genre: "RPG",        dev: "Bethesda",     platform: "Xbox",            date: "2023-09-06", desc: "Space exploration RPG.",        img: "", status: "Active" },
  { name: "Civilization VII",genre: "Strategy",   dev: "Firaxis",      platform: "PC",              date: "2025-02-11", desc: "Turn-based strategy.",          img: "", status: "Active" },
  { name: "Zelda: TOTK",     genre: "Adventure",  dev: "Nintendo",     platform: "Nintendo Switch", date: "2023-05-12", desc: "Open world adventure.",         img: "", status: "Active" },
];

let wishlist = [
  { game: "Elden Ring", platform: "PC",   curPrice: 39.99, alertPrice: 24.99, alert: true },
  { game: "Starfield",  platform: "Xbox", curPrice: 59.99, alertPrice: 29.99, alert: false },
];

let alerts = [
  { game: "Elden Ring", platform: "PC",            target: 24.99, notify: "Email",             status: "Active"    },
  { game: "FIFA 24",    platform: "PlayStation 5", target: 19.99, notify: "Push Notification", status: "Triggered" },
];

let reviews = [
  { game: "Elden Ring", rating: 5, title: "Masterpiece",        text: "Best game I have ever played.",  user: "Admin" },
  { game: "Starfield",  rating: 3, title: "Average experience", text: "Decent but expected more.",      user: "Admin" },
];

// ===== Price comparison =====
const STORES = {
  "PC":               ["Steam", "Epic Games Store"],
  "PlayStation 5":    ["PlayStation Store"],
  "Xbox":             ["Xbox Store"],
  "Nintendo Switch":  ["Nintendo eShop"],
};

let priceCache = {};
let currentCompare = { game: null, platform: null };

function ensurePriceData(game, platform) {
  if (!priceCache[game]) priceCache[game] = {};
  if (priceCache[game][platform]) return;

  const base = 59.99;
  const rand = (min, max) => Math.round((Math.random() * (max - min) + min) * 100) / 100;
  const discountRand = () => [0, 10, 15, 20, 30][Math.floor(Math.random() * 5)];
  const stores = STORES[platform] || ["Steam"];
  const now = new Date();

  priceCache[game][platform] = stores.map((s, idx) => {
    const disc = discountRand();
    const p = Math.max(9.99, base + rand(-20, 10) - (disc / 100) * base + idx);
    return {
      store: s,
      price: Number(p.toFixed(2)),
      discount: disc,
      region: "US",
      url: makeStoreUrl(s, game),
      lastUpdated: now,
    };
  });
}

function makeStoreUrl(store, game) {
  const q = encodeURIComponent(game);
  switch (store) {
    case "Steam":             return `https://store.steampowered.com/search/?term=${q}`;
    case "Epic Games Store":  return `https://store.epicgames.com/en-US/browse?q=${q}`;
    case "Xbox Store":        return `https://www.xbox.com/en-us/search?q=${q}`;
    case "PlayStation Store": return `https://store.playstation.com/en-us/search/${q}`;
    case "Nintendo eShop":    return `https://www.nintendo.com/us/search/?q=${q}`;
    default:                  return "#";
  }
}

// ===== UI Helpers =====
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-tab").forEach(t => t.classList.remove("active"));
  document.getElementById("page-" + id).classList.add("active");
  document.getElementById("tab-" + id).classList.add("active");
  if (id === "wishlist") renderWish();
  if (id === "alerts")   renderAlerts();
  if (id === "reviews")  renderReviews();
  if (id === "games")    { renderGames(); updateStats(); }
}

function openModal(id) {
  if (id === "wish-add" || id === "alert-add" || id === "review-add") {
    const selId = id === "wish-add" ? "w-game" : id === "alert-add" ? "a-game" : "rv-game";
    document.getElementById(selId).innerHTML = games.map(g => `<option>${g.name}</option>`).join("");
  }
  document.getElementById("modal-" + id).classList.add("open");
}

function closeModal(id) {
  document.getElementById("modal-" + id).classList.remove("open");
}

function toast(msg, err) {
  const t = document.getElementById("toast");
  t.className = "toast show" + (err ? " error" : "");
  t.querySelector("i").className = err ? "ti ti-x" : "ti ti-check";
  document.getElementById("toast-msg").textContent = msg;
  setTimeout(() => t.classList.remove("show"), 2800);
}

function confirmDelete(title, msg, cb) {
  document.getElementById("confirm-title").textContent = title;
  document.getElementById("confirm-msg").textContent = msg;
  const btn = document.getElementById("confirm-ok");
  btn.onclick = () => { cb(); closeModal("confirm"); };
  openModal("confirm");
}

function gameInitials(name) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function formatMoney(n) {
  return `$${Number(n).toFixed(2)}`;
}

// ===== Games =====
function renderGames(list) {
  list = list || games;
  const tb = document.getElementById("games-tbody");
  if (!list.length) {
    tb.innerHTML = '<tr><td colspan="7"><div class="empty"><i class="ti ti-database-off"></i>No games found</div></td></tr>';
    return;
  }
  tb.innerHTML = list.map(g => `<tr>
    <td>
      <div class="flex-center">
        <div class="game-img">${gameInitials(g.name)}</div>
        <div>
          <div style="font-size:13px;font-weight:500">${g.name}</div>
          <div style="font-size:11px;color:#9ca3af">${g.dev}</div>
        </div>
      </div>
    </td>
    <td><span class="badge badge-info">${g.genre}</span></td>
    <td style="font-size:12px;color:#6b7280">${g.dev}</td>
    <td style="font-size:12px">${g.platform}</td>
    <td style="font-size:12px;color:#6b7280">${g.date}</td>
    <td><span class="badge badge-success">${g.status}</span></td>
    <td>
      <button class="btn btn-sm" onclick="editGame(${games.indexOf(g)})" style="margin-right:4px"><i class="ti ti-edit"></i></button>
      <button class="btn btn-sm btn-danger" onclick="deleteGame(${games.indexOf(g)})" style="margin-right:4px"><i class="ti ti-trash"></i></button>
      <button class="btn btn-sm" onclick="openCompare('${g.name.replace(/'/g, "\\'")}', '${g.platform.replace(/'/g, "\\'")}')"><i class="ti ti-currency-dollar"></i> Compare</button>
    </td>
  </tr>`).join("");
}

function filterGames() {
  const q  = document.getElementById("game-search").value.toLowerCase();
  const gf = document.getElementById("game-genre-filter").value;
  const filtered = games.filter(g => {
    const matchQ = !q  || g.name.toLowerCase().includes(q) || g.dev.toLowerCase().includes(q);
    const matchG = !gf || g.genre === gf;
    return matchQ && matchG;
  });
  renderGames(filtered);
}

function updateStats() {
  document.getElementById("g-total").textContent  = games.length;
  document.getElementById("g-pc").textContent     = games.filter(g => g.platform === "PC").length;
  document.getElementById("g-ps").textContent     = games.filter(g => g.platform !== "PC").length;
  document.getElementById("g-genres").textContent = [...new Set(games.map(g => g.genre))].length;
}

function addGame() {
  const name = document.getElementById("g-name").value.trim();
  if (!name) { toast("Game Name is required", true); return; }
  if (games.some(g => g.name.toLowerCase() === name.toLowerCase())) { toast("Game Name already exists", true); return; }
  const img = document.getElementById("g-img").value.trim();
  if (img && !img.startsWith("http")) { toast("Invalid Image URL format", true); return; }
  const date = document.getElementById("g-date").value;
  games.push({
    name,
    genre:    document.getElementById("g-genre").value,
    dev:      document.getElementById("g-dev").value || "Unknown",
    platform: document.getElementById("g-platform").value,
    date:     date || "TBA",
    desc:     document.getElementById("g-desc").value,
    img,
    status:   "Active",
  });
  closeModal("game-add");
  ["g-name","g-dev","g-desc","g-img","g-date"].forEach(id => document.getElementById(id).value = "");
  renderGames(); updateStats(); toast("Game added successfully");
}

function editGame(i) {
  const g = games[i];
  document.getElementById("eg-idx").value      = i;
  document.getElementById("eg-name").value     = g.name;
  document.getElementById("eg-desc").value     = g.desc;
  document.getElementById("eg-dev").value      = g.dev;
  document.getElementById("eg-date").value     = g.date;
  document.getElementById("eg-img").value      = g.img || "";
  document.getElementById("eg-genre").value    = g.genre;
  document.getElementById("eg-platform").value = g.platform;
  openModal("game-edit");
}

function saveGame() {
  const i    = parseInt(document.getElementById("eg-idx").value);
  const name = document.getElementById("eg-name").value.trim();
  if (!name) { toast("Game Name is required", true); return; }
  if (games.some((g, idx) => idx !== i && g.name.toLowerCase() === name.toLowerCase())) { toast("Game Name already exists", true); return; }
  games[i] = {
    ...games[i],
    name,
    genre:    document.getElementById("eg-genre").value,
    dev:      document.getElementById("eg-dev").value,
    date:     document.getElementById("eg-date").value,
    desc:     document.getElementById("eg-desc").value,
    img:      document.getElementById("eg-img").value,
    platform: document.getElementById("eg-platform").value,
  };
  closeModal("game-edit"); renderGames(); updateStats(); toast("Game updated successfully");
}

function deleteGame(i) {
  confirmDelete("Delete game?", `"${games[i].name}" will be permanently removed.`, () => {
    games.splice(i, 1); renderGames(); updateStats(); toast("Game deleted");
  });
}

// ===== Wishlist =====
function renderWish() {
  const tb = document.getElementById("wish-tbody");
  if (!wishlist.length) {
    tb.innerHTML = '<tr><td colspan="6"><div class="empty"><i class="ti ti-heart-off"></i>Wishlist is empty</div></td></tr>';
    return;
  }
  tb.innerHTML = wishlist.map((w, i) => `<tr>
    <td><div class="flex-center"><div class="game-img">${gameInitials(w.game)}</div>${w.game}</div></td>
    <td style="font-size:12px">${w.platform}</td>
    <td style="font-weight:500">${formatMoney(w.curPrice)}</td>
    <td style="color:#16a34a;font-weight:500">${formatMoney(w.alertPrice)}</td>
    <td><span class="badge ${w.alert ? "badge-success" : "badge-warning"}" style="cursor:pointer" onclick="toggleAlert(${i})">${w.alert ? "On" : "Off"}</span></td>
    <td>
      <button class="btn btn-sm" onclick="openCompare('${w.game.replace(/'/g, "\\'")}', '${w.platform.replace(/'/g, "\\'")}') " style="margin-right:4px"><i class="ti ti-currency-dollar"></i> Compare</button>
      <button class="btn btn-sm btn-danger" onclick="deleteWish(${i})"><i class="ti ti-trash"></i> Remove</button>
    </td>
  </tr>`).join("");
}

function addWish() {
  const game = document.getElementById("w-game").value;
  if (wishlist.some(w => w.game === game)) { toast("Game already in wishlist", true); return; }
  const price = parseFloat(document.getElementById("w-price").value);
  if (!price || price <= 0) { toast("Enter a valid alert price", true); return; }
  const cur = Math.round((price * 1.5) * 100) / 100;
  wishlist.push({ game, platform: document.getElementById("w-platform").value, curPrice: cur, alertPrice: price, alert: true });
  closeModal("wish-add"); renderWish(); toast("Game added to wishlist");
}

function toggleAlert(i) {
  wishlist[i].alert = !wishlist[i].alert;
  renderWish();
  toast(wishlist[i].alert ? "Alert enabled" : "Alert disabled");
}

function deleteWish(i) {
  confirmDelete("Remove from wishlist?", `"${wishlist[i].game}" will be removed.`, () => {
    wishlist.splice(i, 1); renderWish(); toast("Removed from wishlist");
  });
}

// ===== Alerts =====
function renderAlerts() {
  const tb = document.getElementById("alerts-tbody");
  if (!alerts.length) {
    tb.innerHTML = '<tr><td colspan="6"><div class="empty"><i class="ti ti-bell-off"></i>No alerts set</div></td></tr>';
    return;
  }
  tb.innerHTML = alerts.map((a, i) => `<tr>
    <td><div class="flex-center"><div class="game-img">${gameInitials(a.game)}</div>${a.game}</div></td>
    <td style="font-size:12px">${a.platform}</td>
    <td style="color:#16a34a;font-weight:500">${formatMoney(a.target)}</td>
    <td style="font-size:12px">${a.notify}</td>
    <td><span class="badge ${a.status === "Active" ? "badge-info" : "badge-success"}">${a.status}</span></td>
    <td>
      <button class="btn btn-sm" style="margin-right:4px" onclick="editAlert(${i})"><i class="ti ti-edit"></i></button>
      <button class="btn btn-sm btn-danger" onclick="deleteAlert(${i})"><i class="ti ti-trash"></i></button>
    </td>
  </tr>`).join("");
}

function addAlert() {
  const game   = document.getElementById("a-game").value;
  const price  = parseFloat(document.getElementById("a-price").value);
  const notify = document.getElementById("a-notify").value;
  if (!game)  { toast("Select a game", true); return; }
  if (!price || price <= 0) { toast("Target price must be greater than 0", true); return; }
  if (alerts.some(a => a.game === game && a.platform === document.getElementById("a-platform").value)) {
    toast("Alert already exists for this game & platform", true); return;
  }
  alerts.push({ game, platform: document.getElementById("a-platform").value, target: price, notify, status: "Active" });
  closeModal("alert-add"); renderAlerts(); toast("Price alert created");
}

function editAlert(i) {
  const a = alerts[i];
  document.getElementById("ea-idx").value      = i;
  document.getElementById("ea-price").value    = a.target;
  document.getElementById("ea-platform").value = a.platform;
  document.getElementById("ea-notify").value   = a.notify;
  openModal("alert-edit");
}

function saveAlert() {
  const i     = parseInt(document.getElementById("ea-idx").value);
  const price = parseFloat(document.getElementById("ea-price").value);
  if (!price || price <= 0) { toast("Target price must be greater than 0", true); return; }
  alerts[i] = {
    ...alerts[i],
    target:   price,
    platform: document.getElementById("ea-platform").value,
    notify:   document.getElementById("ea-notify").value,
  };
  closeModal("alert-edit"); renderAlerts(); toast("Alert updated successfully");
}

function deleteAlert(i) {
  confirmDelete("Delete alert?", `Price alert for "${alerts[i].game}" will be removed.`, () => {
    alerts.splice(i, 1); renderAlerts(); toast("Alert deleted");
  });
}

// ===== Reviews =====
function stars(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function renderReviews() {
  const tb = document.getElementById("reviews-tbody");
  if (!reviews.length) {
    tb.innerHTML = '<tr><td colspan="6"><div class="empty"><i class="ti ti-star-off"></i>No reviews yet</div></td></tr>';
    return;
  }
  tb.innerHTML = reviews.map((r, i) => `<tr>
    <td><div class="flex-center"><div class="game-img">${gameInitials(r.game)}</div>${r.game}</div></td>
    <td><span style="color:#EF9F27;font-size:14px">${stars(r.rating)}</span></td>
    <td style="font-size:13px;font-weight:500">${r.title}</td>
    <td style="font-size:12px;color:#6b7280;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.text}</td>
    <td><div class="avatar" style="width:24px;height:24px;font-size:10px">${r.user.slice(0, 2).toUpperCase()}</div></td>
    <td>
      <button class="btn btn-sm" style="margin-right:4px" onclick="editReview(${i})"><i class="ti ti-edit"></i></button>
      <button class="btn btn-sm btn-danger" onclick="deleteReview(${i})"><i class="ti ti-trash"></i></button>
    </td>
  </tr>`).join("");
}

function addReview() {
  const game   = document.getElementById("rv-game").value;
  const rating = parseInt(document.getElementById("rv-rating").value);
  const title  = document.getElementById("rv-title").value.trim();
  const text   = document.getElementById("rv-text").value.trim();
  if (!rating) { toast("Please select a rating", true); return; }
  if (!title)  { toast("Title is required", true); return; }
  if (!text)   { toast("Review content is required", true); return; }
  if (reviews.some(r => r.game === game && r.user === "Admin")) { toast("You already reviewed this game", true); return; }
  reviews.push({ game, rating, title, text, user: "Admin" });
  closeModal("review-add");
  ["rv-title","rv-text","rv-rating"].forEach(id => document.getElementById(id).value = "");
  renderReviews(); toast("Review submitted");
}

function editReview(i) {
  const r = reviews[i];
  document.getElementById("erv-idx").value    = i;
  document.getElementById("erv-rating").value = r.rating;
  document.getElementById("erv-title").value  = r.title;
  document.getElementById("erv-text").value   = r.text;
  openModal("review-edit");
}

function saveReview() {
  const i     = parseInt(document.getElementById("erv-idx").value);
  const title = document.getElementById("erv-title").value.trim();
  const text  = document.getElementById("erv-text").value.trim();
  if (!title) { toast("Title is required", true); return; }
  if (!text)  { toast("Review content is required", true); return; }
  reviews[i] = { ...reviews[i], rating: parseInt(document.getElementById("erv-rating").value), title, text };
  closeModal("review-edit"); renderReviews(); toast("Review updated");
}

function deleteReview(i) {
  confirmDelete("Delete review?", `"${reviews[i].title}" will be permanently removed.`, () => {
    reviews.splice(i, 1); renderReviews(); toast("Review deleted");
  });
}

// ===== Price Comparison =====
function openCompare(game, platform) {
  currentCompare = { game, platform };
  ensurePriceData(game, platform);
  renderCompare();
  openModal("compare");
}

function renderCompare() {
  const { game, platform } = currentCompare;
  const rows = priceCache[game]?.[platform] || [];
  const tb   = document.getElementById("cmp-tbody");
  const meta = document.getElementById("cmp-meta");
  const upd  = document.getElementById("cmp-updated");

  meta.textContent = `${game} — ${platform}`;

  if (!rows.length) {
    tb.innerHTML = '<tr><td colspan="5"><div class="empty"><i class="ti ti-currency-dollar-off"></i>No price data</div></td></tr>';
    upd.textContent = "";
    return;
  }

  const minPrice = Math.min(...rows.map(r => r.price));

  tb.innerHTML = rows.map(r => {
    const cls  = r.price === minPrice ? "price-good" : (r.price - minPrice <= 5 ? "price-mid" : "price-bad");
    const disc = r.discount ? `-${r.discount}%` : "—";
    return `<tr>
      <td>${r.store}</td>
      <td class="${cls}">${formatMoney(r.price)}</td>
      <td>${disc}</td>
      <td>${r.region}</td>
      <td><a href="${r.url}" target="_blank" rel="noopener">Open</a></td>
    </tr>`;
  }).join("");

  const last = rows.reduce((a, b) => a.lastUpdated > b.lastUpdated ? a : b).lastUpdated;
  upd.textContent = `Last updated: ${last.toLocaleString()}`;
}

function refreshPrices() {
  const { game, platform } = currentCompare;
  if (!game || !platform) return;

  ensurePriceData(game, platform);
  const rows = priceCache[game][platform];
  const rand = (min, max) => Math.round((Math.random() * (max - min) + min) * 100) / 100;

  rows.forEach(r => {
    const delta    = rand(-5, 5);
    const newPrice = Math.max(4.99, r.price + delta);
    r.price        = Number(newPrice.toFixed(2));
    r.discount     = [0, 10, 15, 20, 30][Math.floor(Math.random() * 5)];
    r.lastUpdated  = new Date();
  });

  renderCompare();
  toast("Prices refreshed");
}

// ===== Init =====
renderGames();
updateStats();
