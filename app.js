/* Sổ Địa Điểm — tổng hợp mục đã lưu từ Google Maps theo Vùng › Quận › Khu, loại địa điểm và mức giá (tính từ thực đơn).
   Dữ liệu chỉ nằm trong trình duyệt (localStorage); có sao lưu / khôi phục ra tệp .json. */
(() => {
"use strict";
const LS = "sodiadiem.v1";
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (v === "" || v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const fold = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const cmpVi = (a, b) => a.localeCompare(b, "vi", { numeric: true, sensitivity: "base" });
const LEVELS = ["Vùng", "Quận", "Phường"];
const FIELDS = ["region", "district", "area"];
const NONE = ["Chưa phân vùng", "Chưa rõ quận", "Chưa rõ phường"];
const PALETTE = ["#bfc4ff", "#b2f9e7", "#f4adcf", "#fff3a3", "#f3c8ff", "#a9dcff", "#ffc9b5", "#cdf5b0", "#d7c7ff", "#ffb8d2"];

const I = {
  pin: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  chev: '<svg class="i chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  trash: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  up: '<svg class="i" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  map: '<svg class="i" viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg>',
  wand: '<svg class="i" viewBox="0 0 24 24"><path d="M15 4V2M15 10V8M11 6h2M17 6h2M4 20L14 10"/></svg>',
  tag: '<svg class="i" viewBox="0 0 24 24"><path d="M20 12l-8 8-9-9V3h8l9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  menu: '<svg class="i" viewBox="0 0 24 24"><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/></svg>',
  cam: '<svg class="i" viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  cloud: '<svg class="i" viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/></svg>',
  sync: '<svg class="i" viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.5L20 16M20 20v-4h-4"/></svg>',
  img: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  dir: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2l10 10-10 10L2 12z"/><path d="M9 13v-2h5V8.5l3 3-3 3V13z"/></svg>',
  logo: '<svg class="i" viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z"/><path d="M12 15s-3-2.6-3-5a3 3 0 0 1 6 0c0 2.4-3 5-3 5z"/></svg>',
};

/* ---------- loại địa điểm ---------- */
const CATS = [
  { g: "food", name: "Đồ ăn", icon: "🍽️", items: [["viet", "🍜", "Quán Việt"], ["han", "🥘", "Hàn Quốc"], ["nhat", "🍣", "Nhật Bản"], ["trung", "🥟", "Trung Hoa"], ["thai", "🌶️", "Thái"], ["au", "🍝", "Âu – Mỹ"], ["haisan", "🦐", "Hải sản"], ["chay", "🥗", "Chay"], ["anvat", "🍢", "Ăn vặt"], ["an_khac", "🍽️", "Đồ ăn khác"]] },
  { g: "drink", name: "Đồ uống", icon: "🥤", items: [["cafe", "☕", "Cà phê"], ["tra", "🧋", "Trà – trà sữa"], ["kem", "🍨", "Kem – chè – bánh ngọt"], ["bar", "🍸", "Bar – pub"], ["uong_khac", "🥤", "Đồ uống khác"]] },
  { g: "fun", name: "Vui chơi", icon: "🎡", items: [["khuvuichoi", "🎡", "Khu vui chơi"], ["thamquan", "🏛️", "Tham quan – di tích"], ["thiennhien", "🌿", "Thiên nhiên – cảnh đẹp"], ["giaitri", "🎤", "Giải trí"], ["muasam", "🛍️", "Mua sắm"]] },
  { g: "misc", name: "Khác", icon: "📍", items: [["luutru", "🏨", "Lưu trú"], ["khac", "📍", "Khác"]] },
];
const CAT = {}, CAT_ORDER = [];
for (const G of CATS) for (const [id, icon, name] of G.items) { CAT[id] = { id, icon, name, g: G.g }; CAT_ORDER.push(id); }
const GROUP = Object.fromEntries(CATS.map(G => [G.g, G]));
const NOCAT = { icon: "❔", name: "Chưa phân loại" };
const catInfo = id => CAT[id] || NOCAT;
function catMatch(p, c) {
  if (!c) return true;
  if (c === "_none") return !CAT[p.cat];
  if (GROUP[c]) return !!CAT[p.cat] && CAT[p.cat].g === c;
  return p.cat === c;
}
/* Tự đoán loại từ tên + ghi chú (từ khóa; quy tắc trên được ưu tiên) */
const CAT_RULES = [
  ["kem", [" kem ", "gelato", "ice cream", " chè ", "bingsu", "bánh ngọt", "bakery", "dessert", "tiramisu", "bánh flan", "sữa chua", "yogurt", "tàu hũ", "donut", "cake"]],
  ["cafe", ["cà phê", "cafe", "café", "coffee", "caphe", "ca phe", "espresso", "highlands", "starbucks"]],
  ["tra", ["trà sữa", "tra sua", "milk tea", " tea ", "phúc long", "gong cha", "koi thé", "tocotoco", " trà "]],
  ["bar", [" bar ", " pub ", "beer", " bia ", "cocktail", "rooftop", "lounge", "wine", "brewing"]],
  ["han", ["hàn quốc", "han quoc", "korea", "kimchi", "tokbokki", "tteok", "bibimbap", "gogi", "seoul", "kimbap", "samgyeop", "busan", "k bbq"]],
  ["nhat", [" nhật ", "nhật bản", "japan", "sushi", "sashimi", "ramen", "udon", "izakaya", "takoyaki", "tokyo", "omakase", "yakiniku", "katsu", "osaka", "tempura"]],
  ["trung", ["dim sum", "dimsum", "trung hoa", "hồng kông", "hong kong", "há cảo", "sủi cảo", "vằn thắn", "tứ xuyên", "quảng đông", "haidilao", "mala"]],
  ["thai", [" thái ", " thai ", "tom yum", "tomyum", "bangkok"]],
  ["chay", [" chay ", "vegan", "vegetarian"]],
  ["haisan", ["hải sản", "hai san", "seafood", " ốc ", " cua ", " ghẹ ", "tôm hùm", " hàu "]],
  ["au", ["pizza", "pasta", "steak", "burger", "bistro", "italian", "french", " ý ", "brunch", "beefsteak", "bò bít tết"]],
  ["anvat", ["ăn vặt", "an vat", "bánh tráng", " xiên ", "snack", "bột chiên", "hột vịt lộn", "gỏi cuốn"]],
  ["viet", ["phở", " bún ", "cơm", "bánh mì", "bánh xèo", "hủ tiếu", "mì quảng", "bánh căn", "chả cá", "cao lầu", "bánh cuốn", "bánh canh", " lẩu ", "nướng", "cháo", " xôi ", " gỏi ", " nem ", "bò kho", "bánh bèo", "miến", "bún chả", "bún bò"]],
  ["khuvuichoi", ["khu vui chơi", "công viên", "cong vien", " park ", "đầm sen", "suối tiên", "vinpearl", "sun world", "vinwonders", "thảo cầm viên", " zoo ", "aquarium", "thủy cung", "bà nà", "hills"]],
  ["thamquan", ["bảo tàng", "museum", "di tích", " chùa ", "nhà thờ", " đền ", " lăng ", "pagoda", "temple", "church", "cathedral", " dinh ", "thành cổ", "văn miếu", "chợ bến thành", "phố cổ", "nhà hát"]],
  ["thiennhien", [" hồ ", " núi ", " thác ", " biển ", " bãi ", " đồi ", " rừng ", " đảo ", " vịnh ", "beach", " lake ", "mountain", "falls", " đèo ", "thung lũng", "vườn", "đồng cỏ"]],
  ["giaitri", ["karaoke", "cinema", " cgv ", " rạp ", "bowling", "escape", "board game", " bida ", "billiard", " game ", " spa ", "massage", "lotte cinema"]],
  ["muasam", [" mall ", "plaza", "trung tâm thương mại", "vincom", "aeon", " chợ ", "market", " shop ", " store ", "siêu thị", "outlet"]],
  ["luutru", ["hotel", "khách sạn", "homestay", "hostel", "resort", "villa", "motel", "nhà nghỉ"]],
  ["an_khac", ["nhà hàng", "quán ăn", "restaurant", " quán ", " bếp ", "kitchen", "eatery", " food "]],
];
function guessCat(p) {
  const t = " " + String((p.name || "") + " " + (p.note || "")).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ") + " ";
  for (const [id, keys] of CAT_RULES) if (keys.some(k => t.includes(k))) return id;
  return "";
}
function catSelect(cur, name = "cat", auto = false) {
  return `<select name="${name}">${auto ? `<option value="">✨ Tự đoán theo tên</option>` : `<option value="" ${cur ? "" : "selected"}>${NOCAT.icon} ${NOCAT.name}</option>`}${CATS.map(G => `<optgroup label="${G.icon} ${G.name}">${G.items.map(([id, icon, n]) => `<option value="${id}" ${cur === id ? "selected" : ""}>${icon} ${n}</option>`).join("")}</optgroup>`).join("")}</select>`;
}

/* ---------- dữ liệu ---------- */
let db = { places: [], th: [50, 150, 300] };
function migrate(p) {
  if (!Array.isArray(p.menu)) p.menu = parseMenu(p.note);
  if (p.cat === undefined) p.cat = guessCat(p);
  if (!Array.isArray(p.lists)) p.lists = [];
  if (!Array.isArray(p.photos)) p.photos = [];
  if (p.lat == null) { const c = coordsFromText(p.name); if (c) Object.assign(p, c); }
  delete p.price;
  return p;
}
function load() {
  try {
    const j = JSON.parse(localStorage.getItem(LS) || "null");
    if (j && Array.isArray(j.places)) db = Object.assign({ places: [], th: [50, 150, 300] }, j);
  } catch (e) { /* trình duyệt chặn bộ nhớ: chạy tạm trong phiên */ }
  db.places.forEach(migrate);
  if (!db.del) db.del = {};
  takeSnap();
}
/* Mỗi lần lưu: so với ảnh chụp trước để biết quán nào vừa sửa / vừa xóa (phục vụ đồng bộ nhiều máy). */
let snap = new Map(), snapTh = "", snapLm = "";
const keyOf = p => { const { updatedAt, ...r } = p; return JSON.stringify(r); };
function takeSnap() { snap = new Map(db.places.map(p => [p.id, keyOf(p)])); snapTh = JSON.stringify(db.th); snapLm = JSON.stringify(db.lm || {}); }
function save(fromSync = false) {
  reclassAll();
  if (!fromSync) {
    const now = Date.now(), seen = new Set(); let ch = false;
    db.del = db.del || {};
    for (const p of db.places) { seen.add(p.id); if (snap.get(p.id) !== keyOf(p)) { p.updatedAt = Math.max(now, (p.updatedAt || 0) + 1); ch = true; } }
    for (const id of snap.keys()) if (!seen.has(id)) { db.del[id] = now; ch = true; }
    if (JSON.stringify(db.th) !== snapTh) { db.thAt = now; ch = true; }
    if (JSON.stringify(db.lm || {}) !== snapLm) { db.lmAt = now; ch = true; }
    if (ch) { db.dirty = true; scheduleSync(); }
  }
  takeSnap();
  try { localStorage.setItem(LS, JSON.stringify(db)); }
  catch (e) { toast("Không lưu được vào trình duyệt — hãy tải bản sao lưu (Cài đặt)."); }
}
const byId = id => db.places.find(p => p.id === id);

/* ---------- thực đơn & mức giá ---------- */
const fmtK = n => n >= 1000 ? String(+(n / 1000).toFixed(1)).replace(".", ",") + "tr" : String(+n.toFixed(0)) + "k";
function tiers() {
  const [a, b, c] = db.th;
  return [
    { id: 0, sym: "—", name: "Chưa có thực đơn" },
    { id: 1, sym: "₫", name: "Dưới " + fmtK(a) },
    { id: 2, sym: "₫₫", name: fmtK(a) + " – " + fmtK(b) },
    { id: 3, sym: "₫₫₫", name: fmtK(b) + " – " + fmtK(c) },
    { id: 4, sym: "₫₫₫₫", name: "Trên " + fmtK(c) },
  ];
}
const TIER_ORDER = [1, 2, 3, 4, 0];
const tierVar = t => `var(--t${t})`;
function tierOf(k) { const [a, b, c] = db.th; return k < a ? 1 : k < b ? 2 : k < c ? 3 : 4; }
/* Tìm số tiền đầu tiên trong một đoạn chữ: "50k", "120.000đ", "1tr2", "50-80k" → nghìn đồng */
function moneyIn(seg) {
  const s = String(seg).toLowerCase().replace(/(\d+)\s*tr\s*(\d)(?!\d)/g, "$1.$2tr");
  const re = /(\d+(?:[.,]\d+)*)\s*(?:(?:-|–|~|đến|tới)\s*(\d+(?:[.,]\d+)*))?\s*(đồng|nghìn|ngàn|triệu|vnđ|vnd|tr|k|đ)?(?![a-zà-ỹ])/g;
  const conv = x => /^\d{1,3}([.,]\d{3})+$/.test(x) ? +x.replace(/[.,]/g, "") : parseFloat(x.replace(",", "."));
  let m;
  while ((m = re.exec(s))) {
    const u = m[3] || "";
    const ks = [m[1], m[2]].filter(Boolean).map(conv).map(n => {
      if (u === "k" || u === "nghìn" || u === "ngàn") return n;
      if (u === "tr" || u === "triệu") return n * 1000;
      return n >= 1000 ? n / 1000 : null; // 120.000đ, 120000
    }).filter(k => k && k > 0 && k < 100000);
    if (ks.length) return { k: ks.reduce((a, b) => a + b, 0) / ks.length, start: m.index, end: m.index + m[0].length };
  }
  return null;
}
/* Ghi chú / thực đơn dán vào → các món có giá. "Phở bò 60k, trà đá 5k" → 2 món */
function parseMenu(text) {
  const items = [];
  for (let seg of String(text || "").split(/\n|;|,(?!\d{3})|\s[-–•|]\s|\.\s/)) {
    seg = seg.trim();
    if (!seg) continue;
    const m = moneyIn(seg);
    if (!m) continue;
    let name = (seg.slice(0, m.start) + " " + seg.slice(m.end))
      .replace(/(^|\s)\/\s*\S+/g, " ")
      .replace(/(^|\s)(khoảng|tầm|cỡ|chừng|tầm giá|giá chỉ|giá)(?=\s|$)/gi, " ")
      .replace(/\s+/g, " ").replace(/^[\s:~\-–=(),.*•]+|[\s:~\-–=(),.*•]+$/g, "").trim();
    if (!name || /^(người|1 người|suất)$/i.test(name)) name = "Giá tham khảo";
    items.push({ name: name[0].toUpperCase() + name.slice(1), price: Math.round(m.k * 10) / 10 });
  }
  return items;
}
function menuStats(p) {
  const v = (p.menu || []).map(i => +i.price).filter(x => x > 0);
  if (!v.length) {
    const g = p.gprice; // ước tính từ Google (nghìn đồng / người)
    if (g && g.max > 0) { const avg = (g.min + g.max) / 2; return { n: 0, est: true, avg, min: g.min, max: g.max, tier: tierOf(avg) }; }
    return { n: 0, tier: 0 };
  }
  const avg = v.reduce((a, b) => a + b, 0) / v.length;
  return { n: v.length, avg, min: Math.min(...v), max: Math.max(...v), tier: tierOf(avg) };
}
const ptier = p => menuStats(p).tier;
const rangeText = s => (!s.n && !s.est) ? "" : (s.est ? "~" : "") + (s.min === s.max ? fmtK(s.min) : fmtK(s.min) + "–" + fmtK(s.max));
function priceInput(v) {
  v = String(v || "").trim();
  if (!v) return 0;
  const m = moneyIn(/[a-zđ]/i.test(v) ? v : v + (/^\d{1,3}([.,]\d{3})+$|^\d{4,}$/.test(v) ? "" : "k"));
  return m ? Math.round(m.k * 10) / 10 : 0;
}

/* ---------- tách địa chỉ ---------- */
const COUNTRY = /^(vi[eệ]t\s?nam|vn|japan|nhật bản|korea|south korea|hàn quốc|thailand|thái lan|singapore|malaysia|indonesia|cambodia|campuchia|laos|lào|china|trung quốc|taiwan|đài loan|hong kong|hồng kông|united states|usa|france|pháp|australia|úc|philippines)$/i;
const WARD = /^(phường|xã|thị trấn|ward|commune|khu phố|ấp|thôn|p\.|tt\.|kp\.?)(?=[\s\d]|$)/i;
const DIST = /^(quận|huyện|thị xã|thành phố|tp\.?|district|q\.)(?=[\s\d]|$)/i;
const STREET = /^\d|^(số|lô|tầng|toà|tòa|hẻm|ngõ|ngách|kiệt|đường|đ\.)(?=[\s\d]|$)|\b(street|st\.?|road|rd\.?|avenue|lane|alley)$/i;
function normProvince(s) {
  s = String(s || "").replace(/\s*\d{4,6}(-\d+)?\s*$/, "").trim();
  if (!s) return "";
  if (VN) { const pi = provinceIn([s]); if (pi) return pi.p.n; }
  if (/h[oồ]\s*ch[ií]\s*minh|hcm|s[aà]i\s*g[oò]n/i.test(s)) return "TP. Hồ Chí Minh";
  if (/^(tp\.?\s*|thành phố\s*)?h[aà]\s*n[oộ]i$|^hanoi$/i.test(s)) return "Hà Nội";
  if (/đà nẵng|^da nang/i.test(s)) return "Đà Nẵng";
  if (/hải phòng|^hai phong/i.test(s)) return "Hải Phòng";
  if (/cần thơ|^can tho/i.test(s)) return "Cần Thơ";
  return s.replace(/^(thành phố|tỉnh|tp\.?)\s+/i, "").replace(/\s+(province|city)$/i, "").trim();
}
function normUnit(s) {
  s = String(s || "").trim().replace(/\s*\d{5,6}$/, "");
  let m;
  if ((m = s.match(/^district\s+(.+)$/i)) || (m = s.match(/^q\.?\s*(\d+)$/i))) return "Quận " + m[1];
  if ((m = s.match(/^(.+?)\s+district$/i))) return "Quận " + m[1];
  if ((m = s.match(/^ward\s+(.+)$/i)) || (m = s.match(/^p\.?\s*(\d+)$/i))) return "Phường " + m[1];
  if ((m = s.match(/^(.+?)\s+ward$/i))) return "Phường " + m[1];
  if ((m = s.match(/^tp\.?\s*(.+)$/i)) || (m = s.match(/^(.+?)\s+city$/i))) return "TP. " + m[1];
  return s;
}
function parseAddress(addr, cc) {
  const r = { region: "", district: "", area: "" };
  if (!addr) return r;
  let p = String(addr).split(/\s*,\s*/).map(x => x.trim()).filter(Boolean);
  const last = p[p.length - 1] || "";
  if (COUNTRY.test(last) || (cc && cc.toUpperCase() !== "VN" && p.length >= 2 && !/\d/.test(last))) p.pop();
  p = p.filter(x => !/^[\d\s-]{4,}$/.test(x));
  if (!p.length) return r;
  r.region = normProvince(p.pop());
  if (!p.length) return r;
  const d = p.pop();
  if (WARD.test(d)) { r.district = normUnit(d); return r; } // địa chỉ 2 cấp (Phường …, Tỉnh/TP …)
  if (STREET.test(d) && !DIST.test(d)) return r;
  r.district = normUnit(d);
  if (!p.length) return r;
  const a = p.pop();
  if (WARD.test(a) || !STREET.test(a)) r.area = normUnit(a);
  return r;
}
/* ---------- bản đồ hành chính Việt Nam: 63 tỉnh / 696 quận-huyện (ranh giới cũ, trước sáp nhập 7/2025)
   Quán có tọa độ → xếp đúng tỉnh + quận theo ranh giới; quán chỉ có địa chỉ → so tên (nhận cả Hanoi, Q.1, District 3, Saigon…). ---------- */
const ADMIN_V = 1;
let VN = null, VN_P = new Map(), VN_D = new Map();
const TYPE_W = /^(?:(?:thanh pho|tinh|province|city|quan|huyen|thi xa|district|dist|town|phuong|xa|thi tran|ward|commune|tp|tx|tt|q|p)\s+|(?:tp|tx|tt|q|p|dist)\.\s*)/;
const core = s => { let t = fold(s).replace(/\./g, ". ").replace(/[-–]/g, " ").replace(/\s+/g, " ").trim(), k;
  do { k = t; t = t.replace(TYPE_W, "").replace(/\s+(city|province|district|ward|commune|town)$/, "").trim(); } while (t !== k);
  return t.replace(/^[qp](\d+)$/, "$1").replace(/^0+(\d)/, "$1"); };
const D_TYPE = /^(quan|q\.?\s*\d|q\d|huyen|thi xa|tx\.?|thanh pho|tp\.?|district|dist\.?)/;
const W_TYPE = /^(phuong|p\.?\s*\d|p\d|xa|thi tran|tt\.?|ward|commune)/;
const P_ALIAS = { "79": ["hcm", "tphcm", "tp hcm", "ho chi minh", "saigon", "sai gon", "hochiminh", "ho chi minh city"], "01": ["hanoi", "ha noi", "hn"], "48": ["da nang", "danang"],
  "31": ["haiphong"], "92": ["cantho"], "46": ["thua thien hue", "thua thien - hue", "hue"], "77": ["ba ria vung tau", "brvt", "ba ria - vung tau", "vung tau"], "66": ["daklak", "dak lak", "daclac"], "67": ["dak nong", "daknong"] };
function decodeRing(a) { const r = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; r.push([x / 1e4, y / 1e4]); } return r; }
function setAdmin(raw) {
  VN = raw.map((p, i) => ({ c: p[0], n: p[1], o: i, bb: p[3], ds: p[4].map((d, j) => ({ c: d[0], n: d[1], o: j, bb: d[2], rings: d[3].map(decodeRing), ws: d[4], wc: d[4].map(core), k: core(d[1]) })), keys: [core(p[1]), core(p[2]), ...(P_ALIAS[p[0]] || [])] }));
  VN_P = new Map(VN.map(p => [p.n, p])); VN_D = new Map();
  for (const p of VN) for (const d of p.ds) { d.p = p; VN_D.set(p.n + "|" + d.n, d); }
}
async function loadAdmin() {
  if (VN) return true;
  try { const r = await fetch("vn-admin.json"); if (!r.ok) throw 0; setAdmin(await r.json()); return true; } catch (e) { return false; }
}
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const inBB = (x, y, b, m = 0) => b && x >= b[0] - m && x <= b[2] + m && y >= b[1] - m && y <= b[3] + m;
function districtAt(lat, lng) {
  if (!VN || lat == null) return null;
  for (const p of VN) if (inBB(lng, lat, p.bb)) for (const d of p.ds) if (inBB(lng, lat, d.bb) && d.rings.some(r => inRing(lng, lat, r))) return d;
  /* sát bờ biển / ranh giới (dữ liệu đã đơn giản hóa) → lấy quận gần nhất trong ~2 km */
  let best = null, bd = 0.02;
  for (const p of VN) if (inBB(lng, lat, p.bb, 0.02)) for (const d of p.ds) if (inBB(lng, lat, d.bb, 0.02)) for (const r of d.rings) for (const [x, y] of r) { const dd = Math.hypot(x - lng, (y - lat)); if (dd < bd) { bd = dd; best = d; } }
  return best;
}
function provinceIn(parts) {
  for (let i = parts.length - 1; i >= 0; i--) { const c = core(parts[i]); if (!c) continue; const p = VN.find(p => p.keys.includes(c) || p.keys.includes(c.replace(/\s/g, ""))); if (p) return { p, i }; }
  return null;
}
function districtIn(parts, prov, upto) {
  for (let i = upto - 1; i >= 0; i--) {
    const raw = parts[i], c = core(raw); if (!c) continue;
    const typed = D_TYPE.test(fold(raw).trim()) || /\b(district|city|town)$/.test(fold(raw).trim());
    if (/^\d+$/.test(c) && !typed) continue;           // "12" đứng một mình là số nhà
    if (W_TYPE.test(fold(raw).trim()) && !typed) continue;
    const pool = prov ? prov.ds : VN.flatMap(p => p.ds);
    const hit = pool.filter(d => d.k === c);
    if (hit.length === 1 || (hit.length > 1 && prov)) return { d: hit[0], i };
  }
  return null;
}
function wardIn(parts, ds, upto) {
  for (let i = upto - 1; i >= 0; i--) {
    const raw = parts[i], c = core(raw); if (!c) continue;
    if (/^\d+$/.test(c) && !W_TYPE.test(fold(raw).trim())) continue;
    if (STREET.test(raw) && !W_TYPE.test(fold(raw).trim())) continue;
    const hits = []; for (const d of ds) { const j = d.wc.indexOf(c); if (j >= 0) hits.push({ d, w: d.ws[j] }); }
    if (hits.length === 1) return hits[0];
  }
  return null;
}
const COUNTRY_VI = { japan: "Nhật Bản", korea: "Hàn Quốc", "south korea": "Hàn Quốc", thailand: "Thái Lan", singapore: "Singapore", malaysia: "Malaysia", indonesia: "Indonesia", cambodia: "Campuchia", laos: "Lào", china: "Trung Quốc", taiwan: "Đài Loan", "hong kong": "Hồng Kông", "united states": "Mỹ", usa: "Mỹ", france: "Pháp", australia: "Úc", philippines: "Philippines" };
/* Xếp một quán vào tỉnh › quận › phường. Trả về null nếu chưa đủ thông tin. */
function classify(p) {
  if (!VN) return null;
  const parts = String(p.address || "").split(/\s*,\s*/).map(x => x.trim()).filter(x => x && !/^[\d\s-]{4,}$/.test(x));
  const last = parts.length ? parts[parts.length - 1] : "";
  const foreign = COUNTRY.test(last) && !/vi[eệ]t\s?nam|^vn$/i.test(last);
  if (parts.length && /vi[eệ]t\s?nam|^vn$/i.test(last)) parts.pop();
  let d = foreign ? null : districtAt(p.lat, p.lng), prov = d ? d.p : null, upto = parts.length;
  if (!d && !foreign && !hasXY(p)) {                   // chỉ có địa chỉ chữ
    const pi = provinceIn(parts); if (pi) { prov = pi.p; upto = pi.i; }
    const di = districtIn(parts, prov, upto); if (di) { d = di.d; prov = d.p; upto = di.i; }
    if (!d && prov) { const w = wardIn(parts, prov.ds, upto); if (w) return { region: prov.n, district: w.d.n, area: w.w }; }
  }
  if (d) {
    const di = districtIn(parts, d.p, parts.length); const cut = di && di.d === d ? di.i : parts.length;
    const w = wardIn(parts, [d], cut);
    let area = w ? w.w : "";
    if (!area) { const wp = parts.slice(0, cut).reverse().find(x => W_TYPE.test(fold(x).trim())); if (wp) area = normUnit(wp).replace(/^(phường|xã|thị trấn|p\.)\s*/i, m => /^x/i.test(m) ? "Xã " : /^th/i.test(m) ? "TT. " : "Phường "); }
    return { region: d.p.n, district: d.n, area };
  }
  if (prov) return { region: prov.n, district: "", area: "" };
  if (foreign) { const r = parseAddress(p.address); return { region: COUNTRY_VI[fold(last)] || last, district: r.region && r.region !== last ? r.region : "", area: "" }; }
  if (hasXY(p) && !(p.lat > 8 && p.lat < 23.6 && p.lng > 102 && p.lng < 110)) return { region: "Nước ngoài", district: "", area: "" };
  return null;
}
const locSig = p => [hasXY(p) ? p.lat.toFixed(5) + "," + p.lng.toFixed(5) : "", p.address || "", ADMIN_V].join("|");
/* xếp lại các quán có tọa độ/địa chỉ đổi từ lần trước (bỏ qua quán bạn đã tự gán vị trí) */
function reclassAll(force = false) {
  if (!VN) return 0;
  let n = 0;
  for (const p of db.places) {
    if (p.lk === "m" && !force) continue;
    const s = locSig(p); if (!force && p.lk === s) continue;
    const r = classify(p);
    if (r) { for (const f of FIELDS) p[f] = r[f] || ""; n++; }
    else if (p.region && !VN_P.has(p.region)) { for (const f of FIELDS) p[f] = ""; }  // vùng rác (tên quán, số nhà…) → về “Chưa phân vùng”
    p.lk = s;
  }
  return n;
}
/* thứ tự theo bản đồ: tỉnh theo mã hành chính (Bắc → Nam), quận theo mã trong tỉnh */
const MIEN = c => c <= 37 ? "Miền Bắc" : c <= 60 ? "Miền Trung" : c <= 68 ? "Tây Nguyên" : "Miền Nam";
function regionRank(name) { const p = VN_P.get(name); return p ? p.o : 1000; }
/* trong tỉnh: Quận 1, 3, 7… → quận tên chữ → TP. / TX. → Huyện; trong quận: Phường → Thị trấn → Xã (cùng nhóm thì theo ABC, số tăng dần) */
const unitRank = n => /^Quận \d/.test(n) ? 0 : /^Quận /.test(n) ? 1 : /^TP\. /.test(n) ? 2 : /^TX\. /.test(n) ? 3 : /^Huyện /.test(n) ? 4 : /^Phường /.test(n) ? 0 : /^TT\. /.test(n) ? 1 : /^Xã /.test(n) ? 2 : 9;
function districtRank(region, name) { return VN_D.has(region + "|" + name) ? unitRank(name) : 1000; }
function wardRank(region, district, name) { return unitRank(name); }
function coordsFromUrl(u) {
  if (!u) return null;
  const m = u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/[?&](?:q|query|ll|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  return m ? { lat: +m[1], lng: +m[2] } : null;
}
/* Google cho lưu cả ảnh, bài viết, trang web vào "Đã lưu" — chỉ giữ mục có link Google Maps */
const isPlaceUrl = u => /(^|\/\/)(www\.)?google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|[?&]cid=\d/i.test(u || "");
const notPlace = p => !!p.url && !isPlaceUrl(p.url) && p.src !== "demo" && p.src !== "manual";
/* tên kiểu 10°36'16.8"N 106°40'48.9"E (ghim tọa độ) → lat/lng */
function coordsFromText(t) {
  const m = String(t || "").match(/(\d+(?:\.\d+)?)°\s*(\d+(?:\.\d+)?)['′]\s*(\d+(?:\.\d+)?)["″]?\s*([NS])[\s,]+(\d+(?:\.\d+)?)°\s*(\d+(?:\.\d+)?)['′]\s*(\d+(?:\.\d+)?)["″]?\s*([EW])/i);
  if (m) { const d = (a, b, c, h) => (+a + b / 60 + c / 3600) * (/[SW]/i.test(h) ? -1 : 1); return { lat: d(m[1], m[2], m[3], m[4]), lng: d(m[5], m[6], m[7], m[8]) }; }
  const n = String(t || "").trim().match(/^(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})$/);
  return n ? { lat: +n[1], lng: +n[2] } : null;
}
function nameFromUrl(u) {
  const m = String(u || "").match(/\/maps\/place\/([^/@?]+)/);
  if (!m) return "";
  try { return decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { return m[1].replace(/\+/g, " "); }
}
function mapLink(p) {
  if (p.url) return p.url;
  if (p.lat != null) return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([p.name, p.address].filter(Boolean).join(" "));
}

/* ---------- nhập dữ liệu ---------- */
const LIST_VI = { "want to go": "Muốn đến", "favorites": "Yêu thích", "favourites": "Yêu thích", "favorite places": "Yêu thích", "favourite places": "Yêu thích", "starred places": "Đã gắn sao", "saved places": "Đã gắn sao", "travel plans": "Kế hoạch du lịch", "labeled places": "Có nhãn", "labelled places": "Có nhãn" };
const listName = fname => { const b = fname.split("/").pop().replace(/\.(csv|json|geojson)$/i, "").trim(); return LIST_VI[b.toLowerCase()] || b; };
const dist2 = (a, b) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos(a.lat * Math.PI / 180));
function findExisting(raw) {
  const nu = (raw.url || "").replace(/^https?:\/\/(www\.)?/, "");
  if (nu && !/\/maps\/search\//.test(nu)) {
    const hit = db.places.find(p => p.url && p.url.replace(/^https?:\/\/(www\.)?/, "") === nu);
    if (hit) return hit;
  }
  const fn = fold(raw.name).trim();
  if (!fn) return null;
  return db.places.find(p => fold(p.name).trim() === fn && (p.lat == null || raw.lat == null || dist2(p, raw) < 0.002)) || null;
}
function upsert(raw, list, out) {
  const note = [raw.note, raw.comment].filter(Boolean).join(" — ");
  const ex = findExisting(raw);
  if (ex) {
    if (list && !ex.lists.includes(list)) ex.lists.push(list);
    if (!ex.address && raw.address) ex.address = raw.address;
    if (ex.lat == null && raw.lat != null) { ex.lat = raw.lat; ex.lng = raw.lng; }
    if (!ex.url && raw.url) ex.url = raw.url;
    if (note && !(ex.note || "").includes(note)) ex.note = [ex.note, note].filter(Boolean).join("\n");
    if (!ex.region && ex.address) Object.assign(ex, parseAddress(ex.address, raw.cc));
    if (!ex.menu.length) ex.menu = raw.menu && raw.menu.length ? raw.menu : parseMenu(ex.note);
    if (!ex.cat) ex.cat = raw.cat || guessCat(ex);
    ex.updatedAt = Date.now();
    out.upd++;
    return ex;
  }
  const loc = raw.loc || parseAddress(raw.address, raw.cc);
  const p = {
    id: uid(), name: raw.name || "Địa điểm không tên", address: raw.address || "", note,
    url: raw.url || "", lat: raw.lat ?? null, lng: raw.lng ?? null,
    lists: list ? [list] : [], region: loc.region || "", district: loc.district || "", area: loc.area || "",
    menu: raw.menu && raw.menu.length ? raw.menu : parseMenu(note), cat: "",
    addedAt: Date.now(), updatedAt: Date.now(), src: raw.src || "import",
  };
  p.cat = raw.cat || guessCat(p);
  db.places.push(p);
  out.add++;
  return p;
}
function parseCSV(t) {
  t = t.replace(/^﻿/, "");
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
function ingestCSV(text, fname, out) {
  const rows = parseCSV(text);
  if (!rows.length) return;
  const h = rows[0].map(x => fold(x).trim());
  const col = re => h.findIndex(x => re.test(x));
  const ci = { title: col(/^(title|tieu de|ten)$/), note: col(/^(note|ghi chu)$/), url: col(/^(url|link|duong lien ket)$/), comment: col(/^(comment|binh luan|nhan xet)$/), addr: col(/^(address|dia chi)$/) };
  if (ci.title < 0 && ci.url < 0) throw new Error("không thấy cột Title/URL — có phải danh sách Google Maps?");
  const list = listName(fname);
  out.files++;
  for (const r of rows.slice(1)) {
    const g = i => (i >= 0 ? (r[i] || "").trim() : "");
    const url = g(ci.url), title = g(ci.title);
    if (!url && !title) continue;
    if (url && !isPlaceUrl(url)) { out.skip = (out.skip || 0) + 1; continue; }
    const c = coordsFromUrl(url) || coordsFromText(title) || {};
    upsert({ name: title || nameFromUrl(url), url, note: g(ci.note), comment: g(ci.comment), address: g(ci.addr), lat: c.lat ?? null, lng: c.lng ?? null }, list, out);
  }
}
function ingestJSON(text, fname, out) {
  const j = JSON.parse(text);
  if (j && j.app === "sodiadiem" && Array.isArray(j.places)) { // bản sao lưu của chính trang này
    out.files++;
    for (const p of j.places) {
      migrate(p);
      const i = db.places.findIndex(x => x.id === p.id);
      if (i >= 0) { db.places[i] = p; out.upd++; } else { db.places.push(p); out.add++; }
    }
    if (Array.isArray(j.th) && j.th.length === 3) db.th = j.th;
    return;
  }
  const feats = j && (j.features || (j.type === "Feature" ? [j] : null));
  if (!Array.isArray(feats)) throw new Error("không phải tệp địa điểm của Google Maps");
  out.files++;
  const list = /label|nhãn|nhan/i.test(fname) ? "Có nhãn" : "Đã gắn sao";
  for (const f of feats) {
    const pr = f.properties || {};
    const loc = pr.location || pr.Location || {};
    const c = f.geometry && f.geometry.coordinates;
    let lat = null, lng = null;
    if (Array.isArray(c) && (+c[0] || +c[1])) { lng = +c[0]; lat = +c[1]; }
    const geo = loc["Geo Coordinates"];
    if (lat == null && geo && +geo.Latitude) { lat = +geo.Latitude; lng = +geo.Longitude; }
    const url = pr.google_maps_url || pr["Google Maps URL"] || "";
    const address = loc.address || loc.Address || pr.address || "";
    let name = loc.name || loc["Business Name"] || pr.Title || pr.name || "";
    if (!name) name = nameFromUrl(url) || address.split(",")[0] || "";
    if (!name && !address && lat == null) continue;
    upsert({ name, address, url, lat, lng, cc: loc.country_code || loc["Country Code"] || "", comment: pr.Comment || pr.comment || "" }, list, out);
  }
}
function loadScript(src) {
  return new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("không tải được thư viện giải nén (cần mạng)")); document.head.appendChild(s); });
}
async function importZip(file, out) {
  if (!window.JSZip) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js");
  const zip = await window.JSZip.loadAsync(file);
  const entries = Object.values(zip.files).filter(e => !e.dir && /\.(csv|json|geojson)$/i.test(e.name));
  for (const e of entries) {
    try {
      const text = await e.async("string");
      if (/\.csv$/i.test(e.name)) ingestCSV(text, e.name, out);
      else {
        const t = text.trimStart();
        if (t.startsWith("{") && /"features"|"app"\s*:\s*"sodiadiem"/.test(t.slice(0, 4000))) ingestJSON(text, e.name, out);
      }
    } catch (err) { out.err.push(e.name.split("/").pop() + ": " + err.message); }
  }
}
async function importFiles(files) {
  const out = { add: 0, upd: 0, files: 0, err: [] };
  for (const f of files) {
    const n = f.name.toLowerCase();
    try {
      if (n.endsWith(".zip")) await importZip(f, out);
      else if (n.endsWith(".json") || n.endsWith(".geojson")) ingestJSON(await f.text(), f.name, out);
      else if (n.endsWith(".csv")) ingestCSV(await f.text(), f.name, out);
      else out.err.push(f.name + ": chỉ nhận .zip, .csv, .json");
    } catch (e) { out.err.push(f.name + ": " + e.message); }
  }
  save(); render();
  return out;
}

/* ---------- tìm vị trí qua OpenStreetMap (tùy chọn) ---------- */
async function lookup(p) {
  const base = "https://nominatim.openstreetmap.org/";
  const url = p.lat != null
    ? `${base}reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=vi&lat=${p.lat}&lon=${p.lng}`
    : `${base}search?format=jsonv2&addressdetails=1&limit=1&accept-language=vi&countrycodes=vn&q=` + encodeURIComponent([p.name, p.district, p.region].filter(Boolean).join(", "));
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error("OpenStreetMap trả lỗi " + r.status);
  let j = await r.json();
  if (Array.isArray(j)) j = j[0];
  if (!j || !j.address) return null;
  const a = j.address;
  const dRaw = a.city_district || a.county || a.district || a.suburb || a.town || "";
  const aRaw = a.quarter || a.neighbourhood || (dRaw !== a.suburb ? a.suburb : "") || a.village || "";
  return { lat: +j.lat, lng: +j.lon, address: j.display_name || "", region: normProvince(a.state || a.province || a.city || ""), district: normUnit(dRaw), area: normUnit(aRaw) };
}

/* ---------- định tuyến: #/v/<vùng>/<quận>/<khu>?p=<giá>&c=<loại>&l=<danh sách>&g=loai ---------- */
const st = { path: [], p: null, c: "", l: null, g: "gia", q: "", sel: null };
const encSeg = s => (s === "" ? "~" : encodeURIComponent(s));
const decSeg = s => (s === "~" ? "" : decodeURIComponent(s));
function readHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const seg = path.split("/").filter(x => x !== "");
  st.path = seg[0] === "v" ? seg.slice(1, 4).map(decSeg) : [];
  const sp = new URLSearchParams(qs || "");
  st.p = sp.has("p") ? +sp.get("p") : null;
  st.c = sp.get("c") || "";
  st.l = sp.get("l");
  st.g = ["loai", "gan", "map"].includes(sp.get("g")) ? sp.get("g") : "gia";
}
function hashFor(path, o = {}) {
  const v = Object.assign({ p: st.p, c: st.c, l: st.l, g: st.g }, o);
  const sp = new URLSearchParams();
  if (v.p != null) sp.set("p", v.p);
  if (v.c) sp.set("c", v.c);
  if (v.l) sp.set("l", v.l);
  if (v.g && v.g !== "gia") sp.set("g", v.g);
  const q = sp.toString();
  return "#/" + (path.length ? "v/" + path.map(encSeg).join("/") : "") + (q ? "?" + q : "");
}
function go(path, o) {
  const h = hashFor(path, o);
  if (location.hash === h) render(); else location.hash = h;
}
const up = () => go(st.path.slice(0, -1));

/* ---------- hiển thị ---------- */
const main = $("#main");
function colorFor(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return PALETTE[Math.abs(h) % PALETTE.length]; }
function initials(name) {
  const core = name.replace(/^(TP\.|Thành phố|Tỉnh|Quận|Huyện|Phường|Xã|Thị xã|Thị trấn)\s*/i, "").trim() || name;
  if (/^\d+\w?$/.test(core)) return core;
  const w = core.split(/\s+/).filter(x => /^\p{L}/u.test(x));
  return (w.length > 1 ? w.slice(0, 3).map(x => x[0]).join("") : core.slice(0, 2)).toUpperCase();
}
function inScope(p, path) { return path.every((v, i) => (p[FIELDS[i]] || "") === v); }
function priceCounts(list) { const c = [0, 0, 0, 0, 0]; for (const p of list) c[ptier(p)]++; return c; }
function barHtml(c) {
  const tot = c.reduce((a, b) => a + b, 0) || 1;
  return `<div class="bar" aria-hidden="true">${TIER_ORDER.filter(t => c[t]).map(t => `<i style="width:${(c[t] / tot) * 100}%;background:${tierVar(t)}"></i>`).join("")}</div>`;
}
/* lọc theo các bộ lọc đang bật; skip = bộ lọc bỏ qua (để đếm số trên chính thanh lọc đó) */
function filt(list, skip = "") {
  return list.filter(p => (skip === "p" || st.p == null || ptier(p) === st.p)
    && (skip === "c" || catMatch(p, st.c))
    && (skip === "l" || !st.l || (p.lists || []).includes(st.l)));
}
function crumbs() {
  const nav = $("#crumbs");
  let h = `<button class="brand${st.path.length ? "" : " cur"}" data-go="0"><span class="logo">${I.logo}</span><span class="bt">Sổ Địa Điểm</span></button>`;
  st.path.forEach((v, i) => { h += `<span class="sep">›</span><button data-go="${i + 1}" class="${i === st.path.length - 1 ? "cur" : ""}">${esc(v || NONE[i])}</button>`; });
  nav.innerHTML = h;
  $("#back").hidden = !st.path.length && !st.q;
  nav.scrollLeft = nav.scrollWidth;
  document.body.classList.toggle("deep", st.path.length > 0);
  document.body.classList.toggle("has-q", !!st.q);
  const bb = $("#bbar");
  if (bb) {
    $("[data-bb=back]", bb).disabled = !st.path.length && !st.q;
    $("[data-bb=select]", bb).setAttribute("aria-pressed", !!st.sel);
  }
}
function tabsHtml(scope) {
  const T = tiers();
  // loại
  const sc = filt(scope, "c");
  const gCount = g => sc.filter(p => catMatch(p, g)).length;
  let h = `<div class="tabs" role="toolbar" aria-label="Lọc theo loại"><button class="tab" data-c="" aria-pressed="${!st.c}">Mọi loại <span class="n">${sc.length}</span></button>`;
  const curG = GROUP[st.c] ? st.c : CAT[st.c] ? CAT[st.c].g : "";
  for (const G of CATS) { const n = gCount(G.g); if (n || curG === G.g) h += `<button class="tab" data-c="${G.g}" aria-pressed="${curG === G.g}"><span>${G.icon}</span>${G.name} <span class="n">${n}</span></button>`; }
  const nNone = gCount("_none");
  if (nNone || st.c === "_none") h += `<button class="tab" data-c="_none" aria-pressed="${st.c === "_none"}"><span>${NOCAT.icon}</span>${NOCAT.name} <span class="n">${nNone}</span></button>`;
  h += "</div>";
  if (curG) {
    h += `<div class="tabs sm" role="toolbar" aria-label="Loại chi tiết"><button class="tab" data-c="${curG}" aria-pressed="${st.c === curG}">Tất cả ${GROUP[curG].name.toLowerCase()}</button>`;
    for (const [id, icon, name] of GROUP[curG].items) { const n = gCount(id); if (n || st.c === id) h += `<button class="tab" data-c="${id}" aria-pressed="${st.c === id}">${icon} ${name} <span class="n">${n}</span></button>`; }
    h += "</div>";
  }
  // giá
  const sp = filt(scope, "p"), c = priceCounts(sp);
  h += `<div class="tabs" role="toolbar" aria-label="Lọc theo giá"><button class="tab" data-p="" aria-pressed="${st.p == null}">Mọi mức giá <span class="n">${sp.length}</span></button>`;
  for (const t of TIER_ORDER) h += `<button class="tab" data-p="${t}" aria-pressed="${st.p === t}" style="--tc:${tierVar(t)}" ${c[t] || st.p === t ? "" : "disabled"}><span class="sym">${T[t].sym}</span>${esc(T[t].name)} <span class="n">${c[t]}</span></button>`;
  h += "</div>";
  return `<div class="filters">${h}</div>`;
}
function rowHtml(p, level) {
  const T = tiers(), s = menuStats(p), ci = catInfo(p.cat);
  const parts = [];
  if (level < 3) for (let i = 2; i >= level; i--) if (p[FIELDS[i]]) parts.push(p[FIELDS[i]]);
  const sub = parts.length ? parts.join(" · ") : (p.address || "");
  const menuTxt = (p.menu || []).filter(i => i.price > 0).slice(0, 3).map(i => `${i.name} ${fmtK(+i.price)}`).join(" · ");
  const sel = st.sel && st.sel.has(p.id);
  return `<div class="row${sel ? " sel" : ""}" data-id="${p.id}">
    ${st.sel ? `<input type="checkbox" class="chk" data-chk="${p.id}" ${sel ? "checked" : ""} aria-label="Chọn ${esc(p.name)}">` : ""}
    ${coverPic(p) ? `<span class="thumb" title="${esc(ci.name)}"><img data-pic="${coverPic(p).id}" alt=""><i>${ci.icon}</i></span>` : `<span class="cat-ic" title="${esc(ci.name)}">${ci.icon}</span>`}
    <button class="main" data-open="${p.id}"><b>${esc(p.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${menuTxt ? `<small class="menu-l">${esc(menuTxt)}${s.n > 3 ? ` · +${s.n - 3} món` : ""}</small>` : p.note ? `<small class="note">${esc(p.note.split("\n")[0])}</small>` : ""}${p.lists && p.lists.length ? `<span class="lists">${p.lists.map(l => `<span>${esc(l)}</span>`).join("")}</span>` : ""}</button>
    <span class="price"><span class="tag" style="--tc:${tierVar(s.tier)}" title="${esc(T[s.tier].name)}">${T[s.tier].sym}</span>${s.n || s.est ? `<small>${esc(rangeText(s))}</small>` : ""}${travelChip(p)}</span>
    <a class="ic" href="${esc(mapLink(p))}" target="_blank" rel="noopener" title="Mở trong Google Maps" aria-label="Mở ${esc(p.name)} trong Google Maps">${I.pin}</a>
  </div>`;
}
const byPriceThenName = (a, b) => { const ta = ptier(a) || 9, tb = ptier(b) || 9; return ta - tb || (menuStats(a).avg || 0) - (menuStats(b).avg || 0) || cmpVi(a.name, b.name); };
function tierSections(list, level) {
  const T = tiers();
  const groups = TIER_ORDER.map(t => ({ t, items: list.filter(p => ptier(p) === t).sort((a, b) => cmpVi(a.name, b.name)) })).filter(g => g.items.length);
  if (!groups.length) return `<div class="empty">Không có địa điểm nào khớp bộ lọc.</div>`;
  return groups.map(g => `<details class="tier${g.t ? "" : " nomenu"}" open style="--tc:${tierVar(g.t)}">
    <summary>${I.chev}<span class="tag">${T[g.t].sym}</span><h3>${esc(T[g.t].name)}</h3>${g.t ? "" : `<span class="hint">mở quán để thêm thực đơn</span>`}<span class="n">${g.items.length}</span></summary>
    ${g.items.map(p => rowHtml(p, level)).join("")}
  </details>`).join("");
}
function typeSections(list, level) {
  const ids = [...CAT_ORDER, ""];
  const groups = ids.map(id => ({ id, items: list.filter(p => (CAT[p.cat] ? p.cat : "") === id).sort(byPriceThenName) })).filter(g => g.items.length);
  if (!groups.length) return `<div class="empty">Không có địa điểm nào khớp bộ lọc.</div>`;
  let lastG = null, h = "";
  for (const g of groups) {
    const ci = catInfo(g.id), G = CAT[g.id] ? CAT[g.id].g : "_none";
    if (G !== lastG) { h += `<div class="grp-h">${G === "_none" ? NOCAT.icon + " " + NOCAT.name : GROUP[G].icon + " " + GROUP[G].name}</div>`; lastG = G; }
    const noMenu = g.items.filter(p => !ptier(p)).length;
    h += `<details class="tier" open><summary>${I.chev}<span class="cat-ic">${ci.icon}</span><h3>${esc(ci.name)}</h3>${noMenu ? `<span class="hint">${noMenu} chưa có thực đơn</span>` : ""}<span class="n">${g.items.length}</span></summary>
      ${g.items.map(p => rowHtml(p, level)).join("")}</details>`;
  }
  return h;
}
function catSummary(items) {
  const m = new Map();
  for (const p of items) { const k = CAT[p.cat] ? p.cat : ""; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].filter(([k]) => k).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `<span title="${esc(CAT[k].name)}">${CAT[k].icon} ${n}</span>`).join("");
}
function childCards(scope, level) {
  const f = FIELDS[level];
  const map = new Map();
  for (const p of scope) { const k = p[f] || ""; if (!map.has(k)) map.set(k, []); map.get(k).push(p); }
  let keys = [...map.keys()];
  const rk = k => level === 0 ? regionRank(k) : level === 1 ? districtRank(st.path[0], k) : wardRank(st.path[0], st.path[1], k);
  keys.sort((a, b) => (a === "") - (b === "") || rk(a) - rk(b) || (level === 0 ? map.get(b).length - map.get(a).length : 0) || cmpVi(a, b));
  let lastM = "";
  return keys.map(k => {
    let hd = "";
    if (level === 0 && VN && keys.length > 3) { const P = VN_P.get(k), m = P ? MIEN(+P.c) : k ? "Nước ngoài & nơi khác" : ""; if (m && m !== lastM) { hd = `<div class="grp-h mien">${esc(m)}</div>`; lastM = m; } }
    const items = map.get(k);
    const subs = level < 2 ? new Set(items.map(p => p[FIELDS[level + 1]]).filter(Boolean)).size : 0;
    const name = k || NONE[level];
    const c = colorFor(name);
    const small = k ? (subs ? `${subs} ${LEVELS[level + 1].toLowerCase()} · ` : "") + `${items.length} địa điểm` : (level === 0 ? "Cần gán vùng / quận / phường" : `${items.length} địa điểm`);
    return hd + `<button class="nbc${k ? "" : " ghost"}" style="--c:${c}" data-child="${esc(encSeg(k))}">
      <span class="glyph">${k ? esc(initials(name)) : "?"}</span>
      <span class="cnt">${items.length}</span>
      <h3>${esc(name)}</h3><small>${esc(small)}</small><span class="cats">${catSummary(items)}</span>${barHtml(priceCounts(items))}
    </button>`;
  }).join("");
}
function render() { pendingMap = null; renderView(); hydratePics(main); if (pendingMap) drawMap(pendingMap); }
let pendingMap = null, leafletMap = null;
function mapSection(list) {
  pendingMap = list;
  const n = list.filter(hasXY).length;
  return `<div class="mapbox"><div id="map" class="map"></div><p class="hint">${n}/${list.length} địa điểm có tọa độ hiện trên bản đồ${n < list.length ? " — mục còn lại: dùng “Tìm địa chỉ tự động”" : ""}. Chạm ghim để xem quán.</p></div>`;
}
async function drawMap(list) {
  try {
    if (!window.L) {
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"; document.head.appendChild(css);
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js");
    }
    const el = $("#map"); if (!el) return;
    if (leafletMap) { leafletMap.remove(); leafletMap = null; }
    const pts = list.filter(hasXY);
    leafletMap = L.map(el, { zoomControl: true, attributionControl: true }).setView(pts.length ? [pts[0].lat, pts[0].lng] : [10.776, 106.7], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(leafletMap);
    const T = tiers();
    for (const p of pts) {
      const s = menuStats(p), ic = (p.lists || []).length ? catInfo(p.cat).icon : "📍";
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: "pinm", html: `<span><i>${ic}</i></span>`, iconSize: [34, 34], iconAnchor: [17, 34] }) })
        .addTo(leafletMap).bindPopup(`<b>${esc(p.name)}</b><br><small>${esc(p.address || [p.area, p.district].filter(Boolean).join(", "))}</small><br>${s.n ? T[s.tier].sym + " " + esc(rangeText(s)) + " · " : ""}${travel(p) ? fmtMin(travel(p).min) + " " + MODES[tmode][0] : ""}<br><button class="pill sm" data-open="${p.id}">Xem chi tiết</button>`);
    }
    if (origin) L.circleMarker([origin.lat, origin.lng], { radius: 8, color: "#6a6fe0", fillOpacity: .9 }).addTo(leafletMap).bindPopup(esc(origin.name));
    if (pts.length > 1) leafletMap.fitBounds(pts.map(p => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 16 });
  } catch (e) { const el = $("#map"); if (el) el.innerHTML = `<p class="hint" style="padding:16px">Không tải được bản đồ (${esc(e.message)}).</p>`; }
}
function renderView() {
  updateDatalists();
  crumbs();
  if (st.q) return renderSearch();
  const level = st.path.length;
  const scopeAll = db.places.filter(p => inScope(p, st.path));
  const scope = filt(scopeAll);
  let h = "";
  if (level === 0) {
    if (!db.places.length) { main.innerHTML = welcomeHtml(); renderSelbar(); return; }
    const regions = new Set(db.places.map(p => p.region).filter(Boolean)).size;
    const unsorted = db.places.filter(p => !p.region).length, noMenu = db.places.filter(p => !ptier(p)).length, noCat = db.places.filter(p => !CAT[p.cat]).length;
    if (st.l) h += `<section class="head"><div class="t"><span class="kicker">Danh sách</span><h1><span class="hic">${esc(listInfo(st.l).ic)}</span> ${esc(st.l)}</h1><p>${scopeAll.filter(p => (p.lists || []).includes(st.l)).length} địa điểm · chọn vùng → quận → phường</p></div><div class="acts" style="display:flex"><button class="pill" data-l="">${I.x}Tất cả danh sách</button></div></section>`;
    else h += `<section class="head"><div class="t"><span class="kicker">Sổ địa điểm</span><h1>Đã lưu</h1><p>${db.places.length} địa điểm · ${regions} vùng</p></div>
      <div class="acts"><button class="pill" data-act="select">${I.check}${st.sel ? "Thôi chọn" : "Chọn nhiều"}</button></div></section>
      ${listCards()}
      <div class="stats"><div class="stat"><b>${db.places.length}</b><small>địa điểm</small></div><div class="stat"><b>${regions}</b><small>vùng</small></div>
      ${unsorted ? `<button class="stat" data-child="~"><b>${unsorted}</b><small>chưa phân vùng ›</small></button>` : ""}
      ${noCat ? `<button class="stat" data-act="nocat"><b>${noCat}</b><small>chưa phân loại ›</small></button>` : ""}
      ${noMenu ? `<button class="stat" data-act="nomenu"><b>${noMenu}</b><small>chưa có thực đơn ›</small></button>` : ""}</div>`;
    const nofill = db.places.filter(p => !p.region && !notPlace(p)).length;
    const enrichable = cfg("placesApiKey") ? db.places.filter(p => !notPlace(p) && !p.genr).length : 0;
    if ((nofill || enrichable) && !st.l) h += `<div class="demo-note"><span>${enrichable ? `<b>${enrichable} quán chưa bổ sung từ Google</b> (địa chỉ, loại, mức giá, sao) — làm tự động, không cần nhập tay.` : `<b>${nofill} địa điểm chưa có vùng / quận / phường</b> (danh sách Google thường không kèm địa chỉ).`}</span><button class="pill primary" data-act="fill">${I.wand}${enrichable ? "Tự động bổ sung" : "Tìm địa chỉ tự động"}</button></div>`;
    const junk = db.places.filter(notPlace).length;
    if (junk) h += `<div class="demo-note"><span><b>${junk} mục không phải địa điểm</b> (ảnh, bài viết, trang web bạn lưu từ Google) bị nhập lẫn vào.</span><button class="pill danger" data-act="deljunk">${I.trash}Xóa ${junk} mục này</button></div>`;
    if (db.places.some(p => p.src === "demo")) h += `<div class="demo-note"><span>Đang có <b>dữ liệu mẫu</b> để xem thử. Nhập dữ liệu thật từ Google Maps rồi xóa mẫu đi.</span><button class="pill" data-act="cleardemo">${I.trash}Xóa dữ liệu mẫu</button></div>`;
    if (st.l || st.p != null || st.c) h += tabsHtml(scopeAll);
    h += `<div class="sec-h"><h2>${st.l ? "Theo khu vực" : "Tất cả theo khu vực"}</h2><span class="line"></span></div>`;
    h += `<div class="grid">${childCards(scope, 0)}${st.l ? "" : `<button class="nbc add" data-act="import">${I.plus}<span>Thêm / nhập địa điểm</span></button>`}</div>`;
    if (!scope.length) h += `<div class="empty">Không có địa điểm nào khớp bộ lọc.</div>`;
    else if (st.p != null || st.c || st.l) h += listHead(scope) + sections(scope, 0);
  } else {
    const name = st.path[level - 1] || NONE[level - 1];
    const meta = [`${scope.length}${scope.length !== scopeAll.length ? "/" + scopeAll.length : ""} địa điểm`];
    if (level < 3) { const n = new Set(scopeAll.map(p => p[FIELDS[level]]).filter(Boolean)).size; if (n) meta.unshift(`${n} ${LEVELS[level].toLowerCase()}`); }
    h += `<section class="head"><div class="t"><span class="kicker">${LEVELS[level - 1]}</span><h1>${esc(name)}</h1><p>${esc(meta.join(" · "))}</p></div>
      <div class="acts"><button class="pill" data-act="up">${I.up}Quay ra</button><button class="pill" data-act="select">${I.check}${st.sel ? "Thôi chọn" : "Chọn nhiều"}</button><button class="pill" data-act="addhere">${I.plus}Thêm vào đây</button></div></section>`;
    h += tabsHtml(scopeAll);
    if (level < 3) {
      const keys = new Set(scope.map(p => p[FIELDS[level]] || ""));
      if (keys.size > 1 || (keys.size === 1 && !keys.has(""))) {
        h += `<div class="sec-h"><h2>${LEVELS[level]} trong ${esc(name)}</h2><span class="line"></span></div><div class="grid">${childCards(scope, level)}</div>`;
      }
    }
    h += listHead(scope);
    h += sections(scope, level);
  }
  main.innerHTML = h;
  renderSelbar();
}
const sections = (list, level) => st.g === "map" ? mapSection(list) : st.g === "gan" ? nearSections(list, level) : st.g === "loai" ? typeSections(list, level) : tierSections(list, level);
const OWN_ORDER = ["địa điểm muốn đến", "muốn đến", "saved places", "danh sách mặc định", "đã gắn sao", "mục ưa thích", "địa điểm yêu thích", "yêu thích", "đã đi", "kế hoạch du lịch", "địa điểm có gắn dấu sao", "có nhãn"];
const firstEmoji = l => { const m = String(l).match(/^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/u); return m ? m[1] : ""; };
function listInfo(l) {
  const m = (db.lm || {})[l] || {};
  const follow = m.k ? m.k === "follow" : db.places.some(p => p.src === "list" && (p.lists || []).includes(l));
  const oi = OWN_ORDER.indexOf(l.toLowerCase());
  return { name: l, ic: m.ic || firstEmoji(l) || LIST_IC(l), follow, o: m.o != null ? m.o : (oi >= 0 ? oi : 100) };
}
/* tên danh sách có emoji ở đầu (vd “🥘 nhăm nhăm”) → tách emoji làm sticker */
function cleanListName(l) {
  l = String(l || "").replace(/\s+/g, " ").trim();
  const e = firstEmoji(l), rest = e ? l.slice(e.length).trim() : l;
  return { name: rest || l, ic: e };
}
function setListMeta(l, patch) { db.lm = db.lm || {}; db.lm[l] = Object.assign({}, db.lm[l] || {}, patch); save(); }
const LIST_IC = l => /muốn|want/i.test(l) ? "🚩" : /ưa thích|yêu thích|favo/i.test(l) ? "❤️" : /sao|star/i.test(l) ? "⭐" : /mặc định|default|saved/i.test(l) ? "🔖" : /^đã đi/i.test(l) ? "🍵" : /du lịch|travel/i.test(l) ? "🧳" : /cafe|cà phê|coffee/i.test(l) ? "☕" : /ực|uống|trà|drink/i.test(l) ? "🥤" : /nhăm|ăn|food|quán/i.test(l) ? "🥘" : /chơi|play/i.test(l) ? "🎡" : /váy|áo|shop|mua/i.test(l) ? "👗" : /q\d|quận|gò vấp|bình|thủ đức|củ chi|pn|tb|bt/i.test(l) ? "📍" : "📋";
function allLists() {
  const m = new Map(); for (const p of db.places) for (const l of p.lists || []) m.set(l, (m.get(l) || 0) + 1);
  return [...m].map(([l, n]) => ({ ...listInfo(l), n })).sort((a, b) => a.o - b.o || cmpVi(a.name, b.name));
}
function listCards() {
  const ls = allLists(); if (!ls.length) return "";
  const row = x => `<button class="lrow" data-l="${esc(x.name)}"><span class="li">${esc(x.ic)}</span><span class="lt"><b>${esc(x.name.replace(firstEmoji(x.name), "").trim() || x.name)}</b><small>${x.n} địa điểm</small></span>${I.chev}</button>`;
  const own = ls.filter(x => !x.follow), fol = ls.filter(x => x.follow);
  return `<section class="lsec"><div class="sec-h"><h2>Danh sách của bạn</h2><span class="line"></span><button class="pill sm" data-act="editlists">Sắp xếp / sticker</button></div>
    ${own.length ? `<div class="lrows">${own.map(row).join("")}</div>` : ""}
    <div class="sec-h"><h2>Những danh sách bạn đã lưu</h2><span class="line"></span></div>
    ${fol.length ? `<div class="lrows">${fol.map(row).join("")}</div>` : `<p class="hint">Danh sách theo dõi (như “nhăm nhăm”, “Cafe”) không có trong Takeout.</p>`}
    <button class="pill primary" data-act="sharedlist">${I.plus}Thêm danh sách đã lưu từ Google Maps</button></section>`;
}
function openEditLists() {
  const ls = allLists();
  openModal(`${dlgHead("Sắp xếp danh sách")}
    <p class="hint">Đổi sticker (gõ 1 emoji), kéo lên/xuống, chọn nhóm. Đồng bộ theo tài khoản Google.</p>
    <div class="elist">${ls.map((x, i) => `<div class="erow" data-ln="${esc(x.name)}"><input class="eic" maxlength="4" value="${esc(x.ic)}" aria-label="Sticker"><span class="en">${esc(x.name)}<small>${x.n} địa điểm</small></span>
      <select class="ek" aria-label="Nhóm"><option value="own" ${x.follow ? "" : "selected"}>Của bạn</option><option value="follow" ${x.follow ? "selected" : ""}>Đã lưu</option></select>
      <button class="ic" data-mv="-1" aria-label="Lên">${I.up}</button><button class="ic" data-mv="1" aria-label="Xuống" style="transform:rotate(180deg)">${I.up}</button></div>`).join("")}</div>
    <div class="btns"><button class="pill primary" data-close>${I.check}Xong</button></div>`, "Sắp xếp danh sách");
  const box = $(".elist", modalBody);
  const persist = () => $$(".erow", box).forEach((r, i) => setListMeta(r.dataset.ln, { o: i, ic: $(".eic", r).value.trim() || undefined, k: $(".ek", r).value }));
  box.addEventListener("change", persist);
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-mv]"); if (!b) return;
    const r = b.closest(".erow"); const sib = +b.dataset.mv < 0 ? r.previousElementSibling : r.nextElementSibling;
    if (sib) { +b.dataset.mv < 0 ? box.insertBefore(r, sib) : box.insertBefore(sib, r); persist(); }
  });
  modalClose = () => render();
}
function listHead(scope) {
  return `${originBar()}<div class="sec-h"><h2>Địa điểm</h2><span class="line"></span>
    <div class="seg sm" role="group" aria-label="Xếp theo"><button data-g="gia" aria-pressed="${st.g === "gia"}">₫ Giá</button><button data-g="loai" aria-pressed="${st.g === "loai"}">${I.tag}Loại</button><button data-g="gan" aria-pressed="${st.g === "gan"}">${I.pin}Gần</button><button data-g="map" aria-pressed="${st.g === "map"}">${I.map}Bản đồ</button></div>
    ${st.sel ? `<button class="pill" data-act="selall">Chọn tất cả ${scope.length}</button>` : ""}</div>`;
}
function renderSearch() {
  const terms = fold(st.q).split(/\s+/).filter(Boolean);
  const hits = db.places.filter(p => { const hay = fold([p.name, p.address, p.note, p.region, p.district, p.area, (p.lists || []).join(" "), catInfo(p.cat).name, (p.menu || []).map(i => i.name).join(" ")].join(" ")); return terms.every(t => hay.includes(t)); });
  const byRegion = new Map();
  for (const p of hits.sort((a, b) => cmpVi(a.name, b.name))) { const k = p.region || ""; if (!byRegion.has(k)) byRegion.set(k, []); byRegion.get(k).push(p); }
  let h = `<section class="head"><div class="t"><span class="kicker">Tìm kiếm</span><h1>“${esc(st.q)}”</h1><p>${hits.length} kết quả</p></div><div class="acts"><button class="pill" data-act="clearq">${I.x}Xóa tìm kiếm</button></div></section>`;
  if (!hits.length) h += `<div class="empty">Không tìm thấy. Thử từ khóa khác (không cần gõ dấu) — tìm được cả theo tên món trong thực đơn.</div>`;
  else h += `<div class="tier">${[...byRegion.keys()].sort((a, b) => (a === "") - (b === "") || cmpVi(a, b)).map(k => `<div class="group-h">${esc(k || NONE[0])}</div>${byRegion.get(k).map(p => rowHtml(p, 1)).join("")}`).join("")}</div>`;
  main.innerHTML = h;
  renderSelbar();
}
function welcomeHtml() {
  return `<section class="hero"><span class="kicker">Sổ địa điểm</span><h1>Gom mọi chỗ đã lưu trên Google Maps vào một cuốn sổ</h1>
    <p>Địa điểm được xếp theo <b>Vùng › Quận › Khu</b>, chia theo <b>loại</b> (đồ ăn Việt / Hàn / Nhật…, cà phê, kem, vui chơi…) và <b>mức giá tính từ thực đơn</b>. Quán chưa có thực đơn nằm ở mục riêng. Bấm vào để mở, bấm ra để quay lại — như lật sổ.</p>
    <ol><li>Tải dữ liệu đã lưu từ <b>Google Takeout</b> (tệp .zip).</li><li>Thả tệp vào đây — trang tự tách vùng / quận / phường, đoán loại từ tên quán, lấy món + giá từ ghi chú.</li><li>Mở từng quán để thêm thực đơn còn thiếu.</li></ol>
    ${signedIn() ? "" : `<button class="gbtn" data-act="signin"><span class="g">G</span>Đăng nhập Gmail để đồng bộ mọi máy</button>`}
    <div class="acts"><button class="pill primary" data-act="import">${I.plus}Nhập từ Google Maps</button><button class="pill" data-act="manual">Thêm thủ công</button><button class="pill" data-act="demo">${I.map}Xem thử dữ liệu mẫu</button></div>
    <p class="hint">${signedIn() ? `Đang đồng bộ với ${esc(auth.email)}.` : "Chưa đăng nhập: dữ liệu chỉ nằm trên máy này. Đăng nhập Google để có cùng một sổ trên iPhone, máy tính…"}</p></section>`;
}

