import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDUXWOIgFzy8PlcTSS6xGK0vzdZQtvTDW8",
  authDomain: "quick-drop-local.firebaseapp.com",
  projectId: "quick-drop-local",
  storageBucket: "quick-drop-local.firebasestorage.app",
  messagingSenderId: "1035987622256",
  appId: "1:1035987622256:web:7cbbfbe2fb96a45daf97b5",
  measurementId: "G-ZD63ENTXLD"
};

const ADMIN_PIN = "8285";
const SESSION_KEY = "quickondoor_user_v1";
const ADMIN_FLAG_KEY = "quickondoor_owner_unlocked_v1";
const MARGIN_GOAL_KEY = "quickondoor_target_margin_v1";
const LOCAL_ORDERS_KEY = "quickondoor_local_orders_v1";
const LOCAL_PRODUCTS_KEY = "quickondoor_local_products_v1";
const NOTIFS_KEY = "quickondoor_notifications_v1";
const DELIVERY_FEE = 15;

const REAL_PHOTOS = {
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
  momos: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
  pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  fries: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80",
  milk: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
  bread: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
  apple: "https://images.unsplash.com/photo-1567306226416-28f0ebce88ce?auto=format&fit=crop&w=600&q=80",
  tomato: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80",
  chips: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80",
  cookies: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
  cola: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=600&q=80",
  juice: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80",
  rice: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
  essentials: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
};

function pickSmartPhoto(name = "", category = "") {
  const n = String(name).toLowerCase();
  if (n.includes("burger")) return REAL_PHOTOS.burger;
  if (n.includes("momo")) return REAL_PHOTOS.momos;
  if (n.includes("pizza")) return REAL_PHOTOS.pizza;
  if (n.includes("fry") || n.includes("fries")) return REAL_PHOTOS.fries;
  if (n.includes("milk")) return REAL_PHOTOS.milk;
  if (n.includes("bread")) return REAL_PHOTOS.bread;
  if (n.includes("apple")) return REAL_PHOTOS.apple;
  if (n.includes("tomato")) return REAL_PHOTOS.tomato;
  if (n.includes("chip")) return REAL_PHOTOS.chips;
  if (n.includes("cookie") || n.includes("biscuit")) return REAL_PHOTOS.cookies;
  if (n.includes("cola") || n.includes("soda")) return REAL_PHOTOS.cola;
  if (n.includes("juice")) return REAL_PHOTOS.juice;
  if (n.includes("rice") || n.includes("atta")) return REAL_PHOTOS.rice;

  if (category === "Fast Food") return REAL_PHOTOS.burger;
  if (category === "Dairy & Bread") return REAL_PHOTOS.milk;
  if (category === "Fruits & Veggies") return REAL_PHOTOS.apple;
  if (category === "Snacks & Munchies") return REAL_PHOTOS.chips;
  if (category === "Cold Drinks & Juice") return REAL_PHOTOS.juice;
  if (category === "Atta, Rice & Dal") return REAL_PHOTOS.rice;
  return REAL_PHOTOS.essentials;
}

const CATEGORIES = [
  "All",
  "Fast Food",
  "Dairy & Bread",
  "Fruits & Veggies",
  "Snacks & Munchies",
  "Cold Drinks & Juice",
  "Atta, Rice & Dal",
  "Daily Essentials"
];

