"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const DATA_FILE = path.join(__dirname, "data.json");
const INDEX_FILE = path.join(__dirname, "index.html");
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
    products: [],
    seeded: false,
    metals: JSON.parse(JSON.stringify(DEFAULT_METALS)),
    finishes: JSON.parse(JSON.stringify(DEFAULT_FINISHES)),
    fingerprints: [],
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
    if (!Array.isArray(parsed.products)) parsed.products = [];
    if (!Array.isArray(parsed.metals) || parsed.metals.length === 0) {
      parsed.metals = JSON.parse(JSON.stringify(DEFAULT_METALS));
    }
    if (!Array.isArray(parsed.finishes) || parsed.finishes.length === 0) {
      parsed.finishes = JSON.parse(JSON.stringify(DEFAULT_FINISHES));
    }
    if (!Array.isArray(parsed.fingerprints)) parsed.fingerprints = [];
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
      return sendJson(res, 200, { ok: true, time: new Date().toISOString() });
    }

    // Public catalog & settings read (never exposes password hash)
    if (req.method === "GET" && pathname === "/api/data") {
      return sendJson(res, 200, publicSnapshot());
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

    // Serve storefront index.html
    if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      const content = fs.readFileSync(INDEX_FILE, "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(content);
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  } catch (err) {
    console.error("Server error:", err);
    sendJson(res, err.status || 500, { ok: false, error: err.message || "SERVER_ERROR" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`R K Enterprise server running at http://localhost:${PORT}`);
});