/* ---------- chọn nhiều ---------- */
function renderSelbar() {
  const bar = $("#selbar");
  const bs = $("#bbar [data-bb=select]"); if (bs) bs.setAttribute("aria-pressed", !!st.sel);
  if (!st.sel) { bar.hidden = true; return; }
  bar.hidden = false;
  const n = st.sel.size;
  bar.innerHTML = `<span class="n">${n} đã chọn</span>
    <button class="pill" data-act="bulkloc" ${n ? "" : "disabled"}>${I.map}Gán vùng</button>
    <button class="pill" data-act="bulkcat" ${n ? "" : "disabled"}>${I.tag}Gán loại</button>
    <button class="pill danger" data-act="bulkdel" ${n ? "" : "disabled"}>${I.trash}Xóa</button>
    <button class="ic" data-act="select" title="Thôi chọn" aria-label="Thôi chọn">${I.x}</button>`;
}

/* ---------- gợi ý nhập ---------- */
function updateDatalists(r, d) {
  const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort(cmpVi).map(v => `<option value="${esc(v)}">`).join("");
  $("#dlRegion").innerHTML = uniq(db.places.map(p => p.region));
  $("#dlDistrict").innerHTML = uniq(db.places.filter(p => !r || p.region === r).map(p => p.district));
  $("#dlArea").innerHTML = uniq(db.places.filter(p => (!r || p.region === r) && (!d || p.district === d)).map(p => p.area));
  $("#dlList").innerHTML = uniq(db.places.flatMap(p => p.lists || []));
}
function locFields(v, prefix = "") {
  return `<div class="g3">
    <label class="fld">Vùng (tỉnh/TP)<input name="${prefix}region" list="dlRegion" value="${esc(v.region || "")}" placeholder="VD: TP. Hồ Chí Minh"></label>
    <label class="fld">Quận / huyện<input name="${prefix}district" list="dlDistrict" value="${esc(v.district || "")}" placeholder="VD: Quận 1"></label>
    <label class="fld">Khu / phường<input name="${prefix}area" list="dlArea" value="${esc(v.area || "")}" placeholder="VD: Bến Nghé"></label></div>`;
}
function wireLocSuggest(root) {
  const r = $("[name$=region]", root), d = $("[name$=district]", root);
  const upd = () => updateDatalists(r.value.trim(), d.value.trim());
  r.addEventListener("focus", upd); d.addEventListener("focus", upd); $("[name$=area]", root).addEventListener("focus", upd);
}