const DEFAULT_PRODUCTS = [
  {
    id: "def-ff-1",
    name: "Crispy Veg Burger",
    price: 59,
    mrp: 75,
    unit: "1 pc",
    category: "Fast Food",
    badge: "HOT",
    imageUrl: REAL_PHOTOS.burger
  },
  {
    id: "def-ff-2",
    name: "Steamed Paneer Momos",
    price: 79,
    mrp: 99,
    unit: "8 pcs",
    category: "Fast Food",
    badge: "12 MINS",
    imageUrl: REAL_PHOTOS.momos
  },
  {
    id: "def-1",
    name: "Farm Fresh Milk 500ml",
    price: 28,
    mrp: 30,
    unit: "500 ml",
    category: "Dairy & Bread",
    badge: "12 MINS",
    imageUrl: REAL_PHOTOS.milk
  },
  {
    id: "def-2",
    name: "Brown Sandwich Bread",
    price: 45,
    mrp: 50,
    unit: "400 g",
    category: "Dairy & Bread",
    badge: "12 MINS",
    imageUrl: REAL_PHOTOS.bread
  },
  {
    id: "def-3",
    name: "Crisp Red Apples",
    price: 110,
    mrp: 130,
    unit: "1 kg",
    category: "Fruits & Veggies",
    badge: "FRESH",
    imageUrl: REAL_PHOTOS.apple
  },
  {
    id: "def-4",
    name: "Fresh Ripe Tomatoes",
    price: 32,
    mrp: 40,
    unit: "500 g",
    category: "Fruits & Veggies",
    badge: "FRESH",
    imageUrl: REAL_PHOTOS.tomato
  },
  {
    id: "def-5",
    name: "Salted Potato Chips",
    price: 20,
    mrp: 20,
    unit: "52 g",
    category: "Snacks & Munchies",
    badge: "FAST",
    imageUrl: REAL_PHOTOS.chips
  },
  {
    id: "def-6",
    name: "Chocolate Cookies Pack",
    price: 35,
    mrp: 40,
    unit: "120 g",
    category: "Snacks & Munchies",
    badge: "POPULAR",
    imageUrl: REAL_PHOTOS.cookies
  },
  {
    id: "def-7",
    name: "Chilled Cola Bottle",
    price: 40,
    mrp: 40,
    unit: "750 ml",
    category: "Cold Drinks & Juice",
    badge: "CHILLED",
    imageUrl: REAL_PHOTOS.cola
  },
  {
    id: "def-8",
    name: "Fresh Orange Juice",
    price: 65,
    mrp: 75,
    unit: "1 L",
    category: "Cold Drinks & Juice",
    badge: "12 MINS",
    imageUrl: REAL_PHOTOS.juice
  },
  {
    id: "def-9",
    name: "Whole Wheat Chakki Atta",
    price: 235,
    mrp: 260,
    unit: "5 kg",
    category: "Atta, Rice & Dal",
    badge: "SAVER",
    imageUrl: REAL_PHOTOS.bread
  },
  {
    id: "def-10",
    name: "Basmati Rice Pouch",
    price: 145,
    mrp: 165,
    unit: "1 kg",
    category: "Atta, Rice & Dal",
    badge: "DAILY",
    imageUrl: REAL_PHOTOS.rice
  },
  {
    id: "def-11",
    name: "Daily Grocery Combo",
    price: 95,
    mrp: 110,
    unit: "1 pack",
    category: "Daily Essentials",
    badge: "15 MINS",
    imageUrl: REAL_PHOTOS.essentials
  }
];

const ORDER_STAGES = [
  "Order Placed",
  "Packed at Store",
  "Out for Delivery",
  "Delivered"
];

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (err) {
  console.warn("Firebase init error:", err);
}

let currentUser = loadUserSession();
let isAdminUnlocked = localStorage.getItem(ADMIN_FLAG_KEY) === "true";
let targetMarginPct = Number(localStorage.getItem(MARGIN_GOAL_KEY)) || 18;
let firestoreProducts = [];
let localProducts = loadLocalProducts();
let remoteOrders = [];
let localOrders = loadLocalOrders();
let notificationsList = loadNotifications();
let cart = {};
let selectedCategory = "All";
let searchQuery = "";
let brandTapCount = 0;
let brandTapTimer = null;

const els = {
  toast: document.getElementById("toast"),
  loginScreen: document.getElementById("loginScreen"),
  loginForm: document.getElementById("loginForm"),
  phoneInput: document.getElementById("phoneInput"),
  nameInput: document.getElementById("nameInput"),
  appShell: document.getElementById("appShell"),
  brandTapZone: document.getElementById("brandTapZone"),
  notifBtn: document.getElementById("notifBtn"),
  notifBadge: document.getElementById("notifBadge"),
  notifModal: document.getElementById("notifModal"),
  closeNotifBtn: document.getElementById("closeNotifBtn"),
  enableBrowserNotifBtn: document.getElementById("enableBrowserNotifBtn"),
  notifList: document.getElementById("notifList"),
  ordersBtn: document.getElementById("ordersBtn"),
  activeOrderDot: document.getElementById("activeOrderDot"),
  userBadgeBtn: document.getElementById("userBadgeBtn"),
  userPhoneLabel: document.getElementById("userPhoneLabel"),
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  categoryBar: document.getElementById("categoryBar"),
  catalogHeading: document.getElementById("catalogHeading"),
  productCount: document.getElementById("productCount"),
  productGrid: document.getElementById("productGrid"),
  liveOrderStrip: document.getElementById("liveOrderStrip"),
  liveOrderTitle: document.getElementById("liveOrderTitle"),
  liveOrderSub: document.getElementById("liveOrderSub"),
  openOrdersFromBanner: document.getElementById("openOrdersFromBanner"),
  floatingCartBar: document.getElementById("floatingCartBar"),
  openCartBtn: document.getElementById("openCartBtn"),
  cartTotalQty: document.getElementById("cartTotalQty"),
  cartItemSummary: document.getElementById("cartItemSummary"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  cartModal: document.getElementById("cartModal"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  cartItemsList: document.getElementById("cartItemsList"),
  checkoutSection: document.getElementById("checkoutSection"),
  addressInput: document.getElementById("addressInput"),
  billItemsTotal: document.getElementById("billItemsTotal"),
  billDeliveryFee: document.getElementById("billDeliveryFee"),
  billGrandTotal: document.getElementById("billGrandTotal"),
  placeOrderBtn: document.getElementById("placeOrderBtn"),
  ordersModal: document.getElementById("ordersModal"),
  closeOrdersBtn: document.getElementById("closeOrdersBtn"),
  ordersList: document.getElementById("ordersList"),
  accountModal: document.getElementById("accountModal"),
  closeAccountBtn: document.getElementById("closeAccountBtn"),
  accountNameText: document.getElementById("accountNameText"),
  accountPhoneText: document.getElementById("accountPhoneText"),
  logoutBtn: document.getElementById("logoutBtn"),
  pinModal: document.getElementById("pinModal"),
  closePinBtn: document.getElementById("closePinBtn"),
  pinForm: document.getElementById("pinForm"),
  pinInput: document.getElementById("pinInput"),
  adminModal: document.getElementById("adminModal"),
  closeAdminBtn: document.getElementById("closeAdminBtn"),
  lockAdminBtn: document.getElementById("lockAdminBtn"),
  tabOrders: document.getElementById("tabOrders"),
  tabProducts: document.getElementById("tabProducts"),
  tabStats: document.getElementById("tabStats"),
  adminOrdersView: document.getElementById("adminOrdersView"),
  adminProductsView: document.getElementById("adminProductsView"),
  adminStatsView: document.getElementById("adminStatsView"),
  addProductForm: document.getElementById("addProductForm"),
  prodName: document.getElementById("prodName"),
  prodPrice: document.getElementById("prodPrice"),
  prodMrp: document.getElementById("prodMrp"),
  prodUnit: document.getElementById("prodUnit"),
  prodCategory: document.getElementById("prodCategory"),
  prodImage: document.getElementById("prodImage"),
  prodBadge: document.getElementById("prodBadge"),
  prodEmoji: document.getElementById("prodEmoji"),
  adminProductList: document.getElementById("adminProductList")
};

function showToast(msg) {
  if (!els.toast) return;
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.remove("show"), 2500);
}

function loadNotifications() {
  try {
    return JSON.parse(localStorage.getItem(NOTIFS_KEY)) || [
      {
        id: "init-1",
        title: "Welcome to Quick On Door",
        message: "Fast food & daily groceries delivered in 10–15 mins.",
        time: "Just now"
      }
    ];
  } catch {
    return [];
  }
}

function saveNotifications(list) {
  notificationsList = list.slice(0, 25);
  try {
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(notificationsList));
  } catch {
    // Ignore storage quota
  }
  renderNotifBadge();
}

function pushNotification(title, message) {
  const entry = {
    id: `n-${Date.now()}`,
    title,
    message,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  saveNotifications([entry, ...notificationsList]);
  showToast(`🔔 ${title}: ${message}`);

  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, { body: message });
    } catch {
      // Ignore browser notification error
    }
  }
}

function renderNotifBadge() {
  if (els.notifBadge) {
    els.notifBadge.textContent = String(notificationsList.length);
  }
}

function renderNotificationsModal() {
  if (!els.notifList) return;
  if (notificationsList.length === 0) {
    els.notifList.innerHTML = `<div class="empty-state">No notifications yet.</div>`;
    return;
  }
  els.notifList.innerHTML = notificationsList
    .map(
      (n) => `
      <div class="notif-item">
        <div class="notif-title">${escapeHtml(n.title)}</div>
        <div class="notif-msg">${escapeHtml(n.message)}</div>
        <div class="notif-time">${escapeHtml(n.time)}</div>
      </div>
    `
    )
    .join("");
}

function loadUserSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

function saveUserSession(user) {
  currentUser = user;
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage error
  }
}

function loadLocalProducts() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_PRODUCTS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLocalProducts(list) {
  localProducts = list;
  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage error
  }
}

function loadLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLocalOrders(list) {
  localOrders = list;
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage error
  }
}

function getMergedOrders() {
  const map = new Map();
  [...remoteOrders, ...localOrders].forEach((ord) => {
    if (ord && ord.id && !map.has(ord.id)) {
      map.set(ord.id, ord);
    }
  });
  return Array.from(map.values());
}

function normalizeTenDigitIndianPhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.length === 10 ? digits : "";
}

