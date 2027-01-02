// Estadísticas de marktravels.cl (GestixPro), en https://stats.marktravels.cl/. Guarda solo cantidades por día:
// tabla vistas = videos (video, idioma, vista o completa); tabla cuentas = todo lo demás (tipo, clave y cuántas veces).
// No guarda la IP ni ningún dato de quien visita, no usa cookies y no lleva registros (observability apagado).
// DB: base D1. HUELLA: huella de la clave de la página privada (la clave misma no se guarda aquí).
const ORIGEN = "https://marktravels.cl";
const PAGINA = ORIGEN + "/assets/vistas-pagina.txt"; // la página vive en el repositorio; los datos, solo aquí
const HUELLA = "__HUELLA__";
const ORIGENES = ["directo", "instagram", "google", "whatsapp", "ia", "facebook", "tiktok", "youtube", "buscador", "gestixpro"];
const IAS = ["chatgpt", "gemini", "perplexity", "copilot", "claude"];
const BOTONES = ["whatsapp", "reserva", "propuesta", "cotizar", "cotizacion", "postulacion", "viajes", "bus", "instagram", "gestixpro"];
// Tope de 100 claves por día y tipo: nadie puede llenar la base con páginas inventadas
const SUMA = "INSERT INTO cuentas (dia, tipo, clave, n) SELECT ?1, ?2, ?3, 1 WHERE (SELECT COUNT(*) FROM cuentas WHERE dia = ?1 AND tipo = ?2 AND clave <> ?3) < 100 ON CONFLICT (dia, tipo, clave) DO UPDATE SET n = n + 1";
const seg = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff", "x-frame-options": "DENY" };
const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
async function huella(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function ancho(ip) { // en IPv6 cada equipo cambia el final: se compara la red de la casa (los 4 primeros grupos)
  if (!ip.includes(":")) return ip;
  const [a, b] = ip.split("::"), i = a ? a.split(":") : [], f = b ? b.split(":") : [];
  return [...i, ...Array(Math.max(0, 8 - i.length - f.length)).fill("0"), ...f].slice(0, 4).map(x => x.replace(/^0+(?=.)/, "")).join(":");
}
const conexion = (req, env) => huella(HUELLA + "|" + ancho(req.headers.get("cf-connecting-ip") || ""));
const fuera = async (req, env) => !!(await env.DB.prepare("SELECT 1 FROM excluidas WHERE huella = ?").bind(await conexion(req, env)).first());
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...seg, "content-type": "application/json; charset=utf-8" } });
export default {
  async fetch(req, env) {
    const ruta = new URL(req.url).pathname, m = req.method;
    if (ruta === "/v" && m === "POST") {
      const nada = new Response(null, { status: 204, headers: seg });
      if (req.headers.get("origin") !== ORIGEN || +(req.headers.get("content-length") || 0) > 400 || /bot|crawl|spider|headless|lighthouse|preview/i.test(req.headers.get("user-agent") || "")) return nada;
      let d; try { d = JSON.parse((await req.text()).slice(0, 400)); } catch { return nada; }
      if (!d) return nada;
      const suma = lista => env.DB.batch(lista.map(([tipo, clave]) => env.DB.prepare(SUMA).bind(hoy(), tipo, clave)));
      const pagina = ["pagina", d.p], si = (lista, x, otro) => lista.includes(x) ? x : otro;
      if (d.t === "visita" || d.t === "pagina") {
        if (!/^\/[a-z0-9\/-]{0,90}$/.test(d.p) || await fuera(req, env)) return nada;
        if (d.t === "pagina") { await suma([pagina]); return nada; }
        const c = req.cf || {}, l = [["visita", "total"], pagina, ["origen", si(ORIGENES, d.o, "otra")], ["equipo", si(["celular", "tablet"], d.e, "computador")], ["idioma", si(["en", "pt"], d.i, "es")], ["ciudad", (c.city || "").slice(0, 60) + "|" + (c.country || "")]];
        if (d.o === "ia") l.push(["ia", si(IAS, d.a, "otra")]);
        await suma(l); return nada;
      }
      if (d.t === "boton") { if (BOTONES.includes(d.b) && !await fuera(req, env)) await suma([["boton", d.b]]); return nada; }
      if (!/^[a-z0-9-]{1,30}$/.test(d.v) || !["es", "en", "pt"].includes(d.i) || !["vista", "completa"].includes(d.t)) return nada;
      if (await fuera(req, env)) return nada;
      // Tope de 30 videos distintos: nadie puede llenar la base con nombres inventados
      await env.DB.prepare("INSERT INTO vistas (dia, video, idioma, tipo, n) SELECT ?1, ?2, ?3, ?4, 1 WHERE (SELECT COUNT(DISTINCT video) FROM vistas WHERE video <> ?2) < 30 ON CONFLICT (dia, video, idioma, tipo) DO UPDATE SET n = n + 1").bind(hoy(), d.v, d.i, d.t).run();
      return nada;
    }
    if (ruta === "/datos" || ruta === "/conexion") {
      const k = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
      if (!k || await huella(k) !== HUELLA) return json({ error: "clave" }, 401);
      if (ruta === "/datos" && m === "GET") return json({ hoy: hoy(), fuera: await fuera(req, env), filas: (await env.DB.prepare("SELECT dia, video, idioma, tipo, n FROM vistas ORDER BY dia").all()).results, cuentas: (await env.DB.prepare("SELECT dia, tipo, clave, n FROM cuentas ORDER BY dia").all()).results });
      if (ruta === "/conexion" && m === "PUT") { await env.DB.prepare("INSERT OR REPLACE INTO excluidas (huella, dia) VALUES (?, ?)").bind(await conexion(req, env), hoy()).run(); return json({ fuera: true }); }
      if (ruta === "/conexion" && m === "DELETE") { await env.DB.prepare("DELETE FROM excluidas WHERE huella = ?").bind(await conexion(req, env)).run(); return json({ fuera: false }); }
      return json({ error: "metodo" }, 405);
    }
    if (ruta === "/" && m === "GET") { const p = await fetch(PAGINA, { cf: { cacheTtl: 300 } }); if (!p.ok) return new Response("Intenta en un momento", { status: 502, headers: seg }); return new Response(await p.text(), { headers: { ...seg, "content-type": "text/html; charset=utf-8", "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } }); }
    return new Response("No existe", { status: 404, headers: seg });
  }
};
