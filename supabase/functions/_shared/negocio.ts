// Reglas compartidas por las funciones de la Ventanilla Única del IIAP:
// días hábiles de Colombia, tipos de solicitud y textos de los correos.

export const CLASES: Record<string, { nombre: string; corto: string; dias: number; norma: string; subserie: string }> = {
  peticion_general: { nombre: 'Derecho de petición de interés general o particular', corto: 'Petición general', dias: 15, norma: 'Ley 1755 de 2015, art. 14', subserie: 'Peticiones' },
  peticion_documentos: { nombre: 'Petición de documentos o información', corto: 'Documentos e información', dias: 10, norma: 'Ley 1755 de 2015, art. 14, num. 1', subserie: 'Peticiones' },
  consulta: { nombre: 'Consulta', corto: 'Consulta', dias: 30, norma: 'Ley 1755 de 2015, art. 14, num. 2', subserie: 'Consultas' },
  queja: { nombre: 'Queja', corto: 'Queja', dias: 15, norma: 'Ley 1755 de 2015, art. 14', subserie: 'Quejas' },
  reclamo: { nombre: 'Reclamo', corto: 'Reclamo', dias: 15, norma: 'Ley 1755 de 2015, art. 14', subserie: 'Reclamos' },
  sugerencia: { nombre: 'Sugerencia', corto: 'Sugerencia', dias: 15, norma: 'Ley 1755 de 2015, art. 14', subserie: 'Sugerencias' },
  denuncia: { nombre: 'Denuncia', corto: 'Denuncia', dias: 15, norma: 'Ley 1755 de 2015, art. 14', subserie: 'Denuncias' },
};

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const pad = (n: number, w = 2) => String(n).padStart(w, '0');

/** Fecha civil (sin hora) manejada en UTC para no depender de la zona del servidor. */
type F = Date;
const civil = (y: number, m: number, d: number): F => new Date(Date.UTC(y, m - 1, d));
const masDias = (d: F, n: number): F => new Date(d.getTime() + n * 86400000);
const ymd = (d: F) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

/** Fecha y hora de Bogotá (UTC-5, sin horario de verano) para un instante. */
export function bogota(iso: string) {
  const t = new Date(new Date(iso).getTime() - 5 * 3600000);
  return { dia: civil(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()), hhmm: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}` };
}

function pascua(y: number): F {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return civil(y, mes, dia);
}
const lunesSiguiente = (d: F) => { let x = d; while (x.getUTCDay() !== 1) x = masDias(x, 1); return x; };
const cacheFestivos: Record<number, Set<string>> = {};
/** Festivos de Colombia (Ley 51 de 1983). */
function festivos(y: number): Set<string> {
  if (cacheFestivos[y]) return cacheFestivos[y];
  const s = new Set<string>();
  [[1, 1], [5, 1], [7, 20], [8, 7], [12, 8], [12, 25]].forEach(([m, d]) => s.add(ymd(civil(y, m, d))));
  [[1, 6], [3, 19], [6, 29], [8, 15], [10, 12], [11, 1], [11, 11]].forEach(([m, d]) => s.add(ymd(lunesSiguiente(civil(y, m, d)))));
  const e = pascua(y);
  s.add(ymd(masDias(e, -3))); s.add(ymd(masDias(e, -2)));
  s.add(ymd(lunesSiguiente(masDias(e, 39)))); s.add(ymd(lunesSiguiente(masDias(e, 60)))); s.add(ymd(lunesSiguiente(masDias(e, 68))));
  cacheFestivos[y] = s;
  return s;
}
const habil = (d: F) => { const w = d.getUTCDay(); return w !== 0 && w !== 6 && !festivos(d.getUTCFullYear()).has(ymd(d)); };
/** n-ésimo día hábil después de la fecha de radicación (el término corre desde el día siguiente). */
export function vencimiento(iso: string, n: number): string {
  let d = bogota(iso).dia, c = 0;
  while (c < n) { d = masDias(d, 1); if (habil(d)) c++; }
  return ymd(d);
}
const fmtFecha = (d: F) => `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
export const fmtLargo = (s: string) => { const [y, m, d] = s.split('-').map(Number); const x = civil(y, m, d); return `${DIAS[x.getUTCDay()]} ${fmtFecha(x)}`; };

const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function nuevoCodigo(): string {
  const b = new Uint8Array(5); crypto.getRandomValues(b);
  return Array.from(b, (x) => CODIGO[x % CODIGO.length]).join('');
}
export function idCorreo(): string {
  const b = new Uint8Array(4); crypto.getRandomValues(b);
  return `M${Date.now().toString(36)}${Array.from(b, (x) => (x % 36).toString(36)).join('')}`;
}

const FIRMA = 'Ventanilla Única – Archivo y Correspondencia\nInstituto de Investigaciones Ambientales del Pacífico – IIAP\nCra 7 N° 29-57, B/ César Conto, Quibdó, Chocó · www.iiap.org.co';
export const MAIL_FROM_TXT = 'Ventanilla Única IIAP <ventanillaunica@iiap.org.co>';
export const MAIL_SYS_TXT = 'Notificaciones Ventanilla Única <notificaciones@iiap.org.co>';

// deno-lint-ignore no-explicit-any
export function correoAcuse(r: any) {
  const m = r.remitente; const c = CLASES[r.clase]; const b = bogota(r.fecha);
  const saludo = m.tipoPersona === 'natural' ? 'Respetado(a) señor(a):' : 'Respetados señores:';
  return {
    id: idCorreo(), f: r.fecha, de: MAIL_FROM_TXT, para: m.email, paraNombre: m.nombre, radicado: r.id, interno: false, real: null,
    adjuntos: [{ tipo: 'constancia', id: r.id, n: `Constancia de radicación ${r.id}.pdf` }],
    asunto: `Acuse de radicación ${r.id} – IIAP`,
    cuerpo: `${saludo}\n\nEl Instituto de Investigaciones Ambientales del Pacífico – IIAP recibió su solicitud «${c.corto}» el ${fmtFecha(b.dia)} a las ${b.hhmm}, por el canal «${r.canal}».\n\nNúmero de radicado: ${r.id}\nCódigo de verificación: ${r.codigo}\nAsunto: ${r.asunto}\nFecha máxima de respuesta: ${fmtLargo(r.vence)} (${r.terminoDias} días hábiles, ${c.norma})\n\nCon el número de radicado y el código de verificación puede consultar el estado de su solicitud en el portal ciudadano, sin crear una cuenta. Adjuntamos la constancia de radicación.\n\nRecibe este mensaje porque autorizó la notificación por correo electrónico (art. 56 de la Ley 1437 de 2011). No responda a este correo: para aportar información, cite el número de radicado.\n\n${FIRMA}`,
  };
}
// deno-lint-ignore no-explicit-any
export function correoReparto(r: any) {
  return {
    id: idCorreo(), f: r.fecha, de: MAIL_SYS_TXT, para: 'cpalacios@iiap.org.co', paraNombre: 'Archivo y Correspondencia', radicado: r.id, interno: true, real: null, adjuntos: [],
    asunto: `Nueva PQRSD en línea ${r.id} pendiente de reparto`,
    cuerpo: `Archivo y Correspondencia:\n\nEntró por el portal ciudadano una nueva solicitud.\n\nRadicado: ${r.id}\nTipo: ${CLASES[r.clase].nombre}\nPeticionario: ${r.remitente.nombre}${r.remitente.email ? ` (${r.remitente.email})` : ''}\nAsunto: ${r.asunto}\nVence: ${fmtLargo(r.vence)}\n\nAsígnela a la dependencia competente desde la bandeja.\n\nMensaje automático de la Ventanilla Única del IIAP.`,
  };
}

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
// deno-lint-ignore no-explicit-any
function correoHTML(m: any, sitio: string) {
  const enlace = `${sitio.replace(/\/?$/, '/')}#ciudadano-consulta`;
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;color:#1e2622">
  <div style="background:#0e6a37;color:#fff;padding:14px 20px;font-size:16px;font-weight:bold">IIAP · Ventanilla Única</div>
  <div style="height:5px;background:#97bd56"></div>
  <div style="padding:20px;font-size:14px;line-height:1.6">${esc(m.cuerpo).replace(/\n/g, '<br>')}
  ${m.adjuntos.length ? `<p style="margin-top:18px;padding:10px 12px;background:#e3eee8;border-radius:6px">Documento disponible en el portal: <b>${m.adjuntos.map((a: { n: string }) => esc(a.n)).join(', ')}</b>.</p>` : ''}
  <p style="margin-top:18px"><a href="${esc(enlace)}" style="background:#0e6a37;color:#fff;text-decoration:none;padding:10px 16px;border-radius:6px;display:inline-block">Consultar mi solicitud</a></p></div>
  <div style="padding:12px 20px;font-size:12px;color:#5e6862;border-top:1px solid #dad7cd">Instituto de Investigaciones Ambientales del Pacífico – IIAP · Mensaje automático, no responda a este correo.</div></div>`;
}

/** Envía un correo con Resend. Devuelve el estado que se guarda en el correo. */
// deno-lint-ignore no-explicit-any
export async function enviarResend(m: any) {
  const f = new Date().toISOString();
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return { ok: false, f, err: 'El envío real aún no está configurado: falta la clave de Resend en el servidor.' };
  const from = Deno.env.get('MAIL_FROM') || 'Ventanilla Única IIAP <onboarding@resend.dev>';
  const sitio = Deno.env.get('SITIO_URL') || 'https://frank1808k.github.io/derechos-de-peticion/';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [m.para], subject: m.asunto, html: correoHTML(m, sitio), text: m.cuerpo }),
    });
    if (!res.ok) {
      let msg = ''; try { msg = (await res.json()).message || ''; } catch (_) { /* sin detalle */ }
      return { ok: false, f, err: `Resend no envió el correo (${res.status})${msg ? `: ${msg}` : ''}.` };
    }
    return { ok: true, f, via: 'Resend' };
  } catch (_) {
    return { ok: false, f, err: 'No hubo conexión con Resend.' };
  }
}

export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
export const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