/* ---------- bảng chi tiết ---------- */
const sheet = $("#sheet"), sheetBody = $("#sheetBody");
let sheetId = null;
function menuRowsHtml(menu, photos = []) {
  if (!menu.length) return `<p class="hint menu-empty">Chưa có món nào — quán sẽ nằm ở mục <b>Chưa có thực đơn</b>.</p>`;
  return menu.map((it, i) => { const ph = it.name && photos.find(x => x.item === it.name); return `<div class="mi" data-i="${i}">${ph ? `<button type="button" class="mi-th" data-pic-open="${ph.id}" aria-label="Ảnh ${esc(it.name)}"><img data-pic="${ph.id}" alt=""></button>` : `<button type="button" class="mi-th add" data-act="itemPic" aria-label="Thêm ảnh món ${esc(it.name)}">${I.cam}</button>`}<input name="mi-name" value="${esc(it.name)}" placeholder="Tên món / vé" aria-label="Tên món"><span class="mi-p"><input name="mi-price" value="${it.price ? esc(String(it.price).replace(".", ",")) : ""}" inputmode="decimal" placeholder="Giá" aria-label="Giá (nghìn đồng)"><span>k</span></span><button type="button" class="ic" data-act="delItem" aria-label="Xóa món">${I.x}</button></div>`; }).join("");
}
function menuSumHtml(p) {
  const s = menuStats(p), T = tiers();
  if (s.est) return `<span class="tag" style="--tc:${tierVar(s.tier)}">${T[s.tier].sym}</span> ~${fmtK(s.min)}–${fmtK(s.max)}/người (theo Google)`;
  return s.n ? `<span class="tag" style="--tc:${tierVar(s.tier)}">${T[s.tier].sym}</span> trung bình ${fmtK(s.avg)} · ${s.n} món` : `<span class="tag" style="--tc:var(--t0)">—</span> chưa có thực đơn`;
}
function openPlace(id) {
  const p = byId(id); if (!p) return;
  sheetId = id; picTag = "";
  sheetBody.innerHTML = `${GRAB}
    <div class="panel-h"><span class="kicker k">Chi tiết địa điểm</span><button class="ic" data-close title="Đóng (Esc)" aria-label="Đóng">${I.x}</button></div>
    <label class="fld">Tên<input class="big" name="name" value="${esc(p.name)}"></label>
    ${placeInfoHtml(p)}
    <label class="fld">Loại địa điểm${catSelect(p.cat)}</label>
    <div class="fld menu-box"><div class="menu-h"><span>${I.img}Hình ảnh của quán</span></div>
      <div id="picsBox">${picsHtml(p)}</div>
      <p class="hint">Chụp/chọn ảnh món ăn, không gian, tờ thực đơn. Ảnh được nén nhỏ và đồng bộ theo tài khoản Google.</p></div>
    <div class="fld menu-box"><div class="menu-h"><span>⭐ Ảnh & đánh giá trên Google Maps</span></div>
      <div id="gBox">${cfg("placesApiKey") ? `<button type="button" class="pill" data-act="gload">${I.img}Xem ảnh món, không gian & đánh giá</button>` : `<a class="gmap-card" href="${esc(mapLink(p))}" target="_blank" rel="noopener"><span>📸</span><span><b>Xem ảnh món, không gian & đánh giá</b><small>Mở quán này trong Google Maps → tab Ảnh, Thực đơn, Bài đánh giá</small></span>${I.chev}</a><p class="hint">Muốn ảnh & đánh giá <b>tự hiện ngay ở đây</b>: thêm khóa Google Places. <button type="button" class="linkbtn" data-act="gkey">Thêm khóa</button></p>`}</div></div>
    <div class="fld menu-box"><div class="menu-h"><span>${I.menu}Thực đơn / bảng giá</span><span id="menuSum">${menuSumHtml(p)}</span></div>
      <div id="menuRows">${menuRowsHtml(p.menu, p.photos)}</div>
      <div class="btns"><button type="button" class="pill" data-act="addItem">${I.plus}Thêm món</button><button type="button" class="pill" data-act="pasteMenu">Dán cả thực đơn</button></div>
      <div id="pasteBox" hidden style="display:grid;gap:8px"><textarea rows="4" id="pasteTxt" placeholder="Mỗi dòng một món, ví dụ:&#10;Phở bò tái 60k&#10;Trà đá 5.000đ&#10;Vé vào cổng 120k"></textarea><div class="btns"><button type="button" class="pill primary" data-act="pasteOk">Thêm vào thực đơn</button></div></div>
      <p class="hint">Mức giá của quán = trung bình giá các món (đơn vị: nghìn đồng).</p></div>
    ${locFields(p)}
    <div class="btns"><button class="pill" data-act="reparse">${I.wand}Tách lại từ địa chỉ</button><button class="pill" data-act="lookup">${I.map}Tìm vị trí tự động</button></div>
    <p class="hint" id="lkHint">“Tìm vị trí tự động” hỏi OpenStreetMap theo ${p.lat != null ? "tọa độ" : "tên"} của địa điểm — kiểm tra lại kết quả.</p>
    <label class="fld">Địa chỉ<textarea name="address" rows="2">${esc(p.address)}</textarea></label>
    <label class="fld">Ghi chú<textarea name="note" rows="3">${esc(p.note)}</textarea></label>
    <label class="fld">Danh sách (cách nhau bằng dấu phẩy)<input name="lists" list="dlList" value="${esc((p.lists || []).join(", "))}"></label>
    <label class="fld">Link Google Maps<input name="url" value="${esc(p.url)}" placeholder="https://maps.app.goo.gl/…"></label>
    <p class="hint">Mọi thay đổi được lưu ngay.</p>
    <div class="btns foot"><button class="pill primary" data-close>${I.check}Xong</button><button class="pill danger" data-act="del">${I.trash}Xóa</button></div>`;
  wireLocSuggest(sheetBody);
  sheet.classList.add("open");
  document.body.style.overflow = "hidden";
  hydratePics(sheetBody);
  if (cfg("placesApiKey") && navigator.onLine) loadGoogle(p, $("#gBox", sheetBody)); // tự lấy ảnh & đánh giá Google
}
const GRAB = `<div class="grab-zone" data-grab><div class="grab"></div></div>`;
function closeSheet() { if (sheet.contains(document.activeElement)) document.activeElement.blur(); sheet.classList.remove("open"); sheetId = null; document.body.style.overflow = ""; render(); }
function refreshMenu(p, rows = true) {
  if (rows) { $("#menuRows", sheetBody).innerHTML = menuRowsHtml(p.menu, p.photos); hydratePics($("#menuRows", sheetBody)); }
  $("#menuSum", sheetBody).innerHTML = menuSumHtml(p);
}
function readMenuRows(p) {
  p.menu = $$(".mi", sheetBody).map(r => ({ name: $("[name=mi-name]", r).value.trim(), price: priceInput($("[name=mi-price]", r).value) })).filter(i => i.name || i.price);
}
function setField(p, name, val) {
  if (name === "lists") p.lists = [...new Set(val.split(",").map(s => s.trim()).filter(Boolean))];
  else if (FIELDS.includes(name)) { p[name] = name === "region" ? normProvince(val) : normUnit(val); p.lk = "m"; }
  else if (name === "name") p.name = val.trim() || p.name;
  else if (name === "cat") p.cat = val;
  else p[name] = val.trim();
  if (name === "url") { const c = coordsFromUrl(p.url); if (c) Object.assign(p, c); }
  if (name === "note" && !p.menu.length) { p.menu = parseMenu(p.note); if (p.menu.length) { refreshMenu(p); toast(`Đã lấy ${p.menu.length} món từ ghi chú`); } }
  if ((name === "note" || name === "name") && !p.cat) { p.cat = guessCat(p); $("[name=cat]", sheetBody).value = p.cat; }
  p.updatedAt = Date.now();
  save();
}
sheetBody.addEventListener("change", e => {
  const p = byId(sheetId); const n = e.target.name;
  if (!p || !n) return;
  if (n.startsWith("mi-")) {
    readMenuRows(p); p.updatedAt = Date.now(); save();
    if (n === "mi-price") { const v = priceInput(e.target.value); e.target.value = v ? String(v).replace(".", ",") : ""; }
    refreshMenu(p, false);
    return;
  }
  setField(p, n, e.target.value);
  if (FIELDS.includes(n)) e.target.value = p[n];
});
sheetBody.addEventListener("change", async e => {
  const p = byId(sheetId); const f = e.target.closest("[data-addpic]");
  if (!p || !f || !f.files.length) return;
  await addPhotos(p, [...f.files], f.dataset.addpic); f.value = ""; refreshPics(p);
});
sheetBody.addEventListener("click", async e => {
  const p = byId(sheetId); if (!p) return;
  const pt = e.target.closest("[data-ptag]");
  if (pt) { picTag = pt.dataset.ptag; refreshPics(p); return; }
  const po = e.target.closest("[data-pic-open]");
  if (po) { const list = p.photos.filter(x => !picTag || x.tag === picTag || po.closest(".mi")); const items = (po.closest(".mi") ? p.photos : list).map(ph => ({ ph })); openLightbox(p, items, Math.max(0, items.findIndex(x => x.ph.id === po.dataset.picOpen))); return; }
  const gp = e.target.closest("[data-gpic]");
  if (gp) { const g = gCache.get(p.id); if (g) openLightbox(p, (g.photos || []).slice(0, 10).map(x => ({ g: x })), +gp.dataset.gpic); return; }
  const a = e.target.closest("[data-act]"); if (!a) return;
  const act = a.dataset.act;
  if (act === "addItem") {
    readMenuRows(p); p.menu.push({ name: "", price: 0 }); refreshMenu(p);
    const rows = $$(".mi [name=mi-name]", sheetBody); rows[rows.length - 1].focus();
    return;
  }
  if (act === "delItem") {
    readMenuRows(p); const i = +a.closest(".mi").dataset.i;
    p.menu = $$(".mi", sheetBody).map(r => ({ name: $("[name=mi-name]", r).value.trim(), price: priceInput($("[name=mi-price]", r).value) })).filter((_, j) => j !== i).filter(x => x.name || x.price);
    p.updatedAt = Date.now(); save(); refreshMenu(p); return;
  }
  if (act === "gload") { loadGoogle(p, $("#gBox", sheetBody)); return; }
  if (act === "origin") { openOrigin(); return; }
  if (act === "gmenu") {
    const g = gCache.get(p.id); const texts = g ? (g.reviews || []).map(r => (r.text && r.text.text) || "").join("\n") : "";
    const seen = new Set(), items = parseMenu(texts).filter(i => { const k = fold(i.name); if (seen.has(k)) return false; seen.add(k); return true; });
    if (!items.length) return toast("Không thấy món + giá trong đánh giá");
    readMenuRows(p); p.menu.push(...items); save(); refreshMenu(p); a.remove(); toast(`Đã thêm ${items.length} món — kiểm tra lại giá nhé`); return;
  }
  if (act === "gkey") { openGKey(); return; }
  if (act === "itemPic") {
    readMenuRows(p); const it = p.menu[+a.closest(".mi").dataset.i]; if (!it) return;
    const fi = document.createElement("input"); fi.type = "file"; fi.accept = "image/*";
    fi.onchange = async () => { if (fi.files.length) { await addPhotos(p, [...fi.files], "mon", it.name); refreshPics(p); } };
    fi.click(); return;
  }
  if (act === "pasteMenu") { const b = $("#pasteBox", sheetBody); b.hidden = !b.hidden; if (!b.hidden) $("#pasteTxt", sheetBody).focus(); return; }
  if (act === "pasteOk") {
    const items = parseMenu($("#pasteTxt", sheetBody).value);
    if (!items.length) return toast("Không thấy món nào có giá (VD: “Phở bò 60k”)");
    readMenuRows(p); p.menu.push(...items); p.updatedAt = Date.now(); save(); refreshMenu(p);
    $("#pasteTxt", sheetBody).value = ""; $("#pasteBox", sheetBody).hidden = true;
    toast(`Đã thêm ${items.length} món`); return;
  }
  if (act === "del") {
    if (!(await askConfirm(`Xóa “${p.name}” khỏi sổ?`, "Xóa"))) return;
    db.places = db.places.filter(x => x.id !== p.id); save(); closeSheet(); toast("Đã xóa"); return;
  }
  if (act === "reparse") {
    const addr = $("[name=address]", sheetBody).value;
    if (!addr.trim()) return toast("Chưa có địa chỉ để tách");
    p.address = addr.trim(); delete p.lk; Object.assign(p, classify(p) || parseAddress(addr)); save();
    FIELDS.forEach(f => $(`[name=${f}]`, sheetBody).value = p[f]);
    toast("Đã tách: " + ([p.area, p.district, p.region].filter(Boolean).join(", ") || "không nhận ra"));
    return;
  }
  if (act === "lookup") {
    const hint = $("#lkHint", sheetBody); a.disabled = true; hint.textContent = "Đang hỏi OpenStreetMap…";
    try {
      const r = await lookup(p);
      if (!r) { hint.textContent = "Không tìm thấy. Hãy nhập tay vùng / quận / phường."; return; }
      if (p.lat == null) { p.lat = r.lat; p.lng = r.lng; }
      if (!p.address) p.address = r.address;
      for (const f of FIELDS) if (r[f]) p[f] = r[f];
      p.updatedAt = Date.now(); save();
      FIELDS.forEach(f => $(`[name=${f}]`, sheetBody).value = p[f]);
      $("[name=address]", sheetBody).value = p.address;
      hint.textContent = "Đã điền theo OpenStreetMap: " + (r.address || "") + " — sửa lại nếu chưa đúng.";
    } catch (err) { hint.textContent = "Không tìm được: " + err.message; }
    finally { a.disabled = false; }
  }
});

