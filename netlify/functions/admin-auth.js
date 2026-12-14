const crypto = require("node:crypto");
const json = (statusCode, body) => ({ statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) });
function sign(value, secret) { return crypto.createHmac("sha256", secret).update(value).digest("base64url"); }
function valid(token, secret) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return false;
  const expected = sign(parts[0], secret);
  const a = Buffer.from(parts[1]); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")); return payload.exp > Date.now(); } catch (_) { return false; }
}
exports.handler = async (event) => {
  const password = process.env.DPEDRO_ADMIN_PASSWORD;
  const secret = process.env.DPEDRO_ADMIN_SECRET;
  if (!password || !secret || secret.length < 32) return json(503, { error: "Configuração de autenticação não concluída no Netlify." });
  if (event.httpMethod === "POST") {
    let supplied = "";
    try { supplied = JSON.parse(event.body || "{}").password || ""; } catch (_) {}
    const a = Buffer.from(String(supplied)); const b = Buffer.from(password);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return json(401, { error: "Credenciais inválidas." });
    const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })).toString("base64url");
    return json(200, { token: payload + "." + sign(payload, secret) });
  }
  if (event.httpMethod === "GET") {
    const token = (event.headers.authorization || "").replace(/^Bearer\s+/i, "");
    return valid(token, secret) ? json(200, { valid: true }) : json(401, { valid: false });
  }
  return json(405, { error: "Método não permitido." });
};