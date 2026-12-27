"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const DATA_FILE = path.join(__dirname, "data.json");
const MAX_BODY_BYTES = 25 * 1024 * 1024; // 25 MB for multi-photo uploads
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "2027";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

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

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

const CLEAN_ROUTES = {
  "/": "index.html",
  "/index.html": "index.html",
  "/catalog": "catalog.html",
  "/metals": "metals.html",
  "/estimator": "estimator.html",
  "/custom-orders": "custom-orders.html",
  "/about": "about.html",
  "/contact": "contact.html",
  "/admin": "admin.html"
};

const tokens = new Map();

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string" || !storedHash.includes(":")) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createInitialData() {
  return {
    products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
    seeded: true,
    metals: JSON.parse(JSON.stringify(DEFAULT_METALS)),
    finishes: JSON.parse(JSON.stringify(DEFAULT_FINISHES)),
    fingerprints: [],
    inquiries: [],
    adminPasswordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
    updatedAt: Date.now()
  };
}

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const init = createInitialData();
      saveData(init);
      return init;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed.adminPasswordHash) {
      parsed.adminPasswordHash = hashPassword(DEFAULT_ADMIN_PASSWORD);
    }
    if (!Array.isArray(parsed.products) || (parsed.products.length === 0 && !parsed.seeded)) {
      parsed.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
      parsed.seeded = true;
    }
    if (!Array.isArray(parsed.metals) || parsed.metals.length === 0) {
      parsed.metals = JSON.parse(JSON.stringify(DEFAULT_METALS));
    }
    if (!Array.isArray(parsed.finishes) || parsed.finishes.length === 0) {
      parsed.finishes = JSON.parse(JSON.stringify(DEFAULT_FINISHES));
    }
    if (!Array.isArray(parsed.fingerprints)) parsed.fingerprints = [];
    if (!Array.isArray(parsed.inquiries)) parsed.inquiries = [];
    return parsed;
  } catch (err) {
    console.error("Failed to read data.json, recreating:", err.message);
    const init = createInitialData();
    saveData(init);
    return init;
  }
}

function saveData(data) {
  data.updatedAt = Date.now();
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpFile, DATA_FILE);
}

let db = loadData();

