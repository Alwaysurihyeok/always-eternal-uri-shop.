import { getStore } from "@netlify/blobs";

const store = getStore("always-eternal-uri-shop");
const COOKIE = "ae_admin_session";
const SESSION_HOURS = 12;

const emptyData = () => ({ products: [], orders: [] });

async function readData() {
  return (await store.get("shop-data", { type: "json" })) || emptyData();
}
async function writeData(data) {
  await store.setJSON("shop-data", data);
}
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
function cookieValue(request, name) {
  const raw = request.headers.get("cookie") || "";
  const part = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : "";
}
function b64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))));
}
async function makeSession(secret) {
  const exp = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const nonce = crypto.randomUUID();
  const payload = `${exp}.${nonce}`;
  return `${payload}.${await sign(payload, secret)}`;
}
async function validSession(request, secret) {
  const token = cookieValue(request, COOKIE);
  const parts = token.split(".");
  if (parts.length !== 3 || Number(parts[0]) < Date.now()) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  return parts[2] === await sign(payload, secret);
}
function normalize(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").trim();
}
function cleanText(value, max = 300) {
  return String(value ?? "").trim().slice(0, max);
}
function safeProduct(p) {
  return {
    id: cleanText(p.id, 80) || crypto.randomUUID(),
    name: cleanText(p.name, 160),
    category: cleanText(p.category, 100),
    price: Math.max(0, Number(p.price) || 0),
    collected: Math.max(0, Number(p.collected) || 0),
    images: Array.isArray(p.images) ? p.images.filter(x => typeof x === "string" && x.length < 2_000_000).slice(0, 8) : [],
    dlck: cleanText(p.dlck, 100),
    rules: cleanText(p.rules, 3000),
    updatedAt: new Date().toISOString()
  };
}
function safeOrder(o) {
  const allowed = ["Đang chuyển khoản", "Đã đặt in", "Đang gói", "Đang ship", "DONE"];
  return {
    id: cleanText(o.id, 80) || crypto.randomUUID(),
    facebookName: cleanText(o.facebookName, 160),
    productId: cleanText(o.productId, 80),
    productName: cleanText(o.productName, 160),
    quantity: Math.max(1, Number(o.quantity) || 1),
    status: allowed.includes(o.status) ? o.status : allowed[0],
    note: cleanText(o.note, 500)
  };
}

export default async (request) => {
  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "";
  const adminPassword = Netlify.env.get("ADMIN_PASSWORD");
  const sessionSecret = Netlify.env.get("SESSION_SECRET");

  if (!adminPassword || !sessionSecret) {
    return json({ error: "Admin chưa cấu hình ADMIN_PASSWORD và SESSION_SECRET trong Netlify." }, 503);
  }

  if (request.method === "POST" && action === "login") {
    const body = await request.json().catch(() => ({}));
    if (String(body.password || "") !== adminPassword) return json({ error: "Mật khẩu chưa đúng." }, 401);
    const token = await makeSession(sessionSecret);
    return json({ ok: true }, 200, {
      "set-cookie": `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}`
    });
  }

  if (request.method === "POST" && action === "logout") {
    return json({ ok: true }, 200, {
      "set-cookie": `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
    });
  }

  if (request.method === "GET" && action === "products") {
    const data = await readData();
    return json({ products: data.products || [] });
  }

  if (request.method === "GET" && action === "lookup") {
    const name = normalize(url.searchParams.get("name"));
    if (name.length < 2) return json({ orders: [] });
    const data = await readData();
    const matches = (data.orders || []).filter(o => normalize(o.facebookName).includes(name));
    return json({
      orders: matches.map(o => ({
        facebookName: o.facebookName,
        productName: o.productName,
        quantity: o.quantity,
        status: o.status,
        note: o.note
      }))
    });
  }

  if (!(await validSession(request, sessionSecret))) return json({ error: "Bạn cần đăng nhập Admin." }, 401);

  if (request.method === "GET" && action === "admin-data") {
    return json(await readData());
  }

  if (request.method === "POST" && action === "save-data") {
    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.products) || !Array.isArray(body.orders)) {
      return json({ error: "Dữ liệu gửi lên không hợp lệ." }, 400);
    }
    const products = body.products.map(safeProduct).filter(p => p.name);
    const orders = body.orders.map(safeOrder).filter(o => o.facebookName && o.productName);
    await writeData({ products, orders });
    return json({ ok: true, products: products.length, orders: orders.length });
  }

  return json({ error: "Không tìm thấy yêu cầu." }, 404);
};
