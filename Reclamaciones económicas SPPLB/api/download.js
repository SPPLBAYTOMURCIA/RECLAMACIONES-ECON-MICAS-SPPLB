const fs = require("fs");
const path = require("path");

const DOCS = {
  vacaciones: { file: "vacaciones.docx", downloadName: "Pluses_en_vacaciones.docx" },
  pagas_extras: { file: "pagas_extras.docx", downloadName: "Turnicidad_nocturnidad_festividad_pagas_extras.docx" },
  asuntos_propios: { file: "asuntos_propios.docx", downloadName: "Pluses_en_asuntos_propios.docx" },
};

function readAllowedEmails() {
  const p = path.join(process.cwd(), "data", "allowed_emails.json");
  const raw = fs.readFileSync(p, "utf8");
  const obj = JSON.parse(raw);
  const list = Array.isArray(obj.allowed_emails) ? obj.allowed_emails : [];
  return new Set(list.map(e => String(e || "").trim().toLowerCase()).filter(Boolean));
}

function sendJson(res, statusCode, bodyObj) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(bodyObj));
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.end();
  }

  if (req.method !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Método no permitido" });
  }

  let body = req.body;
  try {
    if (typeof body === "string") body = JSON.parse(body);
  } catch (_) {
    body = null;
  }

  const email = String(body?.email || "").trim().toLowerCase();
  const docKey = String(body?.doc || "").trim();

  if (!email) return sendJson(res, 400, { ok: false, error: "Falta el correo electrónico" });
  if (!docKey || !DOCS[docKey]) return sendJson(res, 400, { ok: false, error: "Opción no válida" });

  let allowed;
  try {
    allowed = readAllowedEmails();
  } catch (e) {
    return sendJson(res, 500, { ok: false, error: "No se pudo cargar la lista de correos autorizados" });
  }

  if (!allowed.has(email)) {
    return sendJson(res, 403, { ok: false, error: "Correo no autorizado" });
  }

  const { file, downloadName } = DOCS[docKey];
  const filePath = path.join(process.cwd(), "private_files", file);

  let fileBuffer;
  try {
    fileBuffer = fs.readFileSync(filePath);
  } catch (e) {
    return sendJson(res, 404, { ok: false, error: "Archivo no encontrado" });
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
  res.setHeader("Cache-Control", "no-store");
  // optional CORS (useful if embedded elsewhere)
  res.setHeader("Access-Control-Allow-Origin", "*");
  return res.end(fileBuffer);
};