/* ---------- hộp thoại ---------- */
const modal = $("#modal");
let modalBody = $("#modalBody");
let modalClose = null;
function openModal(html, label, onClose) {
  const fresh = modalBody.cloneNode(false); modalBody.replaceWith(fresh); modalBody = fresh; // bỏ các trình nghe cũ
  modalBody.innerHTML = GRAB + html; modalBody.setAttribute("aria-label", label || "");
  modal.classList.add("open"); document.body.style.overflow = "hidden"; modalClose = onClose || null;
  const f = $("input,button:not([data-close])", modalBody); if (f && matchMedia("(pointer:fine)").matches) f.focus();
}
function closeModal() { modal.classList.remove("open"); document.body.style.overflow = ""; if (modalClose) modalClose(); modalClose = null; }
const dlgHead = t => `<div class="panel-h"><h2>${t}</h2><button class="ic" data-close aria-label="Đóng">${I.x}</button></div>`;
/* hộp xác nhận ngay trong trang (hộp thoại của trình duyệt bị chặn trong một số nơi nhúng) */
function askConfirm(msg, okLabel = "Đồng ý") {
  return new Promise(res => {
    let done = false;
    openModal(`${dlgHead("Xác nhận")}<p style="margin:0">${esc(msg)}</p><div class="btns"><button class="pill danger" data-s="yes">${I.check}${esc(okLabel)}</button><button class="pill" data-close>Hủy</button></div>`, "Xác nhận", () => { if (!done) res(false); });
    $("[data-s=yes]", modalBody).addEventListener("click", () => { done = true; closeModal(); res(true); });
  });
}

function openImport(tab = "takeout", preset = {}) {
  openModal(`${dlgHead("Thêm địa điểm")}
    <div class="seg" role="tablist"><button data-tab="takeout" aria-pressed="${tab === "takeout"}">Nhập từ Google Maps</button><button data-tab="shared" aria-pressed="${tab === "shared"}">Danh sách chia sẻ</button><button data-tab="manual" aria-pressed="${tab === "manual"}">Thêm thủ công</button></div>
    <div data-pane="shared" ${tab === "shared" ? "" : "hidden"} style="display:grid;gap:12px" id="sharedPane"></div>
    <div data-pane="takeout" ${tab === "takeout" ? "" : "hidden"} style="display:grid;gap:14px">
      <ol class="steps">
        <li>Mở <a href="https://takeout.google.com/" target="_blank" rel="noopener"><b>takeout.google.com</b></a> → bấm <b>Bỏ chọn tất cả</b>.</li>
        <li>Tích <b>Đã lưu</b> (các danh sách: Muốn đến, Yêu thích, danh sách tự tạo) và <b>Maps (địa điểm của bạn)</b> (địa điểm gắn sao).</li>
        <li><b>Bước tiếp theo</b> → <b>Tạo bản xuất</b> → tải tệp <b>.zip</b> từ email Google gửi.</li>
        <li>Thả cả tệp .zip (hoặc các tệp .csv / <i>Saved Places.json</i> bên trong) vào ô dưới.</li>
      </ol>
      <p class="hint">⚠️ Danh sách bạn <b>theo dõi / được chia sẻ</b> không có trong Takeout — dùng tab <b>Danh sách chia sẻ</b>.</p>
      <label class="drop" id="drop"><svg class="i" viewBox="0 0 24 24" style="width:30px;height:30px"><path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>
        <span><b>Kéo thả tệp vào đây</b> hoặc bấm để chọn</span><small>.zip · .csv · .json — đọc ngay trên máy bạn</small>
        <input type="file" id="file" multiple accept=".zip,.csv,.json,.geojson" hidden></label>
      <div id="impResult" hidden class="result"></div>
      <p class="hint">Google không xuất thực đơn: món + giá chỉ lấy được nếu bạn từng ghi trong phần ghi chú (VD “phở bò 60k, trà đá 5k”). Quán còn lại vào mục <b>Chưa có thực đơn</b> — mở quán để thêm. Danh sách .csv thường không có địa chỉ: các mục đó vào ô <b>Chưa phân vùng</b> → <b>Chọn nhiều</b> → <b>Gán vùng</b>.</p>
    </div>
    <form data-pane="manual" ${tab === "manual" ? "" : "hidden"} id="manForm" style="display:grid;gap:12px">
      <label class="fld">Link Google Maps (dán vào, có thể bỏ trống)<input name="url" placeholder="https://www.google.com/maps/place/…"></label>
      <label class="fld">Tên địa điểm *<input name="name" required></label>
      <label class="fld">Loại địa điểm${catSelect("", "cat", true)}</label>
      <label class="fld">Thực đơn / bảng giá (mỗi dòng một món)<textarea name="menu" rows="3" placeholder="Phở bò tái 60k&#10;Trà đá 5k"></textarea></label>
      <label class="fld">Địa chỉ (dán vào sẽ tự tách vùng / quận / phường)<input name="address" placeholder="12 Lý Tự Trọng, Bến Nghé, Quận 1, TP. Hồ Chí Minh"></label>
      ${locFields(preset)}
      <label class="fld">Ghi chú<textarea name="note" rows="2" placeholder="VD: mở tới 22h, nên đặt bàn"></textarea></label>
      <label class="fld">Danh sách<input name="lists" list="dlList" placeholder="VD: Muốn đến"></label>
      <div class="btns"><button class="pill primary" type="submit">${I.plus}Thêm vào sổ</button></div>
    </form>`, "Thêm địa điểm");
  openSharedImport($("#sharedPane", modalBody));
  modalBody.addEventListener("click", e => {
    const t = e.target.closest("[data-tab]");
    if (t) { $$("[data-tab]", modalBody).forEach(b => b.setAttribute("aria-pressed", b === t)); $$("[data-pane]", modalBody).forEach(p => p.hidden = p.dataset.pane !== t.dataset.tab); }
  });
  const drop = $("#drop", modalBody), file = $("#file", modalBody), res = $("#impResult", modalBody);
  const run = async files => {
    if (!files.length) return;
    res.hidden = false; res.innerHTML = `<span style="display:flex;gap:8px;align-items:center"><span class="spin"></span>Đang đọc ${files.length} tệp…</span>`;
    const o = await importFiles([...files]);
    const unsorted = db.places.filter(p => !p.region).length, noMenu = db.places.filter(p => !ptier(p)).length;
    res.innerHTML = `<b>Xong!</b> Thêm mới <b>${o.add}</b>, cập nhật <b>${o.upd}</b> địa điểm từ ${o.files} danh sách.${o.skip ? `<br>Bỏ qua ${o.skip} mục không phải địa điểm (ảnh, bài viết, trang web lưu từ Google).` : ""}${unsorted ? `<br>${unsorted} địa điểm chưa có vùng — <a href="${hashFor([""], { p: null, c: "" })}" data-close>mở ô Chưa phân vùng</a>.` : ""}${noMenu ? `<br>${noMenu} địa điểm chưa có thực đơn — <a href="${hashFor([], { p: 0, c: "" })}" data-close>xem danh sách</a>.` : ""}${o.err.length ? `<br><small style="color:var(--t4)">${o.err.map(esc).join("<br>")}</small>` : ""}`;
  };
  file.addEventListener("change", () => run(file.files));
  ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => run(e.dataTransfer.files));
  const form = $("#manForm", modalBody);
  const F = k => form.elements[k];
  wireLocSuggest(form);
  F("url").addEventListener("change", () => { const n = nameFromUrl(F("url").value); if (n && !F("name").value) F("name").value = n; });
  F("address").addEventListener("change", () => {
    const r = parseAddress(F("address").value);
    for (const f of FIELDS) if (r[f] && !F(f).value) F(f).value = r[f];
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const v = k => F(k).value.trim();
    const c = coordsFromUrl(v("url")) || {};
    const out = { add: 0, upd: 0 };
    const lists = v("lists").split(",").map(s => s.trim()).filter(Boolean);
    const p = upsert({ name: v("name"), url: v("url"), address: v("address"), note: v("note"), lat: c.lat ?? null, lng: c.lng ?? null,
      menu: parseMenu(v("menu")), cat: v("cat"),
      loc: { region: normProvince(v("region")), district: normUnit(v("district")), area: normUnit(v("area")) }, src: "manual" }, lists[0] || "", out);
    for (const l of lists.slice(1)) if (!p.lists.includes(l)) p.lists.push(l);
    save(); closeModal(); render();
    toast(out.add ? `Đã thêm “${p.name}” (${catInfo(p.cat).icon} ${catInfo(p.cat).name})` : `“${p.name}” đã có trong sổ — đã cập nhật`);
  });
}

function openSettings() {
  const [a, b, c] = db.th;
  const withCoords = db.places.filter(p => !p.region && p.lat != null).length;
  const theme = lsGet("sodiadiem.theme") || "pastel";
  openModal(`${dlgHead("Cài đặt & sao lưu")}
    <button class="acct-row" data-s="account"><span class="av">${signedIn() ? (auth.pic ? `<img src="${esc(auth.pic)}" alt="" referrerpolicy="no-referrer">` : esc((auth.name || auth.email)[0].toUpperCase())) : I.cloud}</span><span><b>${signedIn() ? esc(auth.email) : "Đăng nhập Google để đồng bộ"}</b><small>${signedIn() ? syncStatusText() : "Cùng một sổ trên iPhone, máy tính… chỉ cần Gmail"}</small></span>${I.chev}</button>
    <div class="fld">Giao diện<div class="seg" role="group" aria-label="Giao diện"><button data-theme="pastel" aria-pressed="${theme === "pastel"}">🌸 Pastel</button><button data-theme="dark" aria-pressed="${theme === "dark"}">🌙 Tối</button><button data-theme="auto" aria-pressed="${theme === "auto"}">Theo máy</button></div></div>
    <div class="fld">Mốc giá (nghìn đồng, so với giá trung bình các món trong thực đơn)
      <div class="g3"><input type="number" min="1" name="t0" value="${a}" aria-label="Mốc 1"><input type="number" min="1" name="t1" value="${b}" aria-label="Mốc 2"><input type="number" min="1" name="t2" value="${c}" aria-label="Mốc 3"></div></div>
    <p class="hint" id="thPrev"></p>
    <div class="btns"><button class="pill" data-s="remenu">${I.menu}Lấy thực đơn từ ghi chú (mục chưa có thực đơn)</button><button class="pill" data-s="recat">${I.tag}Tự phân loại (mục chưa phân loại)</button><button class="pill" data-s="reparse">${I.map}Xếp lại tỉnh › quận theo bản đồ hành chính</button></div>
    <div class="btns"><button class="pill" data-s="fill">${I.wand}Tự động bổ sung từ Google / tìm địa chỉ</button><button class="pill" data-s="origin">${I.pin}Vị trí xuất phát & phương tiện</button></div>
    <hr style="border:0;border-top:1px solid var(--line);margin:0;width:100%">
    <div class="btns"><button class="pill primary" data-s="backup">Tải bản sao lưu (.json)</button><button class="pill" data-s="copy">Sao chép bản sao lưu</button>
      <label class="pill" style="cursor:pointer">Khôi phục từ tệp<input type="file" accept=".json" hidden id="restoreFile"></label>
      <button class="pill danger" data-s="wipe">${I.trash}Xóa toàn bộ</button></div>
    <p class="hint">${signedIn() ? "Sổ được đồng bộ qua Google Drive của bạn. Bản sao lưu .json không gồm ảnh." : "Chưa đăng nhập: dữ liệu chỉ nằm trên máy này — đăng nhập Google để đồng bộ, hoặc tải bản sao lưu."}</p>
    <details class="adv"><summary>Nâng cao: khóa Google</summary>
      <label class="fld">Google OAuth Client ID (đăng nhập & đồng bộ)<input name="cfg-googleClientId" value="${esc(cfg("googleClientId"))}" placeholder="…apps.googleusercontent.com" autocomplete="off"></label>
      <label class="fld">Google Places API key (tùy chọn: ảnh & đánh giá ngay trong sổ)<input name="cfg-placesApiKey" value="${esc(cfg("placesApiKey"))}" placeholder="AIza…" autocomplete="off"></label>
      <p class="hint">Để trống thì dùng giá trị trong tệp config.js. Xem README để biết cách tạo.</p></details>
    <hr style="border:0;border-top:1px solid var(--line);margin:0;width:100%">
    <div class="fld"><b style="color:var(--ink);font-size:15px">📱 Cài lên iPhone</b>
      ${isStandalone() ? `<p class="hint">Đang chạy như ứng dụng trên màn hình chính ✓</p>` : `<ol class="steps"><li>Mở trang này bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) ở thanh dưới.</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b> → <b>Thêm</b>.</li><li>Mở biểu tượng <b>Địa Điểm</b> trên màn hình chính — chạy toàn màn hình, dùng được khi không có mạng.</li></ol>
      <p class="hint">Ứng dụng trên màn hình chính có bộ nhớ riêng, tách khỏi Safari — mở ứng dụng rồi đăng nhập Google một lần là có lại toàn bộ sổ.</p>`}</div>`, "Cài đặt");
  let stop = false;
  modalClose = () => { stop = true; render(); };
  const prev = () => { const T = tiers(); $("#thPrev", modalBody).textContent = TIER_ORDER.slice(0, 4).map(t => T[t].sym + " " + T[t].name).join(" · "); };
  prev();
  modalBody.addEventListener("change", e => {
    const cm = /^cfg-(\w+)$/.exec(e.target.name || "");
    if (cm) {
      const v = e.target.value.trim();
      if (cm[1] === "placesApiKey" && v && !/^AIza[\w-]{30,}$/.test(v)) { e.target.value = cfg("placesApiKey"); return toast(/^AQ\./.test(v) ? "Đây là khóa Gemini (AI Studio), Google Maps không nhận — cần khóa bắt đầu bằng AIza" : "Khóa Places phải bắt đầu bằng AIza…"); }
      lsSet("sodiadiem.cfg." + cm[1], v); toast("Đã lưu"); return;
    }
    if (/^t\d$/.test(e.target.name)) {
      const v = [0, 1, 2].map(i => Math.max(1, +$(`[name=t${i}]`, modalBody).value || 1)).sort((x, y) => x - y);
      db.th = v; save(); prev();
    }
    if (e.target.id === "restoreFile" && e.target.files[0]) {
      e.target.files[0].text().then(async t => {
        const j = JSON.parse(t);
        if (j.app !== "sodiadiem" || !Array.isArray(j.places)) throw new Error("không phải bản sao lưu Sổ Địa Điểm");
        if (!(await askConfirm(`Thay toàn bộ sổ hiện tại (${db.places.length} mục) bằng bản sao lưu (${j.places.length} mục)?`, "Thay thế"))) return;
        db = { ...db, places: j.places.map(migrate), th: j.th || db.th }; save(); render(); toast("Đã khôi phục");
      }).catch(err => toast("Lỗi: " + err.message));
    }
  });
  modalBody.addEventListener("click", async e => {
    const th = e.target.closest("[data-theme]");
    if (th) { setTheme(th.dataset.theme); $$("[data-theme]", modalBody).forEach(b => b.setAttribute("aria-pressed", b === th)); return; }
    const s = e.target.closest("[data-s]"); if (!s) return;
    const k = s.dataset.s;
    if (k === "account") { stop = true; openAccount(); return; }
    if (k === "fill") { stop = true; openFill(); return; }
    if (k === "origin") { stop = true; openOrigin(); return; }
    if (k === "remenu") { let n = 0; for (const p of db.places) if (!p.menu.length) { p.menu = parseMenu(p.note); if (p.menu.length) n++; } save(); toast(`Đã lấy thực đơn cho ${n} mục`); }
    if (k === "recat") { let n = 0; for (const p of db.places) if (!CAT[p.cat]) { p.cat = guessCat(p); if (p.cat) n++; } save(); toast(`Đã phân loại ${n} mục`); }
    if (k === "reparse") { if (!(await loadAdmin())) return toast("Chưa tải được dữ liệu bản đồ hành chính — thử lại khi có mạng"); for (const p of db.places) if (p.lk !== "m") delete p.lk; const n = reclassAll(); save(); render(); toast(`Đã xếp lại ${n} địa điểm theo tỉnh › quận`); }
    if (k === "backup") download();
    if (k === "wipe") { if (await askConfirm(`Xóa toàn bộ ${db.places.length} địa điểm? Không hoàn tác được — nên sao lưu trước.`, "Xóa toàn bộ")) { db.places = []; save(); render(); toast("Đã xóa toàn bộ"); } }
    if (k === "copy") {
      try { await navigator.clipboard.writeText(backupText()); toast("Đã sao chép bản sao lưu — dán vào một tệp .json để giữ"); }
      catch (err) { toast("Trình duyệt chặn sao chép — dùng nút Tải bản sao lưu"); }
    }
    if (k === "osm") {
      const todo = db.places.filter(p => !p.region && p.lat != null);
      const bar = $("#osmProg", modalBody), hint = $("#osmHint", modalBody);
      bar.hidden = false; s.disabled = true; let ok = 0;
      for (let i = 0; i < todo.length && !stop; i++) {
        hint.textContent = `Đang tìm ${i + 1}/${todo.length}: ${todo[i].name}`;
        try { const r = await lookup(todo[i]); if (r && r.region) { for (const f of FIELDS) todo[i][f] = r[f]; if (!todo[i].address) todo[i].address = r.address; ok++; save(); } } catch (err) { hint.textContent = err.message; }
        bar.firstChild.style.width = ((i + 1) / todo.length) * 100 + "%";
        await new Promise(r => setTimeout(r, 1100)); // giới hạn 1 yêu cầu/giây của OpenStreetMap
      }
      hint.textContent = `Xong: xếp được ${ok}/${todo.length} mục.`;
    }
  });
}
const backupText = () => JSON.stringify({ app: "sodiadiem", version: 2, savedAt: new Date().toISOString(), th: db.th, places: db.places }, null, 1);
function download() {
  const blob = new Blob([backupText()], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = `so-dia-diem-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function openBulkLoc() {
  const ids = [...st.sel];
  const pre = {}; FIELDS.forEach((f, i) => pre[f] = st.path[i] || "");
  openModal(`${dlgHead(`Gán vị trí cho ${ids.length} địa điểm`)}${locFields(pre)}
    <p class="hint">Ô nào để trống thì giữ nguyên giá trị cũ của ô đó.</p>
    <div class="btns"><button class="pill primary" data-s="ok">${I.check}Gán</button></div>`, "Gán vị trí");
  wireLocSuggest(modalBody);
  $("[data-s=ok]", modalBody).addEventListener("click", () => {
    const v = { region: normProvince($("[name=region]", modalBody).value), district: normUnit($("[name=district]", modalBody).value), area: normUnit($("[name=area]", modalBody).value) };
    for (const id of ids) { const p = byId(id); if (p) { for (const f of FIELDS) if (v[f]) p[f] = v[f]; p.lk = "m"; p.updatedAt = Date.now(); } }
    save(); st.sel = new Set(); closeModal();
    const left = db.places.filter(p => inScope(p, st.path)).length;
    const dest = []; for (const f of FIELDS) { if (!v[f]) break; dest.push(v[f]); }
    if (!left && dest.length) { st.sel = null; go(dest); } else render();
    toast(`Đã gán cho ${ids.length} địa điểm`);
  });
}
function openBulkCat() {
  const ids = [...st.sel];
  openModal(`${dlgHead(`Gán loại cho ${ids.length} địa điểm`)}
    ${CATS.map(G => `<div class="fld">${G.icon} ${G.name}<div class="chips">${G.items.map(([id, icon, n]) => `<button type="button" class="chip" data-cat="${id}">${icon} ${n}</button>`).join("")}</div></div>`).join("")}`, "Gán loại");
  modalBody.addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    for (const id of ids) { const p = byId(id); if (p) { p.cat = b.dataset.cat; p.updatedAt = Date.now(); } }
    save(); st.sel = new Set(); closeModal(); render(); toast(`Đã gán ${catInfo(b.dataset.cat).icon} ${catInfo(b.dataset.cat).name} cho ${ids.length} địa điểm`);
  });
}

/* ---------- ảnh của quán (lưu trong máy bằng IndexedDB, đồng bộ lên Google Drive) ---------- */
const PTAG = { mon: ["🍜", "Món"], kg: ["🪑", "Không gian"], menu: ["📋", "Thực đơn"] };
const idb = (() => {
  let op;
  const open = () => op || (op = new Promise((res, rej) => {
    const r = indexedDB.open("sodiadiem", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("pics");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (mode, fn) => open().then(d => new Promise((res, rej) => {
    const t = d.transaction("pics", mode), q = fn(t.objectStore("pics"));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  }));
  return { get: k => tx("readonly", s => s.get(k)), put: (k, v) => tx("readwrite", s => s.put(v, k)), del: k => tx("readwrite", s => s.delete(k)) };
})();
const picCache = new Map(); // id → object URL
async function picURL(id) {
  if (picCache.has(id)) return picCache.get(id);
  let blob = null;
  try { blob = await idb.get(id); } catch (e) { /* trình duyệt chặn IndexedDB */ }
  if (!blob && drive.fmap && drive.fmap.has(`pic-${id}.jpg`) && tokenOk()) {
    try { blob = await (await gfetch(`${DRV}/files/${drive.fmap.get(`pic-${id}.jpg`)}?alt=media`)).blob(); await idb.put(id, blob).catch(() => {}); } catch (e) { blob = null; }
  }
  if (!blob) return null;
  const u = URL.createObjectURL(blob); picCache.set(id, u); return u;
}
function hydratePics(root = document) {
  $$("img[data-pic]:not([src])", root).forEach(img => picURL(img.dataset.pic).then(u => { if (u) img.src = u; else img.closest(".pic,.thumb,.mi-th")?.classList.add("missing"); }));
}
function shrink(file, max = 1400) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => b ? res(b) : rej(new Error("không nén được ảnh")), "image/jpeg", .82);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("không đọc được ảnh")); };
    im.src = u;
  });
}
async function addPhotos(p, files, tag, item = "") {
  let n = 0;
  for (const f of files) {
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|heic|heif|webp|gif)$/i.test(f.name)) continue;
    try {
      const blob = await shrink(f), id = uid();
      await idb.put(id, blob); picCache.set(id, URL.createObjectURL(blob));
      (p.photos = p.photos || []).push({ id, tag, item, at: Date.now() }); n++;
    } catch (e) { toast("Lỗi ảnh: " + e.message); }
  }
  if (n) { save(); toast(`Đã thêm ${n} ảnh${item ? " cho “" + item + "”" : ""}`); }
  return n;
}
const coverPic = p => (p.photos || []).find(x => x.tag === "mon") || (p.photos || [])[0];

/* ---------- Google: đăng nhập + đồng bộ qua Google Drive (thư mục ẩn của ứng dụng) ---------- */
const CFG = Object.assign({ googleClientId: "", placesApiKey: "" }, window.SDD_CONFIG || {});
const cfg = k => { const v = (lsGet("sodiadiem.cfg." + k) || CFG[k] || "").trim(); return k === "placesApiKey" && v && !/^AIza/.test(v) ? "" : v; }; // khóa AQ.… (Gemini) không dùng được cho Maps → coi như chưa có
const REDIRECT = () => location.origin + location.pathname.replace(/index\.html$/, "");
const AUTH = "sodiadiem.auth", SCOPE = "openid email profile https://www.googleapis.com/auth/drive.appdata";
const DRV = "https://www.googleapis.com/drive/v3", UPL = "https://www.googleapis.com/upload/drive/v3";
let auth = null; try { auth = JSON.parse(lsGet(AUTH) || "null"); } catch (e) { auth = null; }
const drive = { fmap: null, state: "off", msg: "", last: +lsGet("sodiadiem.lastSync") || 0 };
const tokenOk = () => !!(auth && auth.token && auth.exp > Date.now());
const signedIn = () => !!(auth && auth.email);
const saveAuth = () => lsSet(AUTH, JSON.stringify(auth));
function authStart(silent = false) {
  const id = cfg("googleClientId");
  if (!id) return openAccount();
  if (!navigator.onLine) return toast("Đang mất mạng — kết nối lại rồi thử nhé");
  const s = uid();
  lsSet("sodiadiem.oauth", JSON.stringify({ s, hash: location.hash, silent, at: Date.now() }));
  const q = new URLSearchParams({ client_id: id, redirect_uri: REDIRECT(), response_type: "token", scope: SCOPE, include_granted_scopes: "true", state: s });
  if (silent) q.set("prompt", "none"); else if (!signedIn()) q.set("prompt", "select_account");
  if (auth && auth.email) q.set("login_hint", auth.email);
  location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + q);
}
let justSignedIn = false;
function authReturn() {
  const h = location.hash;
  if (!/(^#|&)(access_token|error)=/.test(h)) return;
  const q = new URLSearchParams(h.slice(1));
  let saved = {}; try { saved = JSON.parse(lsGet("sodiadiem.oauth") || "{}"); } catch (e) { saved = {}; }
  lsSet("sodiadiem.oauth", "");
  history.replaceState(null, "", location.pathname + location.search + (saved.hash || ""));
  if (!saved.s || q.get("state") !== saved.s) return;
  if (q.get("error")) {
    drive.state = signedIn() ? "expired" : "off";
    if (!saved.silent) setTimeout(() => toast(q.get("error") === "access_denied" ? "Bạn đã hủy đăng nhập" : "Chưa đăng nhập được: " + q.get("error")), 300);
    return;
  }
  auth = Object.assign(auth || {}, { token: q.get("access_token"), exp: Date.now() + ((+q.get("expires_in") || 3600) - 120) * 1000 });
  saveAuth(); justSignedIn = !saved.silent;
}
async function gfetch(url, opt = {}) {
  if (!tokenOk()) { const e = new Error("phiên đăng nhập đã hết hạn"); e.auth = true; throw e; }
  const r = await fetch(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: "Bearer " + auth.token } });
  if (r.status === 401) { auth.token = null; saveAuth(); const e = new Error("phiên đăng nhập đã hết hạn"); e.auth = true; throw e; }
  if (!r.ok) { let m = r.status + ""; try { const j = await r.json(); m = (j.error && (j.error.message || j.error)) || m; } catch (e) { /* bỏ qua */ } throw new Error("Google báo lỗi: " + m); }
  return r;
}
async function loadProfile() {
  const j = await (await gfetch("https://www.googleapis.com/oauth2/v3/userinfo")).json();
  Object.assign(auth, { email: j.email, name: j.name || j.email, pic: j.picture || "" }); saveAuth();
}
async function dList() {
  const files = []; let tok = "";
  do {
    const j = await (await gfetch(`${DRV}/files?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name)${tok ? "&pageToken=" + encodeURIComponent(tok) : ""}`)).json();
    files.push(...(j.files || [])); tok = j.nextPageToken;
  } while (tok);
  return files;
}
async function dPut(name, blob, id) {
  if (id) return gfetch(`${UPL}/files/${id}?uploadType=media&fields=id`, { method: "PATCH", headers: { "Content-Type": blob.type }, body: blob }).then(r => r.json());
  const B = "sdd" + uid() + uid();
  const body = new Blob([`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: ["appDataFolder"] })}\r\n--${B}\r\nContent-Type: ${blob.type}\r\n\r\n`, blob, `\r\n--${B}--`]);
  return gfetch(`${UPL}/files?uploadType=multipart&fields=id`, { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${B}` }, body }).then(r => r.json());
}
const canon = places => JSON.stringify([...places].sort((a, b) => a.id < b.id ? -1 : 1));
function mergeRemote(r) {
  const del = Object.assign({}, r.del || {});
  for (const [k, v] of Object.entries(db.del || {})) if (!(del[k] >= v)) del[k] = v;
  const map = new Map();
  for (const p of db.places) map.set(p.id, p);
  for (const q of r.places || []) { const p = map.get(q.id); if (!p || (q.updatedAt || 0) > (p.updatedAt || 0)) map.set(q.id, q); }
  const places = [...map.values()].filter(p => !(del[p.id] >= (p.updatedAt || 0)));
  const remoteLm = (r.lmAt || 0) > (db.lmAt || 0);
  const lm = remoteLm ? r.lm || {} : db.lm || {}, lmAt = Math.max(r.lmAt || 0, db.lmAt || 0);
  const remoteTh = (r.thAt || 0) > (db.thAt || 0);
  const th = remoteTh ? r.th : db.th, thAt = Math.max(r.thAt || 0, db.thAt || 0);
  const cut = Date.now() - 200 * 864e5; for (const k in del) if (del[k] < cut) delete del[k];
  const m = canon(places);
  return {
    places, th, thAt, del, lm, lmAt,
    localChanged: m !== canon(db.places) || remoteTh || remoteLm,
    remoteChanged: m !== canon(r.places || []) || JSON.stringify(th) !== JSON.stringify(r.th) || JSON.stringify(lm) !== JSON.stringify(r.lm || {}) || Object.keys(del).length !== Object.keys(r.del || {}).length,
  };
}
let syncing = null, syncAgain = false, syncT;
function scheduleSync(ms = 2500) { if (!signedIn()) return; clearTimeout(syncT); syncT = setTimeout(() => sync(), ms); }
function setSync(state, msg = "") {
  drive.state = state; drive.msg = msg;
  const b = $("#acct"); if (!b) return;
  b.dataset.state = state;
  b.title = { ok: "Đã đồng bộ với Google", busy: "Đang đồng bộ…", err: "Lỗi đồng bộ: " + msg, expired: "Chạm để kết nối lại Google", off: "Đăng nhập Google để đồng bộ" }[state] || "";
  const av = $(".av", b);
  if (av) av.innerHTML = signedIn() ? (auth.pic ? `<img src="${esc(auth.pic)}" alt="" referrerpolicy="no-referrer">` : esc((auth.name || auth.email || "?")[0].toUpperCase())) : I.cloud;
  const s = $("#acctStatus"); if (s) s.innerHTML = syncStatusText();
}
function syncStatusText() {
  const t = drive.last ? new Date(drive.last).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : "";
  return { ok: `✓ Đã đồng bộ${t ? " lúc " + t : ""}`, busy: "Đang đồng bộ…", err: "⚠️ " + esc(drive.msg), expired: "Phiên đăng nhập đã hết hạn — bấm “Đồng bộ ngay” để kết nối lại.", off: "Chưa đăng nhập" }[drive.state] || "";
}
async function sync(manual = false) {
  if (!signedIn() || !cfg("googleClientId")) return;
  if (!tokenOk()) { setSync("expired"); if (manual) authStart(true); return; }
  if (!navigator.onLine) { setSync("err", "đang mất mạng"); return; }
  if (syncing) { syncAgain = true; return syncing; }
  syncing = (async () => {
    setSync("busy");
    try {
      const files = await dList();
      drive.fmap = new Map(files.map(f => [f.name, f.id]));
      const fid = drive.fmap.get("sodiadiem.json");
      let remote = { places: [], th: db.th, thAt: 0, del: {} };
      if (fid) remote = await (await gfetch(`${DRV}/files/${fid}?alt=media`)).json();
      const m = mergeRemote(remote);
      if (m.localChanged) {
        db.places = m.places.map(migrate); db.th = m.th; db.thAt = m.thAt; db.del = m.del; db.lm = m.lm; db.lmAt = m.lmAt;
        save(true);
        if (sheetId && !byId(sheetId)) closeSheet(); else render();
      } else { db.del = m.del; }
      if (m.remoteChanged || !fid) {
        const out = { app: "sodiadiem", version: 3, savedAt: new Date().toISOString(), th: db.th, thAt: db.thAt || 0, lm: db.lm || {}, lmAt: db.lmAt || 0, del: db.del, places: db.places };
        const j = await dPut("sodiadiem.json", new Blob([JSON.stringify(out)], { type: "application/json" }), fid);
        if (!fid && j.id) drive.fmap.set("sodiadiem.json", j.id);
      }
      db.dirty = false; save(true);
      await syncPics();
      drive.last = Date.now(); lsSet("sodiadiem.lastSync", String(drive.last));
      setSync("ok");
      hydratePics(document);
    } catch (e) {
      setSync(e.auth ? "expired" : "err", e.message);
      if (manual && !e.auth) toast("Chưa đồng bộ được: " + e.message);
    } finally {
      syncing = null;
      if (syncAgain) { syncAgain = false; scheduleSync(500); }
    }
  })();
  return syncing;
}
async function syncPics() {
  const ref = new Set(); for (const p of db.places) for (const ph of p.photos || []) ref.add(ph.id);
  for (const id of ref) {
    const name = `pic-${id}.jpg`; if (drive.fmap.has(name)) continue;
    let blob = null; try { blob = await idb.get(id); } catch (e) { blob = null; }
    if (!blob) continue; // ảnh nằm ở máy khác, máy đó sẽ tải lên
    const j = await dPut(name, blob); if (j.id) drive.fmap.set(name, j.id);
  }
  for (const [name, id] of [...drive.fmap]) {
    const m = /^pic-(.+)\.jpg$/.exec(name);
    if (m && !ref.has(m[1])) { await gfetch(`${DRV}/files/${id}`, { method: "DELETE" }).catch(() => {}); drive.fmap.delete(name); idb.del(m[1]).catch(() => {}); }
  }
}
function signOut() {
  if (auth && auth.token) fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(auth.token), { method: "POST" }).catch(() => {});
  auth = null; lsSet(AUTH, ""); drive.fmap = null; setSync("off"); toast("Đã đăng xuất — dữ liệu vẫn còn trên máy này");
}
function openAccount() {
  const id = cfg("googleClientId");
  let body;
  if (!id) {
    body = `<p>Để đăng nhập bằng Gmail và đồng bộ giữa iPhone, máy tính…, trang cần một <b>Google OAuth Client ID</b> (làm một lần, miễn phí).</p>
      <ol class="steps"><li>Vào <b>console.cloud.google.com</b> → tạo dự án → bật <b>Google Drive API</b>.</li>
      <li><b>OAuth consent screen</b>: chọn External, thêm Gmail của bạn vào <b>Test users</b>.</li>
      <li><b>Credentials → Create credentials → OAuth client ID</b> → loại <b>Web application</b>.</li>
      <li>Ở <b>Authorized JavaScript origins</b> thêm <code>${esc(location.origin)}</code>; ở <b>Authorized redirect URIs</b> thêm <code>${esc(REDIRECT())}</code>.</li>
      <li>Dán Client ID vào ô dưới (hoặc ghi vào tệp <code>config.js</code> để mọi máy tự có).</li></ol>
      <label class="fld">Client ID<input name="cid" placeholder="…apps.googleusercontent.com" autocomplete="off"></label>
      <div class="btns"><button class="pill primary" data-a="savecid">${I.check}Lưu & đăng nhập</button></div>`;
  } else if (!signedIn()) {
    body = `<p>Đăng nhập bằng tài khoản Google (Gmail). Sổ, thực đơn và ảnh của bạn được cất trong <b>thư mục ẩn của ứng dụng trên Google Drive</b> — chỉ ứng dụng này đọc được, không lẫn với tệp khác.</p>
      <ul class="steps"><li>Mở trên iPhone, máy tính, iPad… đăng nhập cùng Gmail là thấy cùng một sổ.</li><li>Sửa ở máy nào, máy khác tự cập nhật.</li><li>Mất mạng vẫn dùng được, có mạng lại sẽ tự đồng bộ.</li></ul>
      <button class="gbtn" data-a="signin"><span class="g">G</span>Đăng nhập bằng Google</button>
      ${db.places.length ? `<p class="hint">${db.places.length} địa điểm đang có trên máy này sẽ được gộp vào sổ trên Google.</p>` : ""}`;
  } else {
    body = `<div class="acct-card"><span class="av big">${auth.pic ? `<img src="${esc(auth.pic)}" alt="" referrerpolicy="no-referrer">` : esc((auth.name || auth.email)[0].toUpperCase())}</span>
      <div><b>${esc(auth.name || "")}</b><small>${esc(auth.email)}</small></div></div>
      <p class="hint" id="acctStatus">${syncStatusText()}</p>
      <div class="btns"><button class="pill primary" data-a="sync">${I.sync}Đồng bộ ngay</button><button class="pill" data-a="signout">Đăng xuất</button></div>
      <p class="hint">Tự đồng bộ vài giây sau mỗi thay đổi, khi mở ứng dụng và khi có mạng lại. Kéo trang xuống từ đầu danh sách cũng đồng bộ.</p>`;
  }
  openModal(`${dlgHead("Tài khoản Google & đồng bộ")}${body}`, "Tài khoản");
  modalBody.addEventListener("click", e => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    const k = a.dataset.a;
    if (k === "savecid") {
      const v = $("[name=cid]", modalBody).value.trim();
      if (!/\.apps\.googleusercontent\.com$/.test(v)) return toast("Client ID phải kết thúc bằng .apps.googleusercontent.com");
      lsSet("sodiadiem.cfg.googleClientId", v); authStart();
    }
    if (k === "signin") authStart();
    if (k === "sync") sync(true);
    if (k === "signout") { signOut(); closeModal(); }
  });
}
async function afterAuth() {
  if (!tokenOk()) {
    if (signedIn()) {
      setSync("expired");
      const last = +lsGet("sodiadiem.silentAt") || 0;
      if (navigator.onLine && Date.now() - last > 10 * 60e3 && cfg("googleClientId")) { lsSet("sodiadiem.silentAt", String(Date.now())); authStart(true); }
    } else setSync("off");
    return;
  }
  try { if (!auth.email || justSignedIn) await loadProfile(); }
  catch (e) { setSync(e.auth ? "expired" : "err", e.message); return; }
  setSync("ok");
  if (justSignedIn) toast("Đã đăng nhập " + auth.email + " — đang đồng bộ…");
  await sync();
}

/* ---------- ảnh & đánh giá từ Google Maps (tùy chọn, cần Places API key) ---------- */
const gCache = new Map();
/* giải thích lỗi Google bằng tiếng Việt, kèm cách sửa */
function gErr(j, status) {
  const e = (j && j.error) || {}, msg = e.message || String(status || ""), st = e.status || "";
  const reason = ((e.details || []).find(d => d.reason) || {}).reason || "";
  let tip = "";
  if (/SERVICE_DISABLED|has not been used|is disabled/i.test(msg + reason)) tip = "Chưa bật Places API (New): vào Google Cloud → APIs & Services → Library → tìm “Places API (New)” → Enable.";
  else if (/REFERRER|referer/i.test(msg + reason)) tip = "Khóa đang chặn trang này: ở Credentials → khóa → Website restrictions, thêm https://uyenphuowng-cyber.github.io/* rồi Save, đợi 5 phút.";
  else if (/API_KEY_SERVICE_BLOCKED|API_KEY_INVALID|not valid/i.test(msg + reason + st)) tip = "Khóa không dùng được Places API (New): mở khóa → API restrictions → chọn Places API (New) (hoặc Don’t restrict key) → Save; hoặc khóa dán sai.";
  else if (/BILLING|billing/i.test(msg + reason)) tip = "Dự án cần gắn tài khoản thanh toán (vẫn miễn phí trong hạn mức): Google Cloud → Billing.";
  else if (/permission|PERMISSION_DENIED|403/i.test(msg + st + status)) tip = "Khóa đúng loại (AIza) nhưng dự án chưa được phép dùng Places API (New). Kiểm tra lần lượt: (1) Google Cloud → Billing → dự án của khóa đã “Link a billing account” chưa (đây là lý do phổ biến nhất — Places API (New) bắt buộc có thanh toán, vẫn miễn phí trong hạn mức); (2) ở APIs & Services → Enabled APIs có “Places API (New)” trong ĐÚNG dự án đang chọn ở góc trên (cùng dự án chứa khóa); (3) khóa vừa tạo/vừa sửa cần đợi khoảng 5 phút.";
  else if (/quota|RESOURCE_EXHAUSTED|429/i.test(msg + st + status)) tip = "Hết hạn mức hôm nay/tháng này — thử lại sau.";
  const info = (e.details || []).find(d => d.reason || d.metadata) || {};
  const md = info.metadata || {};
  const code = [st, reason, md.service, md.consumer].filter(Boolean).join(" · ");   // mã chi tiết của Google để chẩn đoán
  const err = new Error(msg + (tip ? " — " + tip : "") + (code ? ` [${code}]` : "")); err.tip = tip; err.code = code; err.fatal = !!tip && !/quota/i.test(tip); return err;
}
const G_BASE = "id,displayName,formattedAddress,location,addressComponents,primaryType,types";
const G_FULL = G_BASE + ",rating,userRatingCount,priceLevel,priceRange,googleMapsUri";
const PRICE_LEVEL = { PRICE_LEVEL_FREE: [0, 0], PRICE_LEVEL_INEXPENSIVE: [10, 60], PRICE_LEVEL_MODERATE: [60, 150], PRICE_LEVEL_EXPENSIVE: [150, 400], PRICE_LEVEL_VERY_EXPENSIVE: [400, 900] };
const TYPE_CAT = [
  [/vietnamese_restaurant|noodle_house|pho/, "viet"], [/korean_restaurant|barbecue_restaurant|korean/, "han"], [/japanese|sushi|ramen|izakaya/, "nhat"], [/chinese|dim_sum|hot_pot/, "trung"], [/thai_restaurant/, "thai"],
  [/seafood/, "haisan"], [/vegetarian|vegan/, "chay"], [/american|french|italian|pizza|steak|hamburger|european|mediterranean|german|spanish|burger/, "au"],
  [/^cafe$|coffee_shop|coffee_roaster|internet_cafe|cat_cafe/, "cafe"], [/tea_house|bubble_tea|juice_shop/, "tra"], [/ice_cream|dessert|bakery|candy|confectionery|chocolate|cake/, "kem"], [/^bar$|pub|night_club|wine_bar|cocktail|bar_and_grill/, "bar"],
  [/amusement|water_park|playground|zoo|aquarium|theme_park|ferris/, "khuvuichoi"], [/tourist_attraction|museum|historical|landmark|church|temple|place_of_worship|monument|art_gallery|cultural/, "thamquan"],
  [/^park$|national_park|hiking|beach|garden|nature|campground|lake|mountain|natural_feature/, "thiennhien"], [/movie_theater|karaoke|bowling|video_arcade|casino|amusement_center|spa|massage|gym/, "giaitri"],
  [/shopping_mall|store|market|supermarket|clothing|department_store|book_store/, "muasam"], [/hotel|lodging|resort|hostel|guest_house|motel|homestay/, "luutru"],
  [/street_food|food_court|snack|meal_takeaway|meal_delivery/, "anvat"], [/restaurant|food/, "an_khac"],
];
function catFromTypes(g) {
  const list = [g.primaryType, ...(g.types || [])].filter(Boolean);
  for (const t of list) for (const [re, id] of TYPE_CAT) if (re.test(t)) return id;
  return "";
}
const kOf = m => m && m.units != null ? (+m.units + (m.nanos || 0) / 1e9) / 1000 : null; // VND → nghìn đồng
function gPriceOf(g) {
  const pr = g.priceRange;
  if (pr && (pr.startPrice || pr.endPrice)) {
    const a = kOf(pr.startPrice), b = kOf(pr.endPrice);
    if (a != null && b != null) return { min: Math.round(a), max: Math.round(b) };
    if (a != null) return { min: Math.round(a), max: Math.round(a * 1.5) };
    if (b != null) return { min: Math.round(b / 1.5), max: Math.round(b) };
  }
  const L = PRICE_LEVEL[g.priceLevel]; return L ? { min: L[0], max: L[1], lv: 1 } : null;
}
const sameName = (a, b) => { const A = fold(a).split(/[^a-z0-9]+/).filter(x => x.length > 1), B = new Set(fold(b).split(/[^a-z0-9]+/).filter(x => x.length > 1)); if (!A.length || !B.size) return true; const k = A.filter(x => B.has(x)).length; return k / Math.min(A.length, B.size) >= .5; };
/* ghi dữ liệu từ Google vào quán; không đè dữ liệu bạn đã nhập tay */
function applyG(p, g, opt = {}) {
  let ch = false; const set = (k, v) => { if (v != null && v !== "" && p[k] !== v) { p[k] = v; ch = true; } };
  set("gid", g.id);
  const lat = g.location && g.location.latitude, lng = g.location && g.location.longitude;
  if (!hasXY(p) && lat != null) { p.lat = lat; p.lng = lng; ch = true; }
  if (!p.address && g.formattedAddress) { p.address = g.formattedAddress; ch = true; }
  if (g.formattedAddress && (!p.region || opt.relocate)) {
    const loc = parseAddress(g.formattedAddress);
    const comp = t => ((g.addressComponents || []).find(c => (c.types || []).includes(t)) || {}).longText || "";
    const r = { region: loc.region || normProvince(comp("administrative_area_level_1")), district: loc.district || normUnit(comp("administrative_area_level_2") || comp("locality")), area: loc.area || normUnit(comp("sublocality_level_1") || comp("administrative_area_level_3")) };
    for (const f of FIELDS) if (r[f] && (!p[f] || opt.relocate)) { p[f] = r[f]; ch = true; }
  }
  const c = catFromTypes(g);
  if (c && (!p.cat || !CAT[p.cat] || ["an_khac", "khac", "uong_khac"].includes(p.cat))) { p.cat = c; ch = true; }
  if (g.rating != null) { set("grating", g.rating); set("gcount", g.userRatingCount); }
  const gp = gPriceOf(g); if (gp && JSON.stringify(gp) !== JSON.stringify(p.gprice)) { p.gprice = gp; ch = true; }
  return ch;
}
async function gSearch(p, mask) {
  const key = cfg("placesApiKey");
  const body = { textQuery: [p.name, p.address || [p.area, p.district, p.region].filter(Boolean).join(", ")].filter(Boolean).join(", "), languageCode: "vi", regionCode: "VN", pageSize: 1 };
  if (hasXY(p)) body.locationBias = { circle: { center: { latitude: p.lat, longitude: p.lng }, radius: 800 } };
  const r = await fetch("https://places.googleapis.com/v1/places:searchText", { method: "POST", headers: { "X-Goog-Api-Key": key, "Content-Type": "application/json", "X-Goog-FieldMask": mask.split(",").map(x => "places." + x).join(",") }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw gErr(j, r.status);
  const g = j.places && j.places[0]; if (!g) return null;
  const nm = g.displayName && g.displayName.text;
  if (nm && !sameName(p.name, nm) && !(hasXY(p) && g.location && kmBetween(p, { lat: g.location.latitude, lng: g.location.longitude }) < .15)) return null; // trùng tên kém → bỏ, tránh gán nhầm quán
  return g;
}
async function gPlace(p) {
  const key = cfg("placesApiKey");
  if (gCache.has(p.id)) return gCache.get(p.id);
  const H = { "X-Goog-Api-Key": key, "Content-Type": "application/json" };
  if (!p.gid) {
    const g = await gSearch(p, G_BASE); if (!g) return null;
    p.gid = g.id; applyG(p, g); save();
  }
  const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(p.gid)}?languageCode=vi`, { headers: { ...H, "X-Goog-FieldMask": G_FULL + ",photos,reviews" } });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw gErr(j, r.status);
  if (applyG(p, j)) save();
  gCache.set(p.id, j); return j;
}
const gPhotoSrc = (ph, w = 900) => `https://places.googleapis.com/v1/${ph.name}/media?maxWidthPx=${w}&key=${encodeURIComponent(cfg("placesApiKey"))}`;
const stars = r => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));
function gBoxHtml(p, g) {
  if (!g) return `<p class="hint">Không tìm thấy quán này trên Google Maps — thử sửa tên/địa chỉ cho khớp.</p>`;
  const ph = (g.photos || []).slice(0, 10), rv = (g.reviews || []).slice(0, 5);
  const texts = (g.reviews || []).map(r => (r.text && r.text.text) || "").filter(Boolean).join("\n");
  const seen = new Set(), sug = (!(p.menu || []).length ? parseMenu(texts) : []).filter(i => { const k = fold(i.name); if (seen.has(k)) return false; seen.add(k); return true; });
  return `${sug.length ? `<button class="pill" data-act="gmenu">${I.menu}Gợi ý ${sug.length} món & giá từ đánh giá — thêm vào thực đơn</button>` : ""}<div class="g-h">${g.rating ? `<span class="rate"><b>${String(g.rating).replace(".", ",")}</b> <span class="st">${stars(g.rating)}</span> <small>(${(g.userRatingCount || 0).toLocaleString("vi-VN")} đánh giá)</small></span>` : ""}</div>
    ${ph.length ? `<div class="pics g">${ph.map((x, i) => `<button class="pic" data-gpic="${i}"><img loading="lazy" src="${esc(gPhotoSrc(x, 400))}" alt="Ảnh của ${esc(g.displayName ? g.displayName.text : p.name)}"></button>`).join("")}</div>` : ""}
    ${rv.length ? `<div class="reviews">${rv.map(r => `<div class="rv"><div class="rv-h"><b>${esc(r.authorAttribution ? r.authorAttribution.displayName : "")}</b><span class="st">${stars(r.rating || 0)}</span><small>${esc(r.relativePublishTimeDescription || "")}</small></div><p>${esc((r.text && r.text.text) || (r.originalText && r.originalText.text) || "")}</p></div>`).join("")}</div>` : ""}
    ${p.gprice ? `<p class="hint">Mức giá theo Google: ~${fmtK(p.gprice.min)}–${fmtK(p.gprice.max)}/người${p.gprice.lv ? " (ước lượng theo mức $)" : ""}. Thêm thực đơn để tính chính xác hơn.</p>` : ""}<p class="hint gattr">Ảnh & đánh giá từ Google Maps · <a href="${esc(g.googleMapsUri || mapLink(p))}" target="_blank" rel="noopener">xem tất cả trên Google Maps ›</a></p>`;
}
async function loadGoogle(p, box) {
  box.innerHTML = `<p class="hint"><span class="spin"></span> Đang lấy ảnh & đánh giá từ Google Maps…</p>`;
  try { const g = await gPlace(p); if (sheetId === p.id) { box.innerHTML = gBoxHtml(p, g); box.dataset.loaded = "1"; } }
  catch (e) { box.innerHTML = `<p class="hint">Không lấy được từ Google: ${esc(e.message)}</p><div class="btns"><button class="pill" data-act="gload">Thử lại</button><button class="pill" data-act="gkey">Kiểm tra / đổi khóa</button></div>`; }
}

/* ---------- xem ảnh toàn màn hình: vuốt trái/phải để chuyển, vuốt xuống để đóng ---------- */
const lb = { items: [], i: 0, p: null };
function openLightbox(p, items, i) {
  lb.items = items; lb.i = i; lb.p = p;
  $("#lb").classList.add("open"); document.body.classList.add("lb-open");
  drawLightbox();
}
function closeLightbox() { $("#lb").classList.remove("open"); document.body.classList.remove("lb-open"); lb.items = []; }
async function drawLightbox() {
  const it = lb.items[lb.i]; if (!it) return closeLightbox();
  const img = $("#lbImg"), info = $("#lbInfo");
  $("#lbCount").textContent = `${lb.i + 1}/${lb.items.length}`;
  img.removeAttribute("src");
  if (it.g) {
    img.src = gPhotoSrc(it.g, 1600);
    const a = (it.g.authorAttributions || [])[0];
    info.innerHTML = `<p class="lb-attr">Ảnh từ Google Maps${a ? ` · <a href="${esc(a.uri || "#")}" target="_blank" rel="noopener">${esc(a.displayName)}</a>` : ""}</p>`;
    return;
  }
  const ph = it.ph, p = lb.p;
  const items = [...new Set((p.menu || []).map(m => m.name).filter(Boolean))];
  info.innerHTML = `<div class="chips lb-tags">${Object.entries(PTAG).map(([k, [ic, n]]) => `<button class="chip" data-lbtag="${k}" aria-pressed="${ph.tag === k}">${ic} ${n}</button>`).join("")}</div>
    ${items.length && ph.tag === "mon" ? `<label class="lb-item">Món:<select data-lbitem><option value="">— chưa gắn món —</option>${items.map(n => `<option ${n === ph.item ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` : ""}
    <button class="pill danger" data-lbdel>${I.trash}Xóa ảnh</button>`;
  const u = await picURL(ph.id); if (lb.items[lb.i] === it && u) img.src = u;
}
function lbStep(d) { if (lb.items.length < 2) return; lb.i = (lb.i + d + lb.items.length) % lb.items.length; drawLightbox(); }
function setupLightbox() {
  const box = $("#lb");
  box.addEventListener("click", async e => {
    if (e.target.closest("[data-lbclose]") || e.target === box || e.target.id === "lbStage") return closeLightbox();
    if (e.target.closest("[data-lbprev]")) return lbStep(-1);
    if (e.target.closest("[data-lbnext]")) return lbStep(1);
    const it = lb.items[lb.i]; if (!it || !it.ph) return;
    const t = e.target.closest("[data-lbtag]");
    if (t) { it.ph.tag = t.dataset.lbtag; if (it.ph.tag !== "mon") it.ph.item = ""; save(); drawLightbox(); refreshPics(lb.p); return; }
    if (e.target.closest("[data-lbdel]")) {
      if (!(await askConfirm("Xóa ảnh này?", "Xóa"))) return;
      lb.p.photos = lb.p.photos.filter(x => x.id !== it.ph.id); idb.del(it.ph.id).catch(() => {}); save();
      lb.items.splice(lb.i, 1); if (lb.i >= lb.items.length) lb.i = lb.items.length - 1;
      refreshPics(lb.p); if (!lb.items.length) closeLightbox(); else drawLightbox();
    }
  });
  box.addEventListener("change", e => {
    const it = lb.items[lb.i];
    if (it && it.ph && e.target.matches("[data-lbitem]")) { it.ph.item = e.target.value; save(); refreshPics(lb.p); }
  });
  let x0 = null, y0 = 0, dx = 0, dy = 0;
  const img = $("#lbImg");
  box.addEventListener("touchstart", e => { if (e.target.closest("#lbInfo,button,select")) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = dy = 0; img.style.transition = "none"; }, { passive: true });
  box.addEventListener("touchmove", e => {
    if (x0 == null || e.touches.length > 1) return;
    dx = e.touches[0].clientX - x0; dy = e.touches[0].clientY - y0;
    if (Math.abs(dy) > Math.abs(dx) && dy > 0) { img.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 300) / 1200})`; box.style.setProperty("--lbo", String(1 - Math.min(dy, 300) / 400)); }
    else img.style.transform = `translateX(${dx}px)`;
    e.preventDefault();
  }, { passive: false });
  const end = () => {
    if (x0 == null) return; x0 = null; img.style.transition = ""; img.style.transform = ""; box.style.removeProperty("--lbo");
    if (dy > 110 && Math.abs(dy) > Math.abs(dx)) closeLightbox();
    else if (Math.abs(dx) > 60) lbStep(dx < 0 ? 1 : -1);
  };
  box.addEventListener("touchend", end); box.addEventListener("touchcancel", end);
  document.addEventListener("keydown", e => {
    if (!box.classList.contains("open")) return;
    if (e.key === "ArrowRight") lbStep(1); else if (e.key === "ArrowLeft") lbStep(-1);
  });
}

/* ---------- mục “Hình ảnh” trong bảng chi tiết ---------- */
let picTag = "";
function picsHtml(p) {
  const all = p.photos || [];
  const list = all.filter(x => !picTag || x.tag === picTag);
  const cnt = k => all.filter(x => x.tag === k).length;
  const addTag = picTag || "mon";
  return `<div class="seg sm pic-tabs" role="group" aria-label="Lọc ảnh"><button data-ptag="" aria-pressed="${!picTag}">Tất cả ${all.length || ""}</button>${Object.entries(PTAG).map(([k, [ic, n]]) => `<button data-ptag="${k}" aria-pressed="${picTag === k}">${ic} ${n}${cnt(k) ? " " + cnt(k) : ""}</button>`).join("")}</div>
    <div class="pics">
      <label class="pic add"><input type="file" accept="image/*" multiple hidden data-addpic="${addTag}">${I.cam}<small>Thêm ảnh ${PTAG[addTag][1].toLowerCase()}</small></label>
      ${list.map(x => `<button class="pic" data-pic-open="${x.id}"><img data-pic="${x.id}" alt="${esc(PTAG[x.tag] ? PTAG[x.tag][1] : "Ảnh")}${x.item ? ": " + esc(x.item) : ""}"><span class="pt">${PTAG[x.tag] ? PTAG[x.tag][0] : ""}</span>${x.item ? `<span class="pn">${esc(x.item)}</span>` : ""}</button>`).join("")}
    </div>`;
}
function refreshPics(p) {
  if (!p || sheetId !== p.id) return;
  const b = $("#picsBox", sheetBody); if (b) { b.innerHTML = picsHtml(p); hydratePics(b); }
  const r = $("#menuRows", sheetBody); if (r && !r.contains(document.activeElement)) { r.innerHTML = menuRowsHtml(p.menu, p.photos); hydratePics(r); }
}

