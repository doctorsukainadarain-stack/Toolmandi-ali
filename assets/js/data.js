/*
 * Toolmandi — catalog seed data
 * --------------------------------------------------------------------------
 * Categories mirror the real g2g.com taxonomy (Top-Ups, Gift Cards, Game
 * Accounts, In-Game Items, Boosting). Prices are REPRESENTATIVE market-typical
 * values converted to Pakistani Rupees (PKR) — this is a demo catalog, not a
 * live price feed. Conversion baseline used: 1 USD ≈ Rs 278.
 *
 * Edit/extend this file to add or update products — app.js renders from it.
 */

const USD_TO_PKR = 278;
const pkr = (usd) => Math.round((usd * USD_TO_PKR) / 5) * 5; // round to nearest 5

const CATEGORIES = [
  { id: "topup",    name: "Game Top-Ups",   icon: "🎮", blurb: "Instant in-game currency & credits", accent: "#7c3aed" },
  { id: "giftcard", name: "Gift Cards",     icon: "🎁", blurb: "Store credit for every platform",     accent: "#06b6d4" },
  { id: "account",  name: "Game Accounts",  icon: "👤", blurb: "Ranked & loaded starter accounts",    accent: "#f59e0b" },
  { id: "items",    name: "In-Game Items",  icon: "🗡️", blurb: "Skins, weapons & rare cosmetics",      accent: "#ef4444" },
  { id: "boost",    name: "Boosting",       icon: "🚀", blurb: "Rank boosting & pro coaching",         accent: "#22c55e" },
];

/* Each product:
 *  id, cat, title, variant, listUSD (typical retail), seller, rating(0-5),
 *  reviews, delivery, stock, tag (optional badge)
 * "price" (PKR) and "wasPrice" (PKR) are derived below from listUSD + discount.
 */