function syncScreenVisibility() {
  if (currentUser && currentUser.phone) {
    els.loginScreen?.classList.add("hidden");
    els.appShell?.classList.remove("hidden");
    if (els.userPhoneLabel) els.userPhoneLabel.textContent = `+91 ${currentUser.phone}`;
    if (els.accountNameText) els.accountNameText.textContent = currentUser.name || "Quick On Door Customer";
    if (els.accountPhoneText) els.accountPhoneText.textContent = `+91 ${currentUser.phone}`;
    if (els.addressInput && currentUser.address && !els.addressInput.value) {
      els.addressInput.value = currentUser.address;
    }
  } else {
    els.appShell?.classList.add("hidden");
    els.loginScreen?.classList.remove("hidden");
  }
}

function getCustomProducts() {
  const map = new Map();
  [...localProducts, ...firestoreProducts].forEach((p) => {
    if (p && p.id && !map.has(p.id)) {
      map.set(p.id, p);
    }
  });
  return Array.from(map.values());
}

function getCatalogProducts() {
  const custom = getCustomProducts();
  return custom.length > 0 ? [...custom, ...DEFAULT_PRODUCTS] : DEFAULT_PRODUCTS;
}

function resolvePhoto(item) {
  const url = item?.imageUrl ? String(item.imageUrl).trim() : "";
  if (url) return url;
  return pickSmartPhoto(item?.name || "", item?.category || "");
}

function renderCategories() {
  if (!els.categoryBar) return;
  els.categoryBar.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill ${selectedCategory === cat ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      selectedCategory = cat;
      renderCategories();
      renderProducts();
    });
    els.categoryBar.appendChild(btn);
  });
}

function renderProducts() {
  if (!els.productGrid) return;
  const list = getCatalogProducts();
  const q = searchQuery.trim().toLowerCase();

  const filtered = list.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesQuery =
      !q ||
      (item.name || "").toLowerCase().includes(q) ||
      (item.category || "").toLowerCase().includes(q) ||
      (item.unit || "").toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (els.catalogHeading) {
    els.catalogHeading.textContent = q
      ? `Results for "${searchQuery.trim()}"`
      : selectedCategory === "All"
        ? "All Products"
        : selectedCategory;
  }
  if (els.productCount) {
    els.productCount.textContent = `${filtered.length} item${filtered.length === 1 ? "" : "s"}`;
  }

  if (filtered.length === 0) {
    els.productGrid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No matching items found. Try another search or category.</div>`;
    return;
  }

  els.productGrid.innerHTML = "";
  filtered.forEach((item) => {
    const inCart = cart[item.id];
    const qty = inCart ? inCart.qty : 0;
    const photoSrc = resolvePhoto(item);
    const smartFallback = pickSmartPhoto(item.name, item.category);

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <div class="prod-img-wrap">
          <img class="prod-photo" src="${escapeHtml(photoSrc)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          <span class="prod-badge">${escapeHtml(item.badge || "FAST")}</span>
        </div>
        <h3 class="prod-title">${escapeHtml(item.name)}</h3>
        <div class="prod-unit">${escapeHtml(item.unit || "1 pack")}</div>
      </div>
      <div class="prod-bottom">
        <div>
          <span class="prod-price">₹${Number(item.price || 0)}</span>
          ${item.mrp && Number(item.mrp) > Number(item.price) ? `<span class="prod-mrp">₹${Number(item.mrp)}</span>` : ""}
        </div>
        <div class="action-slot"></div>
      </div>
    `;

    const imgEl = card.querySelector(".prod-photo");
    imgEl?.addEventListener("error", () => {
      if (imgEl.src !== smartFallback) {
        imgEl.src = smartFallback;
      } else if (imgEl.src !== REAL_PHOTOS.essentials) {
        imgEl.src = REAL_PHOTOS.essentials;
      }
    });

    const slot = card.querySelector(".action-slot");
    if (slot) {
      if (qty === 0) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "add-btn";
        addBtn.textContent = "ADD";
        addBtn.addEventListener("click", () => updateQty(item, 1));
        slot.appendChild(addBtn);
      } else {
        const stepper = document.createElement("div");
        stepper.className = "stepper";
        stepper.innerHTML = `
          <button type="button" aria-label="Decrease quantity">−</button>
          <span>${qty}</span>
          <button type="button" aria-label="Increase quantity">+</button>
        `;
        const [minusBtn, , plusBtn] = stepper.children;
        minusBtn?.addEventListener("click", () => updateQty(item, qty - 1));
        plusBtn?.addEventListener("click", () => updateQty(item, qty + 1));
        slot.appendChild(stepper);
      }