function setTheme(t) {
  lsSet("sodiadiem.theme", t); document.documentElement.dataset.theme = t;
  const dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  const m = $('meta[name="theme-color"]'); if (m) m.content = dark ? "#25233d" : "#d9dcff";
}

/* ---------- khoảng cách & thời gian đi từ vị trí đã chọn ---------- */
const MODES = { walk: ["🚶", "Đi bộ", 4.8, 0, "walking"], moto: ["🛵", "Xe máy", 24, 2, "two-wheeler"], car: ["🚗", "Ô tô", 19, 4, "driving"] };
let origin = null; try { origin = JSON.parse(lsGet("sodiadiem.origin") || "null"); } catch (e) { origin = null; }
let tmode = MODES[lsGet("sodiadiem.mode")] ? lsGet("sodiadiem.mode") : "moto";
const hasXY = p => p && p.lat != null && p.lng != null && !isNaN(p.lat);
function kmBetween(a, b) {
  const R = 6371, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/* ước tính theo đường phố: đường đi ≈ 1,35 × đường chim bay; tốc độ trung bình trong phố */
function travel(p, mode = tmode) {
  if (!origin || !hasXY(p)) return null;
  const km = kmBetween(origin, p) * 1.35, M = MODES[mode];
  return { km, min: Math.max(1, Math.round(km / M[2] * 60 + (km > 0.3 ? M[3] : 0))) };
}
const fmtKm = km => km < 1 ? Math.round(km * 1000 / 10) * 10 + " m" : String(+km.toFixed(km < 10 ? 1 : 0)).replace(".", ",") + " km";
const fmtMin = m => m < 60 ? m + " phút" : Math.floor(m / 60) + " giờ " + (m % 60 ? (m % 60) + "′" : "");
function travelChip(p) { const t = travel(p); return t ? `<small class="tv">${MODES[tmode][0]} ${fmtMin(t.min)} · ${fmtKm(t.km)}</small>` : ""; }
function dirLink(p, mode = tmode) {
  const q = new URLSearchParams({ api: "1", destination: hasXY(p) ? `${p.lat},${p.lng}` : [p.name, p.address].filter(Boolean).join(", "), travelmode: MODES[mode][4] });
  if (origin) q.set("origin", `${origin.lat},${origin.lng}`);
  return "https://www.google.com/maps/dir/?" + q;
}
function saveOrigin(o) { origin = o; lsSet("sodiadiem.origin", o ? JSON.stringify(o) : ""); }
function hereNow(silent = false) {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("trình duyệt không hỗ trợ định vị"));
    navigator.geolocation.getCurrentPosition(
      pos => { saveOrigin({ type: "here", name: "Vị trí hiện tại", lat: pos.coords.latitude, lng: pos.coords.longitude, at: Date.now() }); res(origin); },
      err => rej(new Error(err.code === 1 ? "bạn chưa cho phép dùng vị trí (Cài đặt iPhone → Safari → Vị trí)" : "không lấy được vị trí")),
      { enableHighAccuracy: !silent, timeout: 12000, maximumAge: 120000 });
  });
}
function originBar() {
  const o = origin;
  return `<button class="origin" data-act="origin">${I.pin}<span>${o ? `Từ <b>${esc(o.name)}</b>` : "Chọn vị trí xuất phát để xem số phút đi"}</span><span class="om">${MODES[tmode][0]} ${MODES[tmode][1]}</span></button>`;
}
function openOrigin() {
  const withXY = db.places.filter(hasXY);
  openModal(`${dlgHead("Đi từ đâu?")}
    <div class="seg" role="group" aria-label="Phương tiện">${Object.entries(MODES).map(([k, m]) => `<button data-mode="${k}" aria-pressed="${tmode === k}">${m[0]} ${m[1]}</button>`).join("")}</div>
    <button class="pill primary big-btn" data-o="here">${I.pin}Dùng vị trí hiện tại của tôi</button>
    <label class="fld">Hoặc chọn một nơi (quán đã lưu, hoặc gõ địa chỉ rồi bấm Tìm)<input id="oq" placeholder="VD: nhà, 111 Xóm Chiếu Quận 4, tên quán…" autocomplete="off"></label>
    <div class="btns"><button class="pill" data-o="geo">${I.map}Tìm địa chỉ này</button>${origin ? `<button class="pill" data-o="off">${I.x}Tắt khoảng cách</button>` : ""}</div>
    <div id="oRes" class="o-res"></div>
    <p class="hint">Thời gian là <b>ước tính</b> theo khoảng cách (${withXY.length}/${db.places.length} địa điểm có tọa độ). Bấm <b>Chỉ đường</b> trong từng quán để Google Maps tính chính xác theo giao thông lúc đó.</p>`, "Vị trí xuất phát");
  const box = $("#oRes", modalBody), inp = $("#oq", modalBody);
  const refreshSheet = () => { const sp = sheetId && byId(sheetId); const el = sp && $(".pinfo", sheetBody); if (el) el.outerHTML = placeInfoHtml(sp); };
  const pick = o => { saveOrigin(o); closeModal(); render(); refreshSheet(); toast("Tính khoảng cách từ: " + o.name); };
  const showSaved = () => {
    const t = fold(inp.value.trim()); if (!t) { box.innerHTML = ""; return; }
    const hits = withXY.filter(p => fold(p.name + " " + p.address).includes(t)).slice(0, 8);
    box.innerHTML = hits.map(p => `<button class="o-item" data-pid="${p.id}"><b>${esc(p.name)}</b><small>${esc(p.address || [p.area, p.district, p.region].filter(Boolean).join(", "))}</small></button>`).join("");
  };
  inp.addEventListener("input", showSaved);
  modalBody.addEventListener("click", async e => {
    const m = e.target.closest("[data-mode]");
    if (m) { tmode = m.dataset.mode; lsSet("sodiadiem.mode", tmode); $$("[data-mode]", modalBody).forEach(b => b.setAttribute("aria-pressed", b === m)); render(); refreshSheet(); return; }
    const it = e.target.closest("[data-pid]"); if (it) { const p = byId(it.dataset.pid); return pick({ type: "place", name: p.name, lat: p.lat, lng: p.lng }); }
    const gi = e.target.closest("[data-glat]"); if (gi) return pick({ type: "addr", name: gi.dataset.name, lat: +gi.dataset.glat, lng: +gi.dataset.glng });
    const b = e.target.closest("[data-o]"); if (!b) return;
    if (b.dataset.o === "off") { saveOrigin(null); closeModal(); render(); refreshSheet(); return; }
    if (b.dataset.o === "here") { b.disabled = true; try { pick(await hereNow()); } catch (err) { toast("Không định vị được: " + err.message); } finally { b.disabled = false; } return; }
    if (b.dataset.o === "geo") {
      const q = inp.value.trim(); if (!q) return inp.focus();
      box.innerHTML = `<p class="hint"><span class="spin"></span> Đang tìm…</p>`;
      try {
        const r = await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=vi&countrycodes=vn&q=" + encodeURIComponent(q));
        const j = await r.json();
        box.innerHTML = j.length ? j.map(x => `<button class="o-item" data-glat="${x.lat}" data-glng="${x.lon}" data-name="${esc(q)}"><b>${esc(x.name || q)}</b><small>${esc(x.display_name)}</small></button>`).join("") : `<p class="hint">Không tìm thấy — thử ghi rõ hơn (số nhà, đường, quận).</p>`;
      } catch (err) { box.innerHTML = `<p class="hint">Lỗi: ${esc(err.message)}</p>`; }
    }
  });
}
function travelBox(p) {
  if (!hasXY(p)) return `<p class="hint">Chưa có tọa độ — bấm “Tìm vị trí tự động” bên dưới để tính số phút đi.</p>`;
  if (!origin) return `<button class="pill" data-act="origin">${I.pin}Chọn vị trí xuất phát để xem số phút đi</button>`;
  return `<div class="tvs">${Object.entries(MODES).map(([k, m]) => { const t = travel(p, k); return `<a class="tvm${k === tmode ? " on" : ""}" href="${esc(dirLink(p, k))}" target="_blank" rel="noopener"><span>${m[0]}</span><b>${fmtMin(t.min)}</b><small>${m[1]} · ${fmtKm(t.km)}</small></a>`; }).join("")}</div>
    <p class="hint">Từ ${esc(origin.name)} · ước tính, chạm một ô để mở chỉ đường Google Maps. <button class="linkbtn" data-act="origin">Đổi</button></p>`;
}
function placeInfoHtml(p) {
  const addr = p.address || [p.area, p.district, p.region].filter(Boolean).join(", ");
  return `<div class="pinfo">
    <div class="pa">${I.pin}<span>${addr ? esc(addr) : "<i>Chưa có địa chỉ</i>"}</span></div>
    ${travelBox(p)}
    <div class="btns"><a class="pill primary" href="${esc(dirLink(p))}" target="_blank" rel="noopener">${I.dir}Chỉ đường</a><a class="pill" href="${esc(mapLink(p))}" target="_blank" rel="noopener">${I.map}Xem trên Google Maps</a></div></div>`;
}
function nearSections(list, level) {
  if (!origin) return `<div class="empty">${originBar()}</div>`;
  const a = list.filter(hasXY).map(p => [p, travel(p).km]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
  const b = list.filter(p => !hasXY(p));
  return `<div class="tier"><div class="group-h">Gần ${esc(origin.name)} nhất</div>${a.map(p => rowHtml(p, level)).join("") || `<p class="hint" style="padding:12px 16px">Chưa có địa điểm nào có tọa độ.</p>`}</div>
    ${b.length ? `<details class="tier nomenu"><summary>${I.chev}<h3>Chưa có tọa độ</h3><span class="n">${b.length}</span></summary>${b.map(p => rowHtml(p, level)).join("")}</details>` : ""}`;
}

/* ---------- nhập danh sách chia sẻ / đang theo dõi (Takeout không xuất các danh sách này) ---------- */
function listIdFrom(s) {
  s = String(s || "").trim();
  const m = s.match(/placelists\/list\/([A-Za-z0-9_-]{12,})/) || s.match(/!2s([A-Za-z0-9_-]{12,})/) || s.match(/[?&](?:id|list)=([A-Za-z0-9_-]{12,})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{16,}$/.test(s) ? s : "";
}
const listDataUrl = (id, v = 0) => "https://www.google.com/maps/preview/entitylist/getlist?authuser=0&hl=vi&gl=vn&pb=" + (v ? `!1m1!1s${id}!2e2!3e2!4i500!16b1` : `!1m4!1s${id}!2e1!3m1!1e1!2e2!3e2!4i2000!16b1`);
function cidUrl(s) { const m = /0x[0-9a-f]+:(0x[0-9a-f]+)/i.exec(s || ""); try { return m ? "https://maps.google.com/?cid=" + BigInt(m[1]).toString() : ""; } catch (e) { return ""; } }
/* đọc dữ liệu thô của Google (bắt đầu bằng )]}') — tìm từng địa điểm theo hình dạng dữ liệu */
function parseGoogleList(text) {
  const i = text.indexOf("["); if (i < 0) throw new Error("không thấy dữ liệu — hãy chép toàn bộ trang");
  const j = JSON.parse(text.slice(i));
  const strs = (x, out = []) => { if (typeof x === "string") out.push(x); else if (Array.isArray(x)) x.forEach(y => strs(y, out)); return out; };
  const xy = x => { if (!Array.isArray(x)) return null; if (x.length >= 4 && typeof x[2] === "number" && typeof x[3] === "number" && Math.abs(x[2]) <= 90 && Math.abs(x[3]) <= 180 && (x[2] || x[3])) return { lat: x[2], lng: x[3] }; for (const y of x) { const r = xy(y); if (r) return r; } return null; };
  let items = j && j[0] && Array.isArray(j[0][8]) ? j[0][8] : null;
  if (!items) { // dự phòng: mảng lớn nhất có phần tử chứa tọa độ
    let best = []; const walk = x => { if (!Array.isArray(x)) return; if (x.length > best.length && x.filter(y => Array.isArray(y) && xy(y)).length > x.length / 2) best = x; x.forEach(walk); };
    walk(j); items = best;
  }
  const listName = j && j[0] && typeof j[0][4] === "string" ? j[0][4] : "";
  const out = [];
  for (const it of items) {
    if (!Array.isArray(it)) continue;
    const c = xy(it[1]) || xy(it);
    const all = strs(it);
    const name = typeof it[2] === "string" && it[2] ? it[2] : all.find(s => s.length > 1 && !/^0x|^https?:/.test(s)) || "";
    const inner = strs(it[1] || []);
    const address = inner.filter(s => s.includes(",") && s !== name && !/^https?:/.test(s)).sort((a, b) => b.length - a.length)[0] || "";
    const fid = all.find(s => /^0x[0-9a-f]+:0x[0-9a-f]+$/i.test(s)) || "";
    const note = typeof it[3] === "string" ? it[3] : "";
    if (!name && !c) continue;
    out.push({ name, address, note, lat: c ? c.lat : null, lng: c ? c.lng : null, url: cidUrl(fid) || (c ? `https://www.google.com/maps/search/${encodeURIComponent(name)}/@${c.lat},${c.lng},17z` : "") });
  }
  return { listName, places: out };
}
function bookmarklet() {
  const app = location.origin + location.pathname.replace(/index\.html$/, "");
  const code = `(async()=>{const h=location.href;const m=h.match(/placelists\\/list\\/([\\w-]{12,})/)||h.match(/!2s([\\w-]{12,})/);if(!/google\\./.test(location.host)||!m){alert('Sổ Địa Điểm: hãy mở một danh sách trong Google Maps (máy tính) rồi bấm lại.');return}const id=m[1];let t='';for(const pb of ['!1m4!1s'+id+'!2e1!3m1!1e1!2e2!3e2!4i2000!16b1','!1m1!1s'+id+'!2e2!3e2!4i500!16b1']){try{const r=await fetch('/maps/preview/entitylist/getlist?authuser=0&hl=vi&gl=vn&pb='+pb);if(r.ok){t=await r.text();if(t.length>300)break}}catch(e){}}if(t.length<300){alert('Sổ Địa Điểm: Google không trả dữ liệu danh sách này.');return}const h1=document.querySelector('h1');const name=h1?h1.innerText.trim():'';const w=window.open('${app}#/','sodiadiem');let n=0,ok=false;addEventListener('message',e=>{if(e.data&&e.data.sddOk){ok=true;}});const iv=setInterval(()=>{if(ok||++n>40){clearInterval(iv);return}w.postMessage({sdd:1,name,text:t},'${location.origin}')},600)})()`;
  return "javascript:" + encodeURIComponent(code);
}
let lastImportKey = "";
window.addEventListener("message", e => {
  const d = e.data;
  if (!d || !d.sdd || !/^https:\/\/www\.google\.[a-z.]+$/.test(e.origin)) return;
  try { e.source.postMessage({ sddOk: 1 }, e.origin); } catch (err) { /* bỏ qua */ }
  const key = (d.name || "") + d.text.length; if (key === lastImportKey) return; lastImportKey = key;
  try {
    const r = parseGoogleList(String(d.text));
    if (!r.places.length) throw new Error("không đọc được địa điểm nào");
    const cl = cleanListName(d.name || r.listName || "Danh sách đã lưu"), list = cl.name;
    const out = { add: 0, upd: 0 };
    for (const p of r.places) upsert({ ...p, src: "list" }, list, out);
    setListMeta(list, cl.ic ? { k: "follow", ic: cl.ic } : { k: "follow" });
    save(); go([], { l: list, p: null, c: "" });
    toast(`Đã nhập “${list}”: ${out.add} mới, ${out.upd} cập nhật (${r.places.length} địa điểm)`);
  } catch (err) { toast("Không nhập được danh sách: " + err.message); }
});
function openSharedImport(box) {
  box.innerHTML = `<div class="stp fast"><b>⚡ Cách nhanh nhất (máy tính, Chrome/Edge) — làm 1 lần:</b>
      <span>Bật thanh dấu trang (<b>Ctrl+Shift+B</b>), rồi <b>kéo nút này lên thanh dấu trang</b>: <a class="pill primary bm" href="${esc(bookmarklet())}" onclick="event.preventDefault();alert('Hãy KÉO nút này lên thanh dấu trang, đừng bấm.')">📥 Nhập vào Sổ</a></span>
      <span>Sau đó mỗi danh sách: mở Google Maps trên máy tính → <b>Đã lưu</b> → bấm vào danh sách (vd “nhăm nhăm”) → bấm dấu trang <b>📥 Nhập vào Sổ</b>. Sổ tự mở và nhập cả danh sách, đúng tên.</span></div>
    <p class="hint" style="text-align:center">— hoặc làm tay —</p>
    <p>Danh sách bạn <b>theo dõi / được chia sẻ</b> (như “nhăm nhăm”, “Q3 - PN - TB”) <b>không có trong Google Takeout</b>. Nhập từng danh sách theo 3 bước — làm trên <b>máy tính</b> (Chrome/Edge):</p>
    <div class="stp"><b>Bước 1.</b> Dán link chia sẻ của danh sách (lấy trong app Google Maps: Đã lưu → <b>⋯</b> → <b>Chia sẻ</b>).
      <div class="row2"><input id="slUrl" placeholder="https://maps.app.goo.gl/…" autocomplete="off"><button class="pill" data-sl="paste1">Dán</button></div>
      <div id="slStep1" class="hint"></div></div>
    <div class="stp"><b>Bước 2.</b> <button class="pill primary" data-sl="open" id="slOpen" disabled>${I.map}Mở dữ liệu danh sách</button> <button class="linkbtn" data-sl="open2">thử link dự phòng</button>
      <p class="hint">Tab mới hiện một khối chữ dài bắt đầu bằng <code>)]}'</code>. Bấm <b>Ctrl+A</b> → <b>Ctrl+C</b> rồi quay lại tab này.<br>Nếu tab mới báo lỗi / trang trắng: bấm “thử link dự phòng”.</p></div>
    <div class="stp"><b>Bước 3.</b> Dán dữ liệu vừa chép:
      <div class="row2"><textarea id="slData" rows="3" placeholder=")]}' [[…"></textarea><button class="pill" data-sl="paste2">Dán</button></div>
      <label class="fld">Tên danh sách trong sổ<input id="slName" placeholder="VD: nhăm nhăm" list="dlList"></label>
      <button class="pill primary" data-sl="go">${I.check}Nhập danh sách</button></div>
    <div class="result" id="slRes" hidden></div>`;
  const url = $("#slUrl", box), s1 = $("#slStep1", box), openB = $("#slOpen", box);
  const check = () => {
    const v = url.value.trim(), id = listIdFrom(v);
    openB.disabled = !id;
    if (!v) s1.innerHTML = "";
    else if (id) s1.innerHTML = `✓ Đã nhận mã danh sách <code>${esc(id.slice(0, 10))}…</code> — sang bước 2.`;
    else if (/goo\.gl|maps\.app/.test(v)) s1.innerHTML = `Đây là link rút gọn — trang này không tự mở được. <a href="${esc(v)}" target="_blank" rel="noopener"><b>Bấm vào đây để mở link</b></a>, đợi bản đồ hiện danh sách bên trái, rồi <b>chép địa chỉ trên thanh địa chỉ của tab đó</b> (dài, có <code>placelists</code> hoặc <code>!2s</code>) và dán đè vào ô trên.`;
    else s1.innerHTML = `Chưa thấy mã danh sách trong link này. Link đúng có dạng <code>…/maps/placelists/list/…</code> hoặc chứa <code>!2s…</code>.`;
  };
  url.addEventListener("input", check);
  const paste = async el => { try { el.value = await navigator.clipboard.readText(); el.dispatchEvent(new Event("input")); } catch (e) { el.focus(); toast("Trình duyệt chặn — bấm Ctrl+V vào ô"); } };
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-sl]"); if (!b) return;
    const k = b.dataset.sl;
    if (k === "paste1") return paste(url);
    if (k === "paste2") return paste($("#slData", box));
    if (k.startsWith("open")) {
      const id = listIdFrom(url.value);
      if (!id) { check(); return toast("Làm xong bước 1 trước"); }
      window.open(listDataUrl(id, k === "open2" ? 1 : 0), "_blank", "noopener");
      return;
    }
    const res = $("#slRes", box); res.hidden = false;
    const raw = $("#slData", box).value.trim();
    if (!raw) { res.innerHTML = "Ô bước 3 còn trống — làm bước 2 để lấy dữ liệu rồi dán vào."; return; }
    if (/^https?:\/\//.test(raw)) { res.innerHTML = "Ô bước 3 cần <b>khối dữ liệu</b> (bắt đầu bằng <code>)]}'</code>), không phải link. Link dán ở bước 1."; return; }
    try {
      const r = parseGoogleList(raw);
      if (!r.places.length) throw new Error("không đọc được địa điểm nào");
      const cl = cleanListName($("#slName", box).value.trim() || r.listName || "Danh sách chia sẻ"), list = cl.name;
      const out = { add: 0, upd: 0 };
      for (const p of r.places) upsert({ ...p, src: "list" }, list, out);
      setListMeta(list, cl.ic ? { k: "follow", ic: cl.ic } : { k: "follow" });
      save(); render();
      res.innerHTML = `<b>Xong!</b> Danh sách <b>${esc(list)}</b>: thêm mới ${out.add}, cập nhật ${out.upd} (đọc được ${r.places.length} địa điểm). <a href="${hashFor([], { l: list, p: null, c: "" })}" data-close>Mở danh sách ›</a>`;
    } catch (err) { res.innerHTML = `Lỗi: ${esc(err.message)}. Hãy chắc là đã chép <b>toàn bộ</b> trang dữ liệu (Ctrl+A rồi Ctrl+C). Nếu vẫn lỗi, chụp màn hình tab dữ liệu gửi cho người làm app.`; }
  });
}