function issueToken() {
  const token = crypto.randomBytes(32).toString("hex");
  tokens.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

function isAuthorized(req) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return false;
  const token = auth.slice(7).trim();
  const expiry = tokens.get(token);
  if (!expiry || Date.now() > expiry) {
    tokens.delete(token);
    return false;
  }
  return true;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Payload too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("Invalid JSON"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function publicSnapshot() {
  return {
    products: db.products,
    seeded: Boolean(db.seeded),
    metals: db.metals,
    finishes: db.finishes,
    fingerprints: db.fingerprints,
    updatedAt: db.updatedAt
  };
}

function serveStaticFile(res, absPath, cacheControl = "public, max-age=86400") {
  const rootDir = path.resolve(__dirname);
  const resolved = path.resolve(absPath);
  if (!resolved.startsWith(rootDir + path.sep) && resolved !== rootDir) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not Found");
  }
  const ext = path.extname(resolved).toLowerCase();
  const mime = MIME_TYPES[ext] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": mime,
    "Cache-Control": cacheControl
  });
  fs.createReadStream(resolved).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
      });
      return res.end();
    }

    const reqUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = reqUrl.pathname;

    // Health check
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, time: new Date().toISOString(), pages: Object.keys(CLEAN_ROUTES).length });
    }

    // Public catalog & settings read (never exposes password hash or customer inquiries)
    if (req.method === "GET" && pathname === "/api/data") {
      return sendJson(res, 200, publicSnapshot());
    }

    // Public inquiry / WhatsApp order logging
    if (req.method === "POST" && pathname === "/api/inquiries") {
      const body = await readJsonBody(req);
      const inquiry = {
        id: "INQ-" + Date.now().toString(36).toUpperCase(),
        type: String(body.type || "inquiry").slice(0, 40),
        name: String(body.name || "").slice(0, 120),
        phone: String(body.phone || "").slice(0, 40),
        city: String(body.city || "").slice(0, 120),
        message: String(body.message || "").slice(0, 2000),
        totalINR: Number(body.totalINR || 0),
        items: Array.isArray(body.items) ? body.items.slice(0, 50) : [],
        status: "new",
        createdAt: new Date().toISOString()
      };
      db.inquiries.unshift(inquiry);
      if (db.inquiries.length > 500) db.inquiries = db.inquiries.slice(0, 500);
      saveData(db);
      return sendJson(res, 201, { ok: true, inquiry });
    }

    // Admin password login
    if (req.method === "POST" && pathname === "/api/admin/login") {
      const body = await readJsonBody(req);
      const password = String(body.password || "").trim();
      if (!password || !verifyPassword(password, db.adminPasswordHash)) {
        return sendJson(res, 401, { ok: false, error: "INVALID_PASSWORD" });
      }
      return sendJson(res, 200, { ok: true, token: issueToken() });
    }

    // Biometric login check (matches registered credentialId)
    if (req.method === "POST" && pathname === "/api/admin/login-biometric") {
      const body = await readJsonBody(req);
      const credId = String(body.credentialId || "").trim();
      const matched = db.fingerprints.some((fp) => fp && (fp.credentialId === credId || fp.id === credId));
      if (!credId || !matched) {
        return sendJson(res, 401, { ok: false, error: "UNKNOWN_BIOMETRIC" });
      }
      return sendJson(res, 200, { ok: true, token: issueToken() });
    }

    // Change admin password (persisted server-side for ALL devices)
    if (req.method === "POST" && pathname === "/api/admin/password") {
      const body = await readJsonBody(req);
      const curr = String(body.currentPassword || "").trim();
      const next = String(body.newPassword || "").trim();
      if (next.length < 4) {
        return sendJson(res, 400, { ok: false, error: "PASSWORD_TOO_SHORT" });
      }
      if (!verifyPassword(curr, db.adminPasswordHash)) {
        return sendJson(res, 401, { ok: false, error: "INVALID_CURRENT_PASSWORD" });
      }
      db.adminPasswordHash = hashPassword(next);
      saveData(db);
      tokens.clear(); // revoke old sessions on other devices
      return sendJson(res, 200, { ok: true, token: issueToken() });
    }

    // Protected Admin CRUD routes
    if (pathname.startsWith("/api/")) {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { ok: false, error: "UNAUTHORIZED" });
      }

      // View inquiries
      if (req.method === "GET" && pathname === "/api/inquiries") {
        return sendJson(res, 200, { ok: true, inquiries: db.inquiries });
      }

      // Delete inquiry
      if (req.method === "DELETE" && pathname.startsWith("/api/inquiries/")) {
        const id = decodeURIComponent(pathname.slice("/api/inquiries/".length));
        db.inquiries = db.inquiries.filter((q) => String(q.id) !== id);
        saveData(db);
        return sendJson(res, 200, { ok: true, inquiries: db.inquiries });
      }

      // Add fingerprint slot
      if (req.method === "POST" && pathname === "/api/fingerprints") {
        const body = await readJsonBody(req);
        if (db.fingerprints.length >= 10) {
          return sendJson(res, 400, { ok: false, error: "MAX_FINGERPRINTS" });
        }
        const fp = body.fingerprint || body;
        if (!fp || !fp.id) {
          return sendJson(res, 400, { ok: false, error: "INVALID_FINGERPRINT" });
        }
        db.fingerprints.push(fp);
        saveData(db);
        return sendJson(res, 201, { ok: true, fingerprints: db.fingerprints });
      }

      // Delete fingerprint slot
      if (req.method === "DELETE" && pathname.startsWith("/api/fingerprints/")) {
        const id = decodeURIComponent(pathname.slice("/api/fingerprints/".length));
        db.fingerprints = db.fingerprints.filter((f) => String(f.id) !== id);
        saveData(db);
        return sendJson(res, 200, { ok: true, fingerprints: db.fingerprints });
      }

      // Create product
      if (req.method === "POST" && pathname === "/api/products") {
        const body = await readJsonBody(req);
        const product = body.product || body;
        if (!product || !product.id || !product.name) {
          return sendJson(res, 400, { ok: false, error: "INVALID_PRODUCT" });
        }
        db.products.unshift(product);
        db.seeded = true;
        saveData(db);
        return sendJson(res, 201, { ok: true, product, products: db.products });
      }

      // Update product
      if (req.method === "PUT" && pathname.startsWith("/api/products/")) {
        const id = decodeURIComponent(pathname.slice("/api/products/".length));
        const body = await readJsonBody(req);
        const updated = body.product || body;
        const idx = db.products.findIndex((p) => String(p.id) === id);
        if (idx === -1) {
          db.products.unshift({ ...updated, id });
        } else {
          db.products[idx] = { ...db.products[idx], ...updated, id };
        }
        db.seeded = true;
        saveData(db);
        return sendJson(res, 200, { ok: true, products: db.products });
      }

      // Delete product
      if (req.method === "DELETE" && pathname.startsWith("/api/products/")) {
        const id = decodeURIComponent(pathname.slice("/api/products/".length));
        db.products = db.products.filter((p) => String(p.id) !== id);
        db.seeded = true;
        saveData(db);
        return sendJson(res, 200, { ok: true, products: db.products });
      }

      // Save metals table
      if (req.method === "PUT" && pathname === "/api/metals") {
        const body = await readJsonBody(req);
        if (!Array.isArray(body.metals)) {
          return sendJson(res, 400, { ok: false, error: "INVALID_METALS" });
        }
        db.metals = body.metals;
        saveData(db);
        return sendJson(res, 200, { ok: true, metals: db.metals });
      }

      // Save finishes table
      if (req.method === "PUT" && pathname === "/api/finishes") {
        const body = await readJsonBody(req);
        if (!Array.isArray(body.finishes)) {
          return sendJson(res, 400, { ok: false, error: "INVALID_FINISHES" });
        }
        db.finishes = body.finishes;
        saveData(db);
        return sendJson(res, 200, { ok: true, finishes: db.finishes });
      }

      // Reset default rates
      if (req.method === "POST" && pathname === "/api/rates/reset") {
        db.metals = JSON.parse(JSON.stringify(DEFAULT_METALS));
        db.finishes = JSON.parse(JSON.stringify(DEFAULT_FINISHES));
        saveData(db);
        return sendJson(res, 200, { ok: true, metals: db.metals, finishes: db.finishes });
      }

      return sendJson(res, 404, { ok: false, error: "API_NOT_FOUND" });
    }

    // Serve clean multi-page routes
    if (req.method === "GET" && Object.prototype.hasOwnProperty.call(CLEAN_ROUTES, pathname)) {
      return serveStaticFile(res, path.join(__dirname, CLEAN_ROUTES[pathname]), "no-cache");
    }

    // Serve direct .html routes
    if (req.method === "GET" && pathname.endsWith(".html")) {
      const target = path.join(__dirname, path.basename(pathname));
      if (fs.existsSync(target)) {
        return serveStaticFile(res, target, "no-cache");
      }
    }

    // Serve PWA root files
    if (req.method === "GET" && ["/manifest.json", "/sw.js", "/icon-192.png", "/icon-512.png"].includes(pathname)) {
      const cc = pathname === "/sw.js" ? "no-cache" : "public, max-age=86400";
      return serveStaticFile(res, path.join(__dirname, pathname.slice(1)), cc);
    }

    // Serve /assets/* files cleanly
    if (req.method === "GET" && pathname.startsWith("/assets/")) {
      const rel = decodeURIComponent(pathname.slice(1));
      return serveStaticFile(res, path.join(__dirname, rel), "public, max-age=604800");
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  } catch (err) {
    console.error("Server error:", err);
    sendJson(res, err.status || 500, { ok: false, error: err.message || "SERVER_ERROR" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`R K Enterprise Multi-Page E-Commerce Server running at http://localhost:${PORT}`);
});
