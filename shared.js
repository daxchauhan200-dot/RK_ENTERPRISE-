/* R K Enterprise — Shared Storefront Engine (v2.0) */
(function () {
  "use strict";

  const BRAND = {
    name: "R K ENTERPRISE",
    shortName: "RKE",
    ownerGu: "માનવ ચૌહાણ",
    legalName: "SURESHBHAI GOBARBHAI CHAUHAN",
    gstin: "24AJEPC0679C1ZR",
    address:
      "168, R.K. Enterprises, RK House, Madhuvan Society, Gayatri to But Bhavani Road, Opp. Bhagirath Nagar, Varachha, Surat - 395006",
    phone1: "+91 99746 17454",
    phone1Raw: "+919974617454",
    phone2: "+91 74330 02446",
    phone2Raw: "+917433002446",
    whatsapp: "919574014859"
  };

  const CURRENCY_RATES = {
    INR: { symbol: "₹", rate: 1, label: "INR ₹" },
    USD: { symbol: "$", rate: 0.012, label: "USD $" },
    EUR: { symbol: "€", rate: 0.011, label: "EUR €" }
  };

  const DEFAULT_METALS = [
    { id: "m-mazak", key: "Mazak Metal", name_gu: "મઝાક મેટલ", name_en: "Mazak Metal", ratePerGram: 12 },
    { id: "m-malleable", key: "Malleable Casting", name_gu: "મેલેબલ કાસ્ટિંગ", name_en: "Malleable Casting", ratePerGram: 15 },
    { id: "m-brass", key: "Brass", name_gu: "બ્રાસ", name_en: "Brass", ratePerGram: 28 },
    { id: "m-german", key: "German Silver", name_gu: "જર્મન સિલ્વર", name_en: "German Silver", ratePerGram: 20 },
    { id: "m-silver", key: "Silver", name_gu: "ચાંદી", name_en: "Silver", ratePerGram: 95 }
  ];

  const DEFAULT_FINISHES = [
    { id: "f-std", name: "Standard Polish / Oxidized", multiplier: 1.0 },
    { id: "f-gold", name: "Micro Gold Plating", multiplier: 1.15 },
    { id: "f-meena", name: "Meenakari / Custom Work", multiplier: 1.25 }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: "rk-im-01",
      sku: "RK-BRS-101",
      name: "Surat Royal Brass Bridal Choker",
      category: "Bridal",
      metal: "Brass",
      priceINR: 2450,
      spec: "Gold Plated • Choker + Jhumka",
      badge_gu: "બ્રાઇડલ સ્પેશિયલ",
      badge_en: "Bridal Special",
      desc_gu: "સુરતની પ્રખ્યાત બ્રાસ ધાતુમાં ગોલ્ડ-પ્લેટેડ ફિનિશિંગ સાથેનો ભવ્ય બ્રાઇડલ ચોકર નેકલેસ અને ઝુમકા સેટ.",
      desc_en: "Authentic Surat brass bridal choker necklace and jhumka set with rich gold-plated finish.",
      image: "/assets/images/product-brass-choker.jpg"
    },
    {
      id: "rk-im-02",
      sku: "RK-GRS-102",
      name: "Oxidized German Silver Jhumka",
      category: "Earrings",
      metal: "German Silver",
      priceINR: 680,
      spec: "Antique Oxidized • Pair",
      badge_gu: "ટ્રેન્ડિંગ",
      badge_en: "Trending",
      desc_gu: "જર્મન સિલ્વરમાં બારીક નક્શીકામ અને ઓક્સિડાઇઝ્ડ ટચ સાથેની આકર્ષક ઝુમકા ઇયરિંગ્સ.",
      desc_en: "Intricately carved oxidized German silver jhumka earrings ideal for festive and ethnic wear.",
      image: "/assets/images/product-german-jhumka.jpg"
    },
    {
      id: "rk-im-03",
      sku: "RK-MLC-103",
      name: "Malleable Casting Meenakari Kada",
      category: "Bangles",
      metal: "Malleable Casting",
      priceINR: 1350,
      spec: "Meenakari Work • Pair",
      badge_gu: "મેલેબલ પ્રોડક્ટ",
      badge_en: "Malleable Craft",
      desc_gu: "મેલેબલ કાસ્ટિંગ અને મીનાકારી વર્કમાં તૈયાર થયેલ મજબૂત, લવચીક અને વૈભવી કડાંની જોડી.",
      desc_en: "Flexible and durable malleable casting meenakari kada pair crafted in Surat.",
      image: "/assets/images/product-malleable-kada.jpg"
    },
    {
      id: "rk-im-04",
      sku: "RK-MZK-104",
      name: "Mazak & Silver Antique Filigree Set",
      category: "Sets",
      metal: "Mazak Metal",
      priceINR: 1150,
      spec: "Mazak / Silver Finish • Ring + Cuff",
      badge_gu: "સુરત મઝાક",
      badge_en: "Surat Mazak",
      desc_gu: "સુરતની સ્પેશિયલ મઝાક મેટલ અને ચાંદી જેવા એન્ટિક ફિલિગ્રી ફિનિશિંગમાં રિંગ અને બ્રેસલેટ સેટ.",
      desc_en: "Surat special mazak metal and silver-toned antique filigree ring and bracelet set.",
      image: "/assets/images/product-mazak-set.jpg"
    },
    {
      id: "rk-im-05",
      sku: "RK-SLV-105",
      name: "Traditional Ornate Silver Payal",
      category: "Anklets",
      metal: "Silver",
      priceINR: 3850,
      spec: "Fine Silver Finish • Ghungroo Pair",
      badge_gu: "પ્યોર સિલ્વર",
      badge_en: "Pure Silver",
      desc_gu: "નાજુક ઘૂઘરીઓ અને પરંપરાગત નક્શીકામ સાથેની ભવ્ય ચાંદીની પાયલ જોડી, લગ્ન અને તહેવાર માટે ઉત્તમ.",
      desc_en: "Traditional ornate silver anklets (payal) with delicate ghungroo bells crafted for weddings and festive wear.",
      image: "/assets/images/product-silver-payal.jpg"
    },
    {
      id: "rk-im-06",
      sku: "RK-BRS-106",
      name: "Royal Micro Gold Kundan Bangles",
      category: "Bangles",
      metal: "Brass",
      priceINR: 1890,
      spec: "Micro Gold Plated • Set of 6",
      badge_gu: "બેસ્ટ સેલર",
      badge_en: "Best Seller",
      desc_gu: "બ્રાસ બેઝ ઉપર માઇક્રો ગોલ્ડ પ્લેટિંગ અને કુંદન જડાણ સાથેનો રોયલ 6 બંગડીઓનો બ્રાઇડલ સેટ.",
      desc_en: "Royal set of 6 micro gold-plated brass bridal bangles with intricate kundan detailing.",
      image: "/assets/images/product-brass-bangles.jpg"
    }
  ];

  const NAV_ITEMS = [
    { href: "/", key: "home", gu: "હોમ", en: "Home" },
    { href: "/catalog", key: "catalog", gu: "કેટેલોગ", en: "Catalog" },
    { href: "/metals", key: "metals", gu: "5 ધાતુઓ", en: "5 Metals" },
    { href: "/estimator", key: "estimator", gu: "એસ્ટિમેટર", en: "Estimator" },
    { href: "/custom-orders", key: "custom-orders", gu: "કસ્ટમ ઓર્ડર", en: "Custom Orders" },
    { href: "/about", key: "about", gu: "અમારા વિશે", en: "About & GST" },
    { href: "/contact", key: "contact", gu: "સંપર્ક", en: "Contact" },
    { href: "/admin", key: "admin", gu: "એડમિન", en: "Admin" }
  ];

  const STORAGE = {
    lang: "rke_lang_v2",
    currency: "rke_currency_v2",
    cart: "rke_cart_v2",
    token: "rke_admin_token_v2",
    products: "rke_products_cache_v2",
    metals: "rke_metals_cache_v2",
    finishes: "rke_finishes_cache_v2"
  };

  function getJSON(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  }

  function setJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  const state = {
    lang: localStorage.getItem(STORAGE.lang) || "gu",
    currency: localStorage.getItem(STORAGE.currency) || "INR",
    cart: getJSON(STORAGE.cart, []),
    products: getJSON(STORAGE.products, DEFAULT_PRODUCTS),
    metals: getJSON(STORAGE.metals, DEFAULT_METALS),
    finishes: getJSON(STORAGE.finishes, DEFAULT_FINISHES),
    dataLoaded: false,
    apiOnline: false
  };

  function t(gu, en) {
    return state.lang === "gu" ? gu : en;
  }

  function formatMoney(inrAmount) {
    const c = CURRENCY_RATES[state.currency] || CURRENCY_RATES.INR;
    const val = Number(inrAmount || 0) * c.rate;
    if (state.currency === "INR") {
      return "₹" + Math.round(val).toLocaleString("en-IN");
    }
    return c.symbol + val.toFixed(2);
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg, type = "gold") {
    let wrap = document.getElementById("rke-toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "rke-toast-wrap";
      wrap.className = "fixed bottom-5 right-5 z-[120] flex flex-col gap-2 max-w-xs";
      document.body.appendChild(wrap);
    }
    const el = document.createElement("div");
    const cls =
      type === "error"
        ? "bg-red-950/95 border-red-500/50 text-red-100"
        : type === "success"
        ? "bg-emerald-950/95 border-emerald-500/50 text-emerald-100"
        : "bg-[#111625]/95 border-[#D4AF37]/50 text-[#F3E5AB]";
    el.className = `toast-msg px-4 py-3 rounded-xl border text-sm font-medium shadow-2xl ${cls}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  async function fetchServerData() {
    try {
      const res = await fetch("/api/data", { cache: "no-store" });
      if (!res.ok) throw new Error("offline");
      const data = await res.json();
      state.apiOnline = true;
      if (Array.isArray(data.products) && data.products.length > 0) {
        state.products = data.products;
        setJSON(STORAGE.products, data.products);
      }
      if (Array.isArray(data.metals) && data.metals.length > 0) {
        state.metals = data.metals;
        setJSON(STORAGE.metals, data.metals);
      }
      if (Array.isArray(data.finishes) && data.finishes.length > 0) {
        state.finishes = data.finishes;
        setJSON(STORAGE.finishes, data.finishes);
      }
    } catch {
      state.apiOnline = false;
    } finally {
      state.dataLoaded = true;
      window.dispatchEvent(new CustomEvent("rke:data-ready", { detail: state }));
    }
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-gu]").forEach((el) => {
      const gu = el.getAttribute("data-gu");
      const en = el.getAttribute("data-en") || gu;
      el.textContent = state.lang === "gu" ? gu : en;
    });
    document.querySelectorAll("[data-placeholder-gu]").forEach((el) => {
      const gu = el.getAttribute("data-placeholder-gu");
      const en = el.getAttribute("data-placeholder-en") || gu;
      el.setAttribute("placeholder", state.lang === "gu" ? gu : en);
    });
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "gu";
    localStorage.setItem(STORAGE.lang, state.lang);
    renderChrome();
    applyStaticI18n();
    renderCartDrawer();
    window.dispatchEvent(new CustomEvent("rke:lang-change", { detail: state.lang }));
  }

  function setCurrency(curr) {
    if (!CURRENCY_RATES[curr]) return;
    state.currency = curr;
    localStorage.setItem(STORAGE.currency, curr);
    renderCartDrawer();
    window.dispatchEvent(new CustomEvent("rke:currency-change", { detail: state.currency }));
  }

  function saveCart() {
    setJSON(STORAGE.cart, state.cart);
    const badge = document.getElementById("rke-cart-count");
    const totalQty = state.cart.reduce((s, item) => s + Number(item.qty || 1), 0);
    if (badge) {
      badge.textContent = String(totalQty);
      badge.classList.toggle("hidden", totalQty === 0);
    }
  }

  function addToCart(productId, qty = 1) {
    const product = state.products.find((p) => String(p.id) === String(productId));
    if (!product) return;
    const existing = state.cart.find((i) => String(i.id) === String(productId));
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        id: product.id,
        sku: product.sku || "",
        name: product.name,
        metal: product.metal || "",
        priceINR: Number(product.priceINR || 0),
        image: product.image || "/assets/images/product-brass-choker.jpg",
        qty
      });
    }
    saveCart();
    renderCartDrawer();
    showToast(t(`${product.name} બેગમાં ઉમેરાયું!`, `${product.name} added to bag!`), "success");
    openCart();
  }

  function updateCartQty(productId, delta) {
    const idx = state.cart.findIndex((i) => String(i.id) === String(productId));
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveCart();
    renderCartDrawer();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    renderCartDrawer();
  }

  function openCart() {
    const wrap = document.getElementById("rke-cart-drawer");
    if (!wrap) return;
    wrap.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderCartDrawer();
  }

  function closeCart() {
    const wrap = document.getElementById("rke-cart-drawer");
    if (!wrap) return;
    wrap.classList.add("hidden");
    document.body.style.overflow = "";
  }

  async function checkoutCartWhatsApp() {
    if (state.cart.length === 0) return;
    const totalINR = state.cart.reduce((s, i) => s + Number(i.priceINR) * Number(i.qty), 0);
    const lines = state.cart.map(
      (i, idx) => `${idx + 1}. ${i.name} (${i.sku}) x ${i.qty} = ${formatMoney(i.priceINR * i.qty)}`
    );
    const msg =
      `નમસ્તે R K Enterprise,\nમને નીચેની જ્વેલરીનો ઓર્ડર / ક્વોટેશન જોઈએ છે:\n\n` +
      lines.join("\n") +
      `\n\nઅંદાજિત કુલ: ${formatMoney(totalINR)} (INR ₹${totalINR.toLocaleString("en-IN")})\n` +
      `કૃપા કરીને હોલસેલ ભાવ અને ડિલિવરી સમય જણાવશો.`;

    try {
      await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "cart_checkout",
          name: "Storefront Bag Customer",
          message: msg,
          totalINR,
          items: state.cart
        })
      });
    } catch {}

    const url = `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
    showToast(t("WhatsApp ઓર્ડર તૈયાર થઈ ગયો છે!", "WhatsApp order prepared!"), "success");
  }

  function renderCartDrawer() {
    const body = document.getElementById("rke-cart-items");
    const subtotalEl = document.getElementById("rke-cart-subtotal");
    if (!body || !subtotalEl) return;

    const totalINR = state.cart.reduce((s, i) => s + Number(i.priceINR) * Number(i.qty), 0);
    subtotalEl.textContent = formatMoney(totalINR);

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="text-center py-16 px-4 text-slate-400">
          <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <i data-lucide="shopping-bag" class="w-7 h-7 text-[#D4AF37]"></i>
          </div>
          <p class="font-semibold text-slate-200">${t("તમારી બેગ ખાલી છે", "Your shopping bag is empty")}</p>
          <p class="text-xs mt-1 mb-5">${t("કેટેલોગમાંથી પસંદગીની જ્વેલરી ઉમેરો.", "Add jewelry items from our catalog.")}</p>
          <a href="/catalog" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full gold-gradient-bg text-[#090C15] font-bold text-sm">
            ${t("કેટેલોગ જુઓ", "Browse Catalog")}
          </a>
        </div>`;
      if (window.lucide) lucide.createIcons();
      return;
    }

    body.innerHTML = state.cart
      .map(
        (item) => `
        <div class="flex gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
          <img src="${escHtml(item.image)}" alt="${escHtml(item.name)}" class="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#D4AF37]/25" />
          <div class="flex-1 min-w-0">
            <div class="text-sm font-bold text-white truncate">${escHtml(item.name)}</div>
            <div class="text-xs text-[#F3E5AB]/80 mt-0.5">${escHtml(item.metal)} • ${escHtml(item.sku)}</div>
            <div class="flex items-center justify-between mt-3">
              <div class="inline-flex items-center rounded-lg border border-white/15 bg-[#090C15]">
                <button onclick="RKE.updateCartQty('${escHtml(item.id)}', -1)" class="px-2.5 py-1 text-slate-300 hover:text-white font-bold">−</button>
                <span class="px-2.5 text-xs font-bold text-white">${item.qty}</span>
                <button onclick="RKE.updateCartQty('${escHtml(item.id)}', 1)" class="px-2.5 py-1 text-slate-300 hover:text-white font-bold">+</button>
              </div>
              <div class="text-sm font-bold text-[#F3E5AB]">${formatMoney(item.priceINR * item.qty)}</div>
            </div>
          </div>
        </div>`
      )
      .join("");
    if (window.lucide) lucide.createIcons();
  }

  function openQuickView(productId) {
    const p = state.products.find((x) => String(x.id) === String(productId));
    if (!p) return;
    let modal = document.getElementById("rke-quickview-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "rke-quickview-modal";
      modal.className = "fixed inset-0 z-[110] hidden items-center justify-center p-4 drawer-backdrop";
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeQuickView();
      });
      document.body.appendChild(modal);
    }
    const badge = state.lang === "gu" ? p.badge_gu || p.badge_en : p.badge_en || p.badge_gu;
    const desc = state.lang === "gu" ? p.desc_gu || p.desc_en : p.desc_en || p.desc_gu;
    modal.innerHTML = `
      <div class="w-full max-w-3xl rounded-3xl bg-[#111625] border border-[#D4AF37]/30 overflow-hidden shadow-2xl grid md:grid-cols-2 relative">
        <button onclick="RKE.closeQuickView()" class="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center hover:border-[#D4AF37]">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
        <div class="bg-[#090C15] aspect-square md:aspect-auto cursor-zoom-in" onclick="RKE.openLightbox('${escHtml(p.image)}', '${escHtml(p.name)}')">
          <img src="${escHtml(p.image)}" alt="${escHtml(p.name)}" class="w-full h-full object-cover" />
        </div>
        <div class="p-6 md:p-7 flex flex-col justify-between">
          <div>
            ${badge ? `<span class="inline-block px-3 py-1 rounded-full text-xs font-semibold badge-gold mb-3">${escHtml(badge)}</span>` : ""}
            <h3 class="text-xl md:text-2xl font-display font-bold text-white leading-snug">${escHtml(p.name)}</h3>
            <div class="text-xs text-slate-400 mt-1">${escHtml(p.sku || "")} • ${escHtml(p.metal || "")}</div>
            <div class="text-2xl font-extrabold text-[#F3E5AB] mt-4">${formatMoney(p.priceINR)}</div>
            <p class="text-xs text-slate-400 mt-1">${escHtml(p.spec || "")}</p>
            <p class="text-sm text-slate-300 leading-relaxed mt-4">${escHtml(desc || "")}</p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2.5 mt-6">
            <button onclick="RKE.addToCart('${escHtml(p.id)}'); RKE.closeQuickView();" class="flex-1 py-3 px-4 rounded-xl gold-gradient-bg text-[#090C15] font-bold text-sm hover:opacity-95 transition">
              ${t("બેગમાં ઉમેરો", "Add to Bag")}
            </button>
            <a href="https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(`નમસ્તે R K Enterprise, મને ${p.name} (${p.sku}) વિશે માહિતી અને હોલસેલ ભાવ જોઈએ છે.`)}" target="_blank" rel="noopener" class="py-3 px-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-bold text-sm text-center hover:bg-emerald-500/25 transition">
              WhatsApp
            </a>
          </div>
        </div>
      </div>`;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    if (window.lucide) lucide.createIcons();
  }

  function closeQuickView() {
    const modal = document.getElementById("rke-quickview-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  }

  function openLightbox(src, title) {
    let lb = document.getElementById("rke-lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "rke-lightbox";
      lb.className = "fixed inset-0 z-[130] hidden items-center justify-center p-4 bg-black/92 backdrop-blur-md";
      lb.addEventListener("click", (e) => {
        if (e.target === lb) closeLightbox();
      });
      document.body.appendChild(lb);
    }
    lb.innerHTML = `
      <div class="relative max-w-4xl w-full flex flex-col items-center">
        <button onclick="RKE.closeLightbox()" class="self-end mb-3 px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/20">✕ ${t("બંધ કરો", "Close")}</button>
        <img src="${escHtml(src)}" alt="${escHtml(title || "")}" class="max-h-[82vh] rounded-2xl border border-[#D4AF37]/30 shadow-2xl object-contain" />
        ${title ? `<p class="text-sm text-[#F3E5AB] mt-3 font-medium">${escHtml(title)}</p>` : ""}
      </div>`;
    lb.classList.remove("hidden");
    lb.classList.add("flex");
  }

  function closeLightbox() {
    const lb = document.getElementById("rke-lightbox");
    if (!lb) return;
    lb.classList.add("hidden");
    lb.classList.remove("flex");
  }

  function getActiveKey() {
    const p = (location.pathname || "/").replace(/\/+$/, "") || "/";
    const base = p.replace(/\.html$/, "");
    if (base === "/" || base === "/index") return "home";
    return base.replace(/^\//, "");
  }

  function renderChrome() {
    const headerHost = document.getElementById("rke-header");
    const footerHost = document.getElementById("rke-footer");
    const active = getActiveKey();

    if (headerHost) {
      const totalQty = state.cart.reduce((s, item) => s + Number(item.qty || 1), 0);
      headerHost.innerHTML = `
        <header class="fixed top-0 left-0 right-0 z-50 glass-nav">
          <div class="hidden md:block bg-[#06080E] border-b border-white/5 text-xs text-slate-300">
            <div class="max-w-7xl mx-auto px-5 py-1.5 flex items-center justify-between">
              <div class="flex items-center gap-4">
                <span><i data-lucide="map-pin" class="w-3 h-3 inline text-[#D4AF37] mr-1"></i>${t("સુરત ઇમિટેશન જ્વેલરી • ભારત", "Surat Imitation Jewelry • India")}</span>
                <span class="text-slate-600">|</span>
                <span>GSTIN: <strong class="text-[#F3E5AB]">${BRAND.gstin}</strong></span>
              </div>
              <div class="flex items-center gap-4">
                <a href="tel:${BRAND.phone1Raw}" class="hover:text-[#F3E5AB] transition">${BRAND.phone1}</a>
                <a href="tel:${BRAND.phone2Raw}" class="hover:text-[#F3E5AB] transition">${BRAND.phone2}</a>
                <span class="text-emerald-400 font-semibold">${t("વિશ્વભરમાં ડિલિવરી", "Worldwide Shipping")}</span>
              </div>
            </div>
          </div>
          <div class="max-w-7xl mx-auto px-4 sm:px-5 h-16 md:h-[70px] flex items-center justify-between gap-3">
            <a href="/" class="flex items-center gap-2.5 shrink-0">
              <div class="w-10 h-10 rounded-xl bg-[#111625] border border-[#D4AF37]/60 flex items-center justify-center shadow-lg">
                <span class="font-display font-bold text-[#D4AF37] text-base tracking-wide">RK</span>
              </div>
              <div class="leading-tight">
                <div class="font-display font-bold text-base sm:text-lg tracking-wider gold-gradient-text">R K ENTERPRISE</div>
                <div class="text-[10px] tracking-[0.18em] text-slate-400 uppercase">${t("સુરત મેટલક્રાફ્ટ", "Surat Metalcraft")}</div>
              </div>
            </a>

            <nav class="hidden lg:flex items-center gap-6">
              ${NAV_ITEMS.map(
                (n) => `<a href="${n.href}" class="nav-link ${active === n.key ? "active" : ""}">${state.lang === "gu" ? n.gu : n.en}</a>`
              ).join("")}
            </nav>

            <div class="flex items-center gap-2">
              <select id="rke-currency-sel" aria-label="Currency" class="bg-[#111625] border border-white/15 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-200 outline-none focus:border-[#D4AF37]">
                <option value="INR" ${state.currency === "INR" ? "selected" : ""}>INR ₹</option>
                <option value="USD" ${state.currency === "USD" ? "selected" : ""}>USD $</option>
                <option value="EUR" ${state.currency === "EUR" ? "selected" : ""}>EUR €</option>
              </select>

              <button id="rke-lang-btn" class="px-2.5 py-1.5 rounded-lg bg-[#111625] border border-[#D4AF37]/35 text-xs font-bold text-[#F3E5AB] hover:bg-[#D4AF37]/15 transition">
                ${state.lang === "gu" ? "EN" : "ગુજરાતી"}
              </button>

              <button id="rke-cart-btn" aria-label="Open Bag" class="relative p-2 rounded-lg bg-[#111625] border border-white/15 text-slate-200 hover:border-[#D4AF37] transition">
                <i data-lucide="shopping-bag" class="w-4 h-4"></i>
                <span id="rke-cart-count" class="${totalQty === 0 ? "hidden" : ""} absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full gold-gradient-bg text-[#090C15] text-[10px] font-extrabold flex items-center justify-center">${totalQty}</span>
              </button>

              <button id="rke-mobile-btn" aria-label="Menu" class="lg:hidden p-2 rounded-lg bg-[#111625] border border-white/15 text-slate-200 hover:border-[#D4AF37]">
                <i data-lucide="menu" class="w-5 h-5"></i>
              </button>
            </div>
          </div>

          <div id="rke-mobile-menu" class="hidden lg:hidden border-t border-white/10 bg-[#0B0F1A] px-4 py-3">
            <div class="grid grid-cols-2 gap-2">
              ${NAV_ITEMS.map(
                (n) => `<a href="${n.href}" class="px-3 py-2.5 rounded-xl text-sm font-semibold ${active === n.key ? "bg-[#D4AF37]/20 text-[#F3E5AB] border border-[#D4AF37]/40" : "bg-white/5 text-slate-200"}">${state.lang === "gu" ? n.gu : n.en}</a>`
              ).join("")}
            </div>
          </div>
        </header>`;

      document.getElementById("rke-currency-sel")?.addEventListener("change", (e) => setCurrency(e.target.value));
      document.getElementById("rke-lang-btn")?.addEventListener("click", () => setLang(state.lang === "gu" ? "en" : "gu"));
      document.getElementById("rke-cart-btn")?.addEventListener("click", openCart);
      document.getElementById("rke-mobile-btn")?.addEventListener("click", () => {
        document.getElementById("rke-mobile-menu")?.classList.toggle("hidden");
      });
    }

    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="bg-[#06080F] border-t border-[#D4AF37]/15 pt-14 pb-8 text-slate-400">
          <div class="max-w-7xl mx-auto px-5 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div class="font-display font-bold text-xl gold-gradient-text tracking-wider">R K ENTERPRISE</div>
              <p class="text-sm text-slate-400 mt-3 leading-relaxed">
                ${t(
                  "સુરત, ગુજરાત સ્થિત વિશ્વસનીય ઇમિટેશન જ્વેલરી અને 5 વિશેષ ધાતુઓના મેન્યુફેક્ચરર. હોલસેલ, રિટેલ અને વિશ્વભરમાં શિપિંગ.",
                  "Trusted Surat-based manufacturer of imitation jewelry across 5 specialized metals. Wholesale, retail, and worldwide shipping."
                )}
              </p>
              <div class="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-[#D4AF37]/25 text-xs text-[#F3E5AB]">
                <i data-lucide="shield-check" class="w-3.5 h-3.5 text-[#D4AF37]"></i>
                GSTIN: ${BRAND.gstin}
              </div>
            </div>

            <div>
              <h4 class="text-white font-bold text-sm mb-4">${t("ઝડપી લિંક્સ", "Quick Pages")}</h4>
              <ul class="space-y-2.5 text-sm">
                <li><a href="/" class="hover:text-[#F3E5AB]">${t("હોમ", "Home")}</a></li>
                <li><a href="/catalog" class="hover:text-[#F3E5AB]">${t("પ્રોડક્ટ કેટેલોગ", "Product Catalog")}</a></li>
                <li><a href="/metals" class="hover:text-[#F3E5AB]">${t("5 ધાતુઓ & લાઈવ રેટ્સ", "5 Metals & Live Rates")}</a></li>
                <li><a href="/estimator" class="hover:text-[#F3E5AB]">${t("કસ્ટમ ઓર્ડર એસ્ટિમેટર", "Custom Order Estimator")}</a></li>
                <li><a href="/custom-orders" class="hover:text-[#F3E5AB]">${t("હોલસેલ & OEM", "Wholesale & OEM")}</a></li>
              </ul>
            </div>

            <div>
              <h4 class="text-white font-bold text-sm mb-4">${t("કંપની & સપોર્ટ", "Company & Support")}</h4>
              <ul class="space-y-2.5 text-sm">
                <li><a href="/about" class="hover:text-[#F3E5AB]">${t("અમારા વિશે & GST", "About & GST Verification")}</a></li>
                <li><a href="/contact" class="hover:text-[#F3E5AB]">${t("સંપર્ક & સરનામું", "Contact & Address")}</a></li>
                <li><a href="/admin" class="hover:text-[#F3E5AB]">${t("માલિક એડમિન પેનલ", "Owner Admin Panel")}</a></li>
                <li><a href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener" class="text-emerald-400 hover:underline">WhatsApp Inquiry</a></li>
              </ul>
            </div>

            <div>
              <h4 class="text-white font-bold text-sm mb-4">${t("સંપર્ક વિગત", "Contact Details")}</h4>
              <p class="text-xs leading-relaxed text-slate-400">${BRAND.address}</p>
              <div class="mt-3 space-y-1.5 text-sm">
                <div><a href="tel:${BRAND.phone1Raw}" class="text-slate-200 hover:text-[#F3E5AB]">${BRAND.phone1}</a></div>
                <div><a href="tel:${BRAND.phone2Raw}" class="text-slate-200 hover:text-[#F3E5AB]">${BRAND.phone2}</a></div>
              </div>
              <div class="mt-3 text-xs text-slate-500">${t("માલિક:", "Founder:")} ${BRAND.ownerGu}</div>
            </div>
          </div>

          <div class="max-w-7xl mx-auto px-5 mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>© 2026 R K Enterprise • ${BRAND.ownerGu}</div>
            <div>${t("નિયમિત કામકાજ: ઇમિટેશન જ્વેલરી • રિયલ ડાયમંડ ફક્ત સ્પેશિયલ ઓર્ડર પર", "Regular catalog: Imitation jewelry • Diamond jewelry on special order only")}</div>
          </div>
        </footer>`;
    }

    // Ensure Cart Drawer exists once
    if (!document.getElementById("rke-cart-drawer")) {
      const drawer = document.createElement("div");
      drawer.id = "rke-cart-drawer";
      drawer.className = "fixed inset-0 z-[105] hidden drawer-backdrop";
      drawer.addEventListener("click", (e) => {
        if (e.target === drawer) closeCart();
      });
      drawer.innerHTML = `
        <aside class="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[#0E1320] border-l border-[#D4AF37]/25 shadow-2xl flex flex-col">
          <div class="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i data-lucide="shopping-bag" class="w-5 h-5 text-[#D4AF37]"></i>
              <h3 class="font-display font-bold text-lg text-white">${t("શોપિંગ બેગ", "Shopping Bag")}</h3>
            </div>
            <button onclick="RKE.closeCart()" class="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-300">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
          <div id="rke-cart-items" class="flex-1 overflow-y-auto p-4 space-y-3"></div>
          <div class="p-5 border-t border-white/10 bg-[#090C15]">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm text-slate-400">${t("અંદાજિત કુલ", "Estimated Subtotal")}</span>
              <span id="rke-cart-subtotal" class="text-xl font-extrabold text-[#F3E5AB]">₹0</span>
            </div>
            <button onclick="RKE.checkoutCartWhatsApp()" class="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition">
              <i data-lucide="message-circle" class="w-4 h-4"></i>
              ${t("WhatsApp પર ઓર્ડર મોકલો", "Order via WhatsApp")}
            </button>
            <button onclick="RKE.clearCart()" class="w-full mt-2 py-2 text-xs text-slate-400 hover:text-red-400 transition">
              ${t("બેગ ખાલી કરો", "Clear Bag")}
            </button>
          </div>
        </aside>`;
      document.body.appendChild(drawer);
    }

    if (window.lucide) lucide.createIcons();
  }

  function registerSW() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }

  function init() {
    renderChrome();
    applyStaticI18n();
    saveCart();
    renderCartDrawer();
    fetchServerData();
    registerSW();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.RKE = {
    BRAND,
    state,
    t,
    escHtml,
    formatMoney,
    showToast,
    setLang,
    setCurrency,
    addToCart,
    updateCartQty,
    clearCart,
    openCart,
    closeCart,
    checkoutCartWhatsApp,
    openQuickView,
    closeQuickView,
    openLightbox,
    closeLightbox,
    refreshData: fetchServerData,
    STORAGE
  };
})();