/* ---------- tìm địa chỉ hàng loạt cho mục chưa có vùng ---------- */
async function enrichOne(p, full) {
  const g = await gSearch(p, full ? G_FULL : G_BASE);
  if (!g) return false;
  applyG(p, g); p.genr = full ? 2 : 1; return true;
}
async function fillAddresses(todo, onStep, stop, full = false) {
  const useG = !!cfg("placesApiKey"); let ok = 0;
  for (let i = 0; i < todo.length && !stop(); i++) {
    const p = todo[i]; onStep(i, p);
    try {
      if (useG) { if (await enrichOne(p, full)) ok++; else p.genr = full ? 2 : 1; }
      else {
        const r = await lookup(p);
        if (r && (r.region || r.address)) {
          if (!hasXY(p) && r.lat != null) { p.lat = r.lat; p.lng = r.lng; }
          if (!p.address && r.address) p.address = r.address;
          for (const f of FIELDS) if (r[f]) p[f] = r[f];
          ok++;
        }
      }
      if (i % 10 === 9) save();
    } catch (err) { if (err.fatal) { save(); throw err; } }
    await new Promise(r => setTimeout(r, useG ? 80 : 1100));
  }
  save();
  return ok;
}
function openGKey() {
  openModal(`${dlgHead("Ảnh & đánh giá Google tự hiện")}
    <p>Google chỉ cho lấy ảnh & đánh giá qua <b>Places API</b> bằng khóa riêng của bạn (miễn phí trong hạn mức hằng tháng; ảnh & đánh giá được tải trực tiếp mỗi lần xem, không lưu lại).</p>
    <ol class="steps"><li>Vào <b>console.cloud.google.com</b> (cùng dự án đã tạo đăng nhập) → ô tìm kiếm gõ <b>Places API (New)</b> → <b>Enable</b>. Google có thể yêu cầu gắn thẻ thanh toán (vẫn không mất tiền nếu dùng trong hạn mức miễn phí).</li>
      <li><b>APIs & Services → Credentials → Create credentials → API key</b>.</li>
      <li>Bấm vào khóa vừa tạo → <b>Application restrictions: Websites</b> → thêm <code>https://uyenphuowng-cyber.github.io/*</code>; <b>API restrictions</b> → chọn <b>Places API (New)</b> → Save.</li>
      <li>Dán khóa (bắt đầu bằng <code>AIza</code>) vào ô dưới.</li></ol>
    <label class="fld">Khóa Places API<input name="gk" value="${esc(cfg("placesApiKey"))}" placeholder="AIza…" autocomplete="off"></label>
    <div class="btns"><button class="pill primary" data-k="save">${I.check}Lưu</button><button class="pill" data-k="test">Kiểm tra khóa</button></div>
    <p class="hint" id="gkRes">Khóa Gemini trong Google AI Studio (bắt đầu AQ.) không dùng được cho việc này.</p>`, "Khóa Google");
  modalBody.addEventListener("click", async e => {
    const kb = e.target.closest("[data-k]"); if (!kb) return;
    if (kb.dataset.k === "test") {
      const v = $("[name=gk]", modalBody).value.trim(), res = $("#gkRes", modalBody);
      if (!v) return toast("Dán khóa vào ô trước");
      res.innerHTML = `<span class="spin"></span> Đang thử với Google…`;
      try {
        const r = await fetch("https://places.googleapis.com/v1/places:searchText", { method: "POST", headers: { "X-Goog-Api-Key": v, "Content-Type": "application/json", "X-Goog-FieldMask": "places.id,places.displayName" }, body: JSON.stringify({ textQuery: "Nhà thờ Đức Bà Sài Gòn", pageSize: 1 }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { const er = gErr(j, r.status); res.innerHTML = `❌ ${esc(er.message)}`; }
        else res.innerHTML = `✅ Khóa dùng được (tìm thấy: ${esc((j.places && j.places[0] && j.places[0].displayName && j.places[0].displayName.text) || "ok")}). Bấm <b>Lưu</b>.`;
      } catch (err) { res.innerHTML = `❌ Không kết nối được tới Google (${esc(err.message)}). Có thể khóa đang chặn trang này (Website restrictions).`; }
      return;
    }
    const v = $("[name=gk]", modalBody).value.trim();
    if (v && /^AQ\./.test(v)) return toast("Đây là khóa Gemini (AI Studio), không dùng được cho Google Maps — tạo khóa mới trong Google Cloud → Credentials");
    if (v && !/^AIza[\w-]{30,}$/.test(v)) return toast("Khóa Places phải bắt đầu bằng AIza…");
    lsSet("sodiadiem.cfg.placesApiKey", v); closeModal(); toast(v ? "Đã lưu — mở quán là tự hiện ảnh & đánh giá" : "Đã xóa khóa");
    if (sheetId) openPlace(sheetId);
  });
}
function openFill() {
  const useG = !!cfg("placesApiKey");
  const real = db.places.filter(p => !notPlace(p));
  const need = lv => real.filter(p => (p.genr || 0) < lv || (!p.region && !(p.genr >= 1 && !useG)));
  openModal(`${dlgHead(useG ? "Tự động bổ sung từ Google" : "Tìm địa chỉ tự động")}
    ${useG ? `<p>App tự tìm từng quán trên Google Maps rồi điền sẵn — <b>bạn không phải nhập tay</b>:</p>
      <label class="fld"><span><input type="radio" name="fm" value="1" checked> <b>Cơ bản</b>: địa chỉ, tọa độ, vùng/quận/phường, loại quán <small>(${need(1).length} quán cần làm)</small></span>
        <span><input type="radio" name="fm" value="2"> <b>Đầy đủ</b>: + số sao, mức giá/người (để chia theo giá khi chưa có thực đơn) <small>(${need(2).length} quán)</small></span></label>
      <p class="hint">Google không công bố thực đơn từng món, nên mức giá lấy từ khoảng giá Google công bố (nếu quán có). Chế độ Cơ bản dùng nhóm tính phí thấp hơn; cả hai đều có hạn mức miễn phí hằng tháng (Cơ bản nhiều hơn Đầy đủ nhiều) — nhiều quán thì làm dần qua các tháng hoặc đặt ngân sách trong Google Cloud → Billing. Có thể dừng bất cứ lúc nào, lần sau làm tiếp.</p>`
      : `<p>${need(1).length} địa điểm chưa có vùng / quận / phường.</p><p class="hint">Chưa có khóa Google Places nên dùng <b>OpenStreetMap</b> (miễn phí, 1 mục/giây). Quán nhỏ thường không tìm được theo tên. Muốn tự động đầy đủ (địa chỉ, loại, giá, ảnh): <button class="linkbtn" data-f="key">thêm khóa Google</button>.</p>`}
    <div class="progress" id="fProg" hidden><i></i></div><p class="hint" id="fHint"></p>
    <div class="btns"><button class="pill primary" data-f="go">${I.wand}Bắt đầu</button></div>`, "Tự động bổ sung");
  let stop = false; modalClose = () => { stop = true; render(); };
  modalBody.addEventListener("click", async e => {
    const b = e.target.closest("[data-f]"); if (!b) return;
    if (b.dataset.f === "key") { stop = true; return openGKey(); }
    const full = useG && $("[name=fm]:checked", modalBody).value === "2";
    const todo = need(full ? 2 : 1).sort((x, y) => !!x.region - !!y.region);
    if (!todo.length) { $("#fHint", modalBody).textContent = "Không còn quán nào cần làm."; return; }
    b.disabled = true; const bar = $("#fProg", modalBody), hint = $("#fHint", modalBody); bar.hidden = false;
    try {
      const ok = await fillAddresses(todo, (i, p) => { hint.textContent = `Đang làm ${i + 1}/${todo.length}: ${p.name}`; bar.firstChild.style.width = (i / todo.length) * 100 + "%"; }, () => stop, full);
      bar.firstChild.style.width = "100%"; hint.textContent = `Xong: bổ sung được ${ok}/${todo.length} quán.${ok < todo.length ? " Quán còn lại Google không tìm thấy: gán vùng bằng Chọn nhiều → Gán vùng." : ""}`;
    } catch (err) { hint.textContent = "Dừng vì lỗi Google: " + err.message; b.disabled = false; }
  });
}

/* ---------- dữ liệu mẫu ---------- */
function loadDemo() {
  const D = [
    ["Phở Hòa Pasteur", "260C Pasteur, Phường 8, Quận 3, Thành phố Hồ Chí Minh, Việt Nam", "Phở bò tái 85k, phở đặc biệt 110k, quẩy 5k", "Muốn đến"],
    ["Bánh mì Huỳnh Hoa", "26 Lê Thị Riêng, Phường Phạm Ngũ Lão, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Bánh mì đặc biệt 68k", "Yêu thích"],
    ["Cơm tấm Ba Ghiền", "84 Đặng Văn Ngữ, Phường 10, Quận Phú Nhuận, Thành phố Hồ Chí Minh, Việt Nam", "Cơm sườn 75k, sườn bì chả 95k", "Muốn đến"],
    ["The Workshop Coffee", "27 Ngô Đức Kế, Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Pour-over 90k; latte 75k", "Yêu thích"],
    ["Ốc Đào", "212B Nguyễn Trãi, Phường Nguyễn Cư Trinh, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Ốc len xào dừa 60k, sò điệp nướng mỡ hành 80k", "Muốn đến"],
    ["Gogi House Lê Thánh Tôn", "Lê Thánh Tôn, Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Ba chỉ bò Mỹ 189k, kimchi hầm 119k, cơm trộn 99k", "Muốn đến"],
    ["Sushi Hokkaido Sachi", "Lê Lợi, Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Sushi set 320k, ramen 145k", "Muốn đến"],
    ["Bún bò Gánh", "110 Lý Chính Thắng, Phường 8, Quận 3, Thành phố Hồ Chí Minh, Việt Nam", "", "Muốn đến"],
    ["Chè Hà Ký", "138 Châu Văn Liêm, Phường 11, Quận 5, Thành phố Hồ Chí Minh, Việt Nam", "Chè mè đen 30k, tàu hũ hạnh nhân 35k", "Yêu thích"],
    ["Kem Bạch Đằng", "26 Lê Lợi, Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Kem dừa 55k", "Yêu thích"],
    ["Phúc Long Mạc Thị Bưởi", "Mạc Thị Bưởi, Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "Trà đào 55k, trà sữa 50k", ""],
    ["Công viên Văn hóa Đầm Sen", "3 Hòa Bình, Phường 3, Quận 11, Thành phố Hồ Chí Minh, Việt Nam", "Vé vào cổng 120k, vé trọn gói 250k", "Kế hoạch du lịch"],
    ["Bảo tàng Chứng tích Chiến tranh", "28 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3, Thành phố Hồ Chí Minh, Việt Nam", "Vé 40k", "Kế hoạch du lịch"],
    ["Bún chả Hương Liên", "24 Lê Văn Hưu, Phan Chu Trinh, Hai Bà Trưng, Hà Nội, Việt Nam", "Combo Obama 90k, bún chả 50k", "Muốn đến"],
    ["Phở Thìn Lò Đúc", "13 Lò Đúc, Phạm Đình Hổ, Hai Bà Trưng, Hà Nội, Việt Nam", "Phở tái lăn 70k", "Yêu thích"],
    ["Cà phê Giảng", "39 Nguyễn Hữu Huân, Lý Thái Tổ, Hoàn Kiếm, Hà Nội, Việt Nam", "Cà phê trứng 35k", "Yêu thích"],
    ["Kem Tràng Tiền", "35 Tràng Tiền, Tràng Tiền, Hoàn Kiếm, Hà Nội, Việt Nam", "Kem que 15k, kem ốc quế 25k", "Yêu thích"],
    ["Hồ Hoàn Kiếm", "Hàng Trống, Hoàn Kiếm, Hà Nội, Việt Nam", "", "Kế hoạch du lịch"],
    ["Bánh căn Nhà Chung", "1 Nhà Chung, Phường 3, Đà Lạt, Lâm Đồng, Việt Nam", "Bánh căn trứng 40k", "Kế hoạch du lịch"],
    ["Là Việt Coffee", "200 Nguyễn Công Trứ, Phường 8, Đà Lạt, Lâm Đồng, Việt Nam", "", "Kế hoạch du lịch"],
    ["Thung lũng Tình Yêu", "Mai Anh Đào, Phường 8, Đà Lạt, Lâm Đồng, Việt Nam", "Vé 250k", "Kế hoạch du lịch"],
    ["Mì Quảng Bà Mua", "19 Trần Bình Trọng, Hải Châu, Đà Nẵng, Việt Nam", "Mì Quảng đặc biệt 45k", "Kế hoạch du lịch"],
    ["Hải sản Bé Mặn", "Lô 11 Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng, Việt Nam", "Tôm hùm 1tr2, mực nướng 250k, ốc hương 180k", "Kế hoạch du lịch"],
    ["Sun World Bà Nà Hills", "Hòa Ninh, Hòa Vang, Đà Nẵng, Việt Nam", "Vé cáp treo 900k", "Kế hoạch du lịch"],
  ];
  const out = { add: 0, upd: 0 };
  for (const [name, address, note, list] of D) upsert({ name, address, note, src: "demo" }, list, out);
  upsert({ name: "Quán lẩu dê (bạn giới thiệu)", note: "chưa rõ ở đâu", src: "demo" }, "Muốn đến", out);
  save(); render(); toast(`Đã thêm ${out.add} địa điểm mẫu`);
}

/* ---------- sự kiện chung ---------- */
let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
document.addEventListener("click", e => {
  if (e.target.closest("[data-close]")) {
    if (e.target.closest("#sheet")) return closeSheet();
    if (e.target.closest("#modal")) return closeModal();
  }
  if (e.target.closest("#sheet") || e.target.closest("#modal")) return;
  const g = e.target.closest("[data-go]");
  if (g) { if (st.q) clearSearch(); return go(st.path.slice(0, +g.dataset.go)); }
  const ch = e.target.closest("[data-child]");
  if (ch) return go([...st.path, decSeg(ch.dataset.child)]);
  const tp = e.target.closest("[data-p]");
  if (tp && !tp.disabled) return go(st.path, { p: tp.dataset.p === "" ? null : +tp.dataset.p });
  const tc = e.target.closest("[data-c]");
  if (tc) return go(st.path, { c: tc.dataset.c });
  const tl = e.target.closest("[data-l]");
  if (tl) return go(st.path, { l: tl.dataset.l || null });
  const tg = e.target.closest("[data-g]");
  if (tg) return go(st.path, { g: tg.dataset.g });
  const chk = e.target.closest("[data-chk]");
  if (chk) { chk.checked ? st.sel.add(chk.dataset.chk) : st.sel.delete(chk.dataset.chk); chk.closest(".row").classList.toggle("sel", chk.checked); renderSelbar(); return; }
  const op = e.target.closest("[data-open]");
  if (op) {
    if (st.sel) { const id = op.dataset.open; st.sel.has(id) ? st.sel.delete(id) : st.sel.add(id); render(); return; }
    return openPlace(op.dataset.open);
  }
  const a = e.target.closest("[data-act]");
  if (!a) return;
  const act = a.dataset.act;
  if (act === "import") openImport("takeout");
  else if (act === "manual") openImport("manual");
  else if (act === "addhere") { const pre = {}; FIELDS.forEach((f, i) => pre[f] = st.path[i] || ""); openImport("manual", pre); }
  else if (act === "demo") loadDemo();
  else if (act === "origin") openOrigin();
  else if (act === "fill") openFill();
  else if (act === "sharedlist") openImport("shared");
  else if (act === "editlists") openEditLists();
  else if (act === "deljunk") { const n = db.places.filter(notPlace).length; askConfirm(`Xóa ${n} mục không phải địa điểm (ảnh, bài viết, trang web)? Các địa điểm thật vẫn giữ nguyên.`, "Xóa").then(ok => { if (ok) { db.places = db.places.filter(p => !notPlace(p)); save(); go([]); toast(`Đã xóa ${n} mục`); } }); }
  else if (act === "cleardemo") { db.places = db.places.filter(p => p.src !== "demo"); save(); go([]); toast("Đã xóa dữ liệu mẫu"); }
  else if (act === "up") up();
  else if (act === "select") { st.sel = st.sel ? null : new Set(); render(); }
  else if (act === "selall") { filt(db.places.filter(p => inScope(p, st.path))).forEach(p => st.sel.add(p.id)); render(); }
  else if (act === "bulkloc") openBulkLoc();
  else if (act === "bulkcat") openBulkCat();
  else if (act === "bulkdel") askConfirm(`Xóa ${st.sel.size} địa điểm đã chọn?`, "Xóa").then(ok => { if (ok) { db.places = db.places.filter(p => !st.sel.has(p.id)); st.sel = new Set(); save(); render(); toast("Đã xóa"); } });
  else if (act === "nomenu") go([], { p: 0, c: "" });
  else if (act === "nocat") go([], { c: "_none", p: null });
  else if (act === "clearq") clearSearch();
  else if (act === "account") openAccount();
  else if (act === "signin") { if (cfg("googleClientId")) authStart(); else openAccount(); }
});
$("#acct").addEventListener("click", () => { if (signedIn() && drive.state === "expired") return sync(true); openAccount(); });
$("#back").addEventListener("click", () => { if (st.q) return clearSearch(); up(); });
$("#btnImport").addEventListener("click", () => { const pre = {}; FIELDS.forEach((f, i) => pre[f] = st.path[i] || ""); openImport("takeout", pre); });
$("#btnSettings").addEventListener("click", openSettings);
const qIn = $("#q");
let qT;
qIn.addEventListener("input", () => { clearTimeout(qT); qT = setTimeout(() => { st.q = qIn.value.trim(); render(); }, 150); });
function clearSearch() { qIn.value = ""; st.q = ""; render(); }
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if ($("#lb").classList.contains("open")) return closeLightbox();
    if (modal.classList.contains("open")) return closeModal();
    if (sheet.classList.contains("open")) return closeSheet();
    if (st.sel) { st.sel = null; return render(); }
    if (document.activeElement === qIn || st.q) { qIn.blur(); return clearSearch(); }
    if (st.path.length) up();
  } else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); qIn.focus(); }
});
window.addEventListener("hashchange", () => { readHash(); if (sheet.classList.contains("open")) { sheet.classList.remove("open"); document.body.style.overflow = ""; sheetId = null; } render(); window.scrollTo(0, 0); });

/* ---------- điện thoại: thanh dưới + cử chỉ ---------- */
const presetHere = () => { const pre = {}; FIELDS.forEach((f, i) => pre[f] = st.path[i] || ""); return pre; };
$("#bbar").addEventListener("click", e => {
  const b = e.target.closest("[data-bb]"); if (!b || b.disabled) return;
  const k = b.dataset.bb;
  if (k === "back") { if (st.q) clearSearch(); else up(); }
  else if (k === "search") {
    if (document.body.classList.contains("searching") && !st.q) { document.body.classList.remove("searching"); qIn.blur(); return; }
    document.body.classList.add("searching"); window.scrollTo(0, 0); qIn.focus();
  }
  else if (k === "add") openImport(st.path.length ? "manual" : "takeout", presetHere());
  else if (k === "select") { st.sel = st.sel ? null : new Set(); render(); if (st.sel) toast("Chạm vào các quán để chọn"); }
  else if (k === "settings") openSettings();
});
qIn.addEventListener("blur", () => { if (!qIn.value.trim()) setTimeout(() => document.body.classList.remove("searching"), 150); });

/* vuốt tay kéo xuống để đóng bảng chi tiết / hộp thoại */
function dragToClose(layer, getPanel, close) {
  let y0 = null, dy = 0, panel = null;
  layer.addEventListener("touchstart", e => {
    if (innerWidth > 720) return;
    panel = getPanel(); if (!panel || !panel.contains(e.target)) return;
    const onGrab = e.target.closest("[data-grab]") || e.target.closest(".panel-h");
    if (!onGrab && panel.scrollTop > 0) return;
    if (e.target.closest("input,textarea,select")) return;
    y0 = e.touches[0].clientY; dy = 0; panel.classList.add("dragging");
  }, { passive: true });
  layer.addEventListener("touchmove", e => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    if (dy > 0 && panel.scrollTop <= 0) {
      e.preventDefault(); // không để trang phía sau cuộn theo (tránh cuộn quán tính sau khi đóng)
      panel.style.transform = `translateY(${dy}px)`;
    }
  }, { passive: false });
  const end = () => {
    if (y0 == null) return;
    panel.classList.remove("dragging");
    if (dy > 110) { panel.style.transform = "translateY(100%)"; setTimeout(() => { panel.style.transform = ""; close(); }, 180); }
    else panel.style.transform = "";
    y0 = null;
  };
  layer.addEventListener("touchend", end); layer.addEventListener("touchcancel", end);
}
dragToClose(sheet, () => sheetBody, closeSheet);
dragToClose(modal, () => modalBody, closeModal);

/* vuốt từ mép trái để quay ra một cấp (trong Safari, iOS tự lo việc này) */
(() => {
  let x0 = null, y0 = 0, dx = 0;
  document.addEventListener("touchstart", e => {
    const t = e.touches[0];
    if (t.clientX > 28 || sheet.classList.contains("open") || modal.classList.contains("open")) return;
    if (isIOS && !isStandalone()) return;
    if (!st.path.length && !st.q) return;
    x0 = t.clientX; y0 = t.clientY; dx = 0; main.classList.add("dragging");
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (x0 == null) return;
    const t = e.touches[0]; dx = t.clientX - x0;
    if (Math.abs(t.clientY - y0) > 60) { x0 = null; main.classList.remove("dragging"); main.style.transform = ""; return; }
    main.style.transform = `translateX(${Math.max(0, Math.min(dx, 120)) * .6}px)`;
  }, { passive: true });
  const end = () => {
    if (x0 == null) return;
    main.classList.remove("dragging"); main.style.transform = "";
    if (dx > 80) { if (st.q) clearSearch(); else up(); }
    x0 = null;
  };
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
})();

/* giữ lâu một quán để bắt đầu chọn nhiều */
let lpTimer = null, lpStart = null, lpFired = false;
main.addEventListener("pointerdown", e => {
  const row = e.target.closest(".row"); if (!row || st.sel || e.target.closest("a,.chk")) return;
  lpStart = [e.clientX, e.clientY]; lpFired = false;
  lpTimer = setTimeout(() => {
    lpFired = true; st.sel = new Set([row.dataset.id]); render();
    if (navigator.vibrate) navigator.vibrate(15);
    toast("Đã vào chế độ chọn — chạm thêm các quán khác");
  }, 480);
});
const lpCancel = () => { clearTimeout(lpTimer); lpTimer = null; };
main.addEventListener("pointermove", e => { if (lpTimer && lpStart && Math.hypot(e.clientX - lpStart[0], e.clientY - lpStart[1]) > 10) lpCancel(); });
["pointerup", "pointercancel", "pointerleave"].forEach(ev => main.addEventListener(ev, lpCancel));
main.addEventListener("contextmenu", e => { if (e.target.closest(".row")) e.preventDefault(); });
main.addEventListener("click", e => { if (lpFired) { lpFired = false; e.stopPropagation(); e.preventDefault(); } }, true);

/* kéo trang xuống từ đầu để đồng bộ */
(() => {
  const ind = $("#ptr"); let y0 = null, dy = 0;
  document.addEventListener("touchstart", e => {
    if (!signedIn() || window.scrollY > 0 || sheet.classList.contains("open") || modal.classList.contains("open") || $("#lb").classList.contains("open")) return;
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy < 0 || window.scrollY > 0) { y0 = null; ind.className = "ptr"; return; }
    ind.className = "ptr show" + (dy > 90 ? " ready" : ""); ind.style.setProperty("--d", Math.min(dy, 120) + "px");
  }, { passive: true });
  const end = () => { if (y0 == null) return; y0 = null; const go = dy > 90; ind.className = go ? "ptr show spin-on" : "ptr"; if (go) Promise.resolve(sync(true)).finally(() => { ind.className = "ptr"; }); };
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
})();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && tokenOk() && Date.now() - drive.last > 30e3) sync(); });
window.addEventListener("online", () => { if (signedIn()) sync(); });

/* ---------- ứng dụng trên điện thoại (PWA) ---------- */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
function setupApp() {
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const had = !!navigator.serviceWorker.controller; let done = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !done) { done = true; location.reload(); } }); // có bản mới → tải lại một lần
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => { r.update().catch(() => {}); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") r.update().catch(() => {}); }); }).catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // xin không tự xóa dữ liệu
  const box = $("#install");
  if (box && isIOS && !isStandalone() && location.protocol === "https:" && !lsGet("sodiadiem.noInstall")) {
    setTimeout(() => { box.hidden = false; }, 1500);
    $("#installX").addEventListener("click", () => { box.hidden = true; lsSet("sodiadiem.noInstall", "1"); });
  }
}

if (origin && origin.type === "here" && Date.now() - (origin.at || 0) > 15 * 60e3) hereNow(true).then(() => render()).catch(() => {});
authReturn(); setTheme(lsGet("sodiadiem.theme") || "pastel"); load(); readHash(); render();
loadAdmin().then(ok => { if (!ok) return; const n = reclassAll(); if (n) save(); render(); }); setupApp(); setupLightbox(); setSync(signedIn() ? "busy" : "off"); afterAuth();
window.__sodiadiem = { classify, reclassAll, loadAdmin, setAdmin, districtAt, parseAddress, parseMenu, guessCat, menuStats, mergeRemote, db: () => db, sync }; // để kiểm thử
})();