const RAW_PRODUCTS = [
  // ---- Game Top-Ups -------------------------------------------------------
  { cat: "topup", title: "PUBG Mobile UC", variant: "660 UC", listUSD: 9.99, disc: 0.18, seller: "KhanGaming", rating: 4.9, reviews: 12840, delivery: "Instant", stock: 540, tag: "Bestseller" },
  { cat: "topup", title: "PUBG Mobile UC", variant: "1800 UC", listUSD: 24.99, disc: 0.21, seller: "KhanGaming", rating: 4.9, reviews: 9120, delivery: "Instant", stock: 320 },
  { cat: "topup", title: "Free Fire Diamonds", variant: "1080 Diamonds", listUSD: 9.99, disc: 0.20, seller: "LahoreTopUp", rating: 4.8, reviews: 7430, delivery: "Instant", stock: 410, tag: "Hot" },
  { cat: "topup", title: "Mobile Legends Diamonds", variant: "565 Diamonds", listUSD: 9.99, disc: 0.17, seller: "MLBBStore", rating: 4.7, reviews: 5210, delivery: "5 min", stock: 260 },
  { cat: "topup", title: "Call of Duty Mobile CP", variant: "880 CP", listUSD: 9.99, disc: 0.16, seller: "CODmobilePK", rating: 4.8, reviews: 4380, delivery: "Instant", stock: 190 },
  { cat: "topup", title: "Genshin Impact Genesis Crystals", variant: "980 Crystals", listUSD: 14.99, disc: 0.14, seller: "TeyvatTopUp", rating: 4.9, reviews: 6210, delivery: "10 min", stock: 150 },
  { cat: "topup", title: "Valorant Points", variant: "1000 VP", listUSD: 9.99, disc: 0.15, seller: "RadiantStore", rating: 4.8, reviews: 3890, delivery: "Instant", stock: 230 },
  { cat: "topup", title: "Roblox Robux", variant: "800 Robux", listUSD: 9.99, disc: 0.19, seller: "RobuxBazaar", rating: 4.7, reviews: 8120, delivery: "Instant", stock: 600, tag: "Cheapest" },
  { cat: "topup", title: "Steam Wallet Top-Up", variant: "$10 Credit", listUSD: 10.0, disc: 0.08, seller: "SteamHubPK", rating: 4.9, reviews: 15400, delivery: "Instant", stock: 480 },
  { cat: "topup", title: "League of Legends RP", variant: "1380 RP", listUSD: 9.99, disc: 0.13, seller: "RiftStore", rating: 4.8, reviews: 2940, delivery: "5 min", stock: 170 },

  // ---- Gift Cards ---------------------------------------------------------
  { cat: "giftcard", title: "Google Play Gift Card", variant: "$10", listUSD: 10.0, disc: 0.07, seller: "GiftMandi", rating: 4.9, reviews: 20100, delivery: "Instant", stock: 720, tag: "Bestseller" },
  { cat: "giftcard", title: "iTunes / Apple Gift Card", variant: "$15", listUSD: 15.0, disc: 0.06, seller: "AppleCardsPK", rating: 4.9, reviews: 11200, delivery: "Instant", stock: 350 },
  { cat: "giftcard", title: "Steam Gift Card", variant: "$20", listUSD: 20.0, disc: 0.05, seller: "SteamHubPK", rating: 4.9, reviews: 18700, delivery: "Instant", stock: 410 },
  { cat: "giftcard", title: "PlayStation Store Card", variant: "$25", listUSD: 25.0, disc: 0.06, seller: "PSNbazaar", rating: 4.8, reviews: 6600, delivery: "Instant", stock: 220 },
  { cat: "giftcard", title: "Xbox Gift Card", variant: "$15", listUSD: 15.0, disc: 0.07, seller: "XboxMandi", rating: 4.8, reviews: 5400, delivery: "Instant", stock: 260 },
  { cat: "giftcard", title: "Razer Gold", variant: "$10", listUSD: 10.0, disc: 0.10, seller: "RazerPK", rating: 4.7, reviews: 4100, delivery: "Instant", stock: 300, tag: "Hot" },
  { cat: "giftcard", title: "Amazon Gift Card", variant: "$25", listUSD: 25.0, disc: 0.05, seller: "PrimeMandi", rating: 4.9, reviews: 9300, delivery: "Instant", stock: 180 },
  { cat: "giftcard", title: "Netflix Gift Card", variant: "$15", listUSD: 15.0, disc: 0.06, seller: "StreamMandi", rating: 4.8, reviews: 3200, delivery: "Instant", stock: 140 },

  // ---- Game Accounts ------------------------------------------------------
  { cat: "account", title: "PUBG Mobile Account", variant: "Conqueror • 30+ Skins", listUSD: 49.99, disc: 0.30, seller: "ProAccsPK", rating: 4.6, reviews: 1240, delivery: "30 min", stock: 8, tag: "Rare" },
  { cat: "account", title: "Valorant Account", variant: "Immortal • Full Agents", listUSD: 39.99, disc: 0.28, seller: "RadiantStore", rating: 4.7, reviews: 980, delivery: "1 hour", stock: 12 },
  { cat: "account", title: "Genshin Impact Account", variant: "AR55 • 8x 5-Star", listUSD: 59.99, disc: 0.25, seller: "TeyvatTopUp", rating: 4.8, reviews: 760, delivery: "1 hour", stock: 5, tag: "Loaded" },
  { cat: "account", title: "Clash of Clans Account", variant: "TH15 • Maxed", listUSD: 34.99, disc: 0.27, seller: "ClashMandi", rating: 4.6, reviews: 1530, delivery: "30 min", stock: 9 },
  { cat: "account", title: "Free Fire Account", variant: "Grandmaster • Bundles", listUSD: 24.99, disc: 0.32, seller: "LahoreTopUp", rating: 4.5, reviews: 2210, delivery: "30 min", stock: 15 },

  // ---- In-Game Items ------------------------------------------------------
  { cat: "items", title: "CS2 Skin — AK-47 Redline", variant: "Field-Tested", listUSD: 12.5, disc: 0.12, seller: "SkinSouq", rating: 4.8, reviews: 3300, delivery: "10 min", stock: 26 },
  { cat: "items", title: "CS2 Knife — Karambit", variant: "Doppler", listUSD: 89.0, disc: 0.10, seller: "SkinSouq", rating: 4.9, reviews: 1120, delivery: "15 min", stock: 4, tag: "Premium" },
  { cat: "items", title: "Dota 2 Arcana", variant: "Pudge Feast", listUSD: 28.0, disc: 0.14, seller: "AncientMarket", rating: 4.7, reviews: 640, delivery: "10 min", stock: 18 },
  { cat: "items", title: "Rust Skin Bundle", variant: "5 Items", listUSD: 9.99, disc: 0.20, seller: "RustBazaar", rating: 4.6, reviews: 880, delivery: "10 min", stock: 40, tag: "Deal" },
  { cat: "items", title: "Fortnite V-Bucks Item", variant: "Rare Skin", listUSD: 15.0, disc: 0.13, seller: "BattleBus", rating: 4.7, reviews: 1500, delivery: "Instant", stock: 33 },

  // ---- Boosting -----------------------------------------------------------
  { cat: "boost", title: "Valorant Rank Boost", variant: "Bronze → Diamond", listUSD: 44.99, disc: 0.22, seller: "BoostKingsPK", rating: 4.8, reviews: 720, delivery: "1-3 days", stock: 25 },
  { cat: "boost", title: "League of Legends Boost", variant: "10 Win Net", listUSD: 29.99, disc: 0.18, seller: "RiftCoaches", rating: 4.7, reviews: 540, delivery: "1-2 days", stock: 30 },
  { cat: "boost", title: "CS2 Premier Boost", variant: "+5000 Rating", listUSD: 34.99, disc: 0.20, seller: "AimLabsPK", rating: 4.8, reviews: 410, delivery: "2-3 days", stock: 20, tag: "Pro" },
  { cat: "boost", title: "PUBG Mobile Tier Push", variant: "Crown → Ace", listUSD: 19.99, disc: 0.25, seller: "KhanGaming", rating: 4.6, reviews: 1330, delivery: "1-2 days", stock: 28, tag: "Popular" },
  { cat: "boost", title: "Genshin Abyss Clear", variant: "Spiral Abyss 36★", listUSD: 24.99, disc: 0.16, seller: "TeyvatCoach", rating: 4.9, reviews: 280, delivery: "1 day", stock: 14 },
];

const PRODUCTS = RAW_PRODUCTS.map((p, i) => {
  const price = pkr(p.listUSD * (1 - p.disc));
  const wasPrice = pkr(p.listUSD);
  return {
    id: `tm-${String(i + 1).padStart(3, "0")}`,
    ...p,
    price,
    wasPrice,
    discountPct: Math.round(p.disc * 100),
  };
});

// Expose to the rest of the app
window.TOOLMANDI = { CATEGORIES, PRODUCTS, USD_TO_PKR };
