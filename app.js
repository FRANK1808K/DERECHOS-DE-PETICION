/* Ventanilla Única IIAP — demo navegable para Jurídica (Secretaría General).
   Todo corre en el navegador; los datos se guardan en localStorage.
   Nombres, documentos y radicados son ficticios. */
(() => {
'use strict';

// ======================================================================
// Utilidades
// ======================================================================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, s, p) => `${n} ${Math.abs(n) === 1 ? s : p}`;

const ICON = {
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  home: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  inbox: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 13h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 13v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-6z"/></svg>',
  in: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/></svg>',
  out: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 17v3h16v-3"/></svg>',
  scale: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z"/></svg>',
  chart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  person: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  doc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h6"/></svg>',
  lock: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  bldg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8"/></svg>',
  mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  org: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/></svg>',
  print: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/></svg>',
};

// ======================================================================
// Fechas, festivos de Colombia y días hábiles
// ======================================================================
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const d0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const pad = (n, w = 2) => String(n).padStart(w, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYMD = (s) => { const [y, m, dd] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, dd); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
const nextMonday = (d) => { const x = new Date(d); while (x.getDay() !== 1) x.setDate(x.getDate() + 1); return x; };
const _hol = {};
/** Festivos de Colombia (Ley 51 de 1983, "Ley Emiliani") para el año y. */
function holidays(y) {
  if (_hol[y]) return _hol[y];
  const m = new Map();
  const put = (d, n) => m.set(ymd(d), n);
  [[1, 1, 'Año Nuevo'], [5, 1, 'Día del Trabajo'], [7, 20, 'Día de la Independencia'], [8, 7, 'Batalla de Boyacá'], [12, 8, 'Inmaculada Concepción'], [12, 25, 'Navidad']]
    .forEach(([mm, dd, n]) => put(new Date(y, mm - 1, dd), n));
  [[1, 6, 'Reyes Magos'], [3, 19, 'San José'], [6, 29, 'San Pedro y San Pablo'], [8, 15, 'Asunción de la Virgen'], [10, 12, 'Día de la Raza'], [11, 1, 'Todos los Santos'], [11, 11, 'Independencia de Cartagena']]
    .forEach(([mm, dd, n]) => put(nextMonday(new Date(y, mm - 1, dd)), n));
  const e = easterSunday(y);
  put(addDays(e, -3), 'Jueves Santo');
  put(addDays(e, -2), 'Viernes Santo');
  put(nextMonday(addDays(e, 39)), 'Ascensión del Señor');
  put(nextMonday(addDays(e, 60)), 'Corpus Christi');
  put(nextMonday(addDays(e, 68)), 'Sagrado Corazón');
  _hol[y] = m;
  return m;
}
const holidayName = (d) => holidays(d.getFullYear()).get(ymd(d));
const isBiz = (d) => { const w = d.getDay(); return w !== 0 && w !== 6 && !holidayName(d); };
/** Fecha del n-ésimo día hábil siguiente a `date` (el término empieza a contar al día siguiente). */
function addBiz(date, n) { let d = d0(date), c = 0; while (c < n) { d = addDays(d, 1); if (isBiz(d)) c++; } return d; }
function subBiz(date, n) { let d = d0(date), c = 0; while (c < n) { d = addDays(d, -1); if (isBiz(d)) c++; } return d; }
/** Días hábiles de a a b (positivo si b es posterior). */
function bizBetween(a, b) {
  a = d0(a); b = d0(b);
  if (+a === +b) return 0;
  const sign = b > a ? 1 : -1;
  const [x, y] = b > a ? [a, b] : [b, a];
  let c = 0, d = new Date(x);
  while (d < y) { d = addDays(d, 1); if (isBiz(d)) c++; }
  return sign * c;
}
function skippedHolidays(a, b) {
  const out = []; let d = d0(a);
  while (d < d0(b)) { d = addDays(d, 1); const h = holidayName(d); if (h && d.getDay() !== 0 && d.getDay() !== 6) out.push([new Date(d), h]); }
  return out;
}

const fmtDate = (d) => { d = typeof d === 'string' ? parseYMD(d) : d; return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
const fmtLong = (d) => { d = typeof d === 'string' ? parseYMD(d) : d; return `${DIAS[d.getDay()]} ${fmtDate(d)}`; };
const fmtShort = (d) => { d = typeof d === 'string' ? parseYMD(d) : d; return `${pad(d.getDate())}-${MES3[d.getMonth()]}-${d.getFullYear()}`; };
const fmtDT = (iso) => { const d = new Date(iso); return `${fmtShort(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const TODAY = d0(new Date());
const nowISO = () => new Date().toISOString();
const atTime = (d, h, m) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };

// ======================================================================
// Catálogos (estructura y responsables de ejemplo: ajustar a la real)
// ======================================================================
const CLASES = {
  peticion_general: { nombre: 'Derecho de petición de interés general o particular', corto: 'Petición general', dias: 15, norma: 'Ley 1755 de 2015, art. 14', nota: 'Término general para toda petición que no tenga uno especial.', grupo: 'PQRSD' },
  peticion_documentos: { nombre: 'Petición de documentos o información', corto: 'Documentos e información', dias: 10, norma: 'Ley 1755 de 2015, art. 14, num. 1', nota: 'Si no se responde a tiempo, la solicitud se entiende aceptada y las copias deben entregarse dentro de los 3 días siguientes.', grupo: 'PQRSD' },
  consulta: { nombre: 'Consulta', corto: 'Consulta', dias: 30, norma: 'Ley 1755 de 2015, art. 14, num. 2', nota: 'Consultas a la entidad sobre las materias a su cargo.', grupo: 'PQRSD' },
  queja: { nombre: 'Queja', corto: 'Queja', dias: 15, norma: 'Ley 1755 de 2015, art. 14', nota: 'Inconformidad con la conducta de un servidor o contratista del Instituto.', grupo: 'PQRSD' },
  reclamo: { nombre: 'Reclamo', corto: 'Reclamo', dias: 15, norma: 'Ley 1755 de 2015, art. 14', nota: 'Inconformidad por la prestación de un servicio o la atención recibida.', grupo: 'PQRSD' },
  sugerencia: { nombre: 'Sugerencia', corto: 'Sugerencia', dias: 15, norma: 'Ley 1755 de 2015, art. 14', nota: 'Propuesta para mejorar un servicio o un proceso.', grupo: 'PQRSD' },
  denuncia: { nombre: 'Denuncia', corto: 'Denuncia', dias: 15, norma: 'Ley 1755 de 2015, art. 14', nota: 'Puesta en conocimiento de una conducta posiblemente irregular. Admite anonimato.', grupo: 'PQRSD' },
  entre_autoridades: { nombre: 'Petición entre autoridades', corto: 'Entre autoridades', dias: 10, norma: 'Ley 1755 de 2015, art. 30', nota: 'Solicitudes de información o documentos de otra autoridad pública.', grupo: 'Especiales' },
  congresista: { nombre: 'Solicitud de congresista', corto: 'Congresista', dias: 5, norma: 'Ley 5 de 1992, art. 258', nota: 'Informes solicitados por senadores y representantes.', grupo: 'Especiales' },
  ente_control: { nombre: 'Requerimiento de ente de control', corto: 'Ente de control', dias: null, defecto: 5, norma: 'Término fijado en el requerimiento', nota: 'Contraloría, Procuraduría, Defensoría y otros. Se registra el término que fija el oficio.', grupo: 'Especiales', editable: true },
  judicial: { nombre: 'Requerimiento judicial o acción de tutela', corto: 'Judicial / tutela', dias: null, defecto: 2, norma: 'Término fijado por el despacho (tutela: Decreto 2591 de 1991)', nota: 'Se registra el término que fija el auto o el oficio del despacho.', grupo: 'Especiales', editable: true },
  correspondencia: { nombre: 'Comunicación informativa', corto: 'Informativa', dias: 0, norma: 'No genera término legal de respuesta', nota: 'Invitaciones, circulares y comunicaciones que no piden respuesta.', grupo: 'Otras' },
};
const termOf = (clase) => CLASES[clase].dias ?? CLASES[clase].defecto ?? 0;

/* Estructura tomada del Plan de Control de Requisitos Legales (MGC) del IIAP:
   macroprocesos, procesos, subprocesos y áreas responsables. Los códigos de
   dependencia son una propuesta para la numeración de radicados: validar con
   Archivo y Correspondencia. */
const PROCESOS = [
  { k: 'est', macro: 'Procesos estratégicos', desc: 'Orientan y controlan la gestión del Instituto', procs: [
    { n: 1, nombre: 'Gestión Estratégica', deps: ['100', '110', '130', '140', '120', '150'] },
  ] },
  { k: 'mis', macro: 'Procesos misionales', desc: 'Cumplen el objeto del IIAP en el Chocó Biogeográfico', procs: [
    { n: 3, nombre: 'Gestión de Relaciones', deps: ['210'] },
    { n: 4, nombre: 'Gestión del Desarrollo', deps: ['200'] },
    { n: 5, nombre: 'Gestión del Conocimiento e Información', deps: ['220'] },
  ] },
  { k: 'apo', macro: 'Procesos de apoyo', desc: 'Dan soporte administrativo, humano y tecnológico', procs: [
    { n: 6, nombre: 'Gestión del Talento Humano', deps: ['320', '325'] },
    { n: 7, nombre: 'Gestión Tecnológica e Informática', deps: ['380'] },
    { n: 8, nombre: 'Gestión Administrativa y Financiera', deps: ['300', '310', '330', '340', '350', '360', '370'] },
  ] },
];
const DEPS = [
  ['100', 'Dirección General', 'Direccionamiento'],
  ['110', 'Secretaría General', 'Gestión jurídica'],
  ['120', 'Control Interno', 'Control interno'],
  ['130', 'Planeación', 'Planeación'],
  ['140', 'Comunicaciones', 'Comunicaciones'],
  ['150', 'Calidad', 'Sistema de Gestión de Calidad'],
  ['200', 'Subdirección de Investigaciones', 'Investigación y proyectos'],
  ['210', 'Enlaces Étnicos', 'Relación con comunidades negras e indígenas'],
  ['220', 'Gestión del Conocimiento', 'Información, publicaciones y datos'],
  ['300', 'Subdirección Administrativa y Financiera', 'Dirección del proceso'],
  ['310', 'Archivo y Correspondencia', 'Ventanilla Única'],
  ['320', 'Talento Humano', 'Gestión humana'],
  ['325', 'Seguridad y Salud en el Trabajo', 'SST · COPASST'],
  ['330', 'Contratos y Convenios', 'Contratación'],
  ['340', 'Presupuesto', 'Presupuesto'],
  ['350', 'Contabilidad', 'Contabilidad'],
  ['360', 'Tesorería', 'Tesorero – pagador'],
  ['370', 'Almacén', 'Bienes e inventarios'],
  ['380', 'Sistemas', 'Tecnología e informática'],
];
const depName = (c) => (DEPS.find((d) => d[0] === c) || [, '—'])[1];
const depSub = (c) => (DEPS.find((d) => d[0] === c) || [, , ''])[2];
const procOf = (c) => { for (const m of PROCESOS) for (const p of m.procs) if (p.deps.includes(c)) return { macro: m, proc: p }; return null; };

const USERS = {
  avalencia: { nombre: 'Andrea Valencia Córdoba', cargo: 'Profesional jurídica', dep: '110' },
  hrenteria: { nombre: 'Hernán Rentería Mosquera', cargo: 'Secretario(a) General', dep: '110' },
  cpalacios: { nombre: 'Carlos Palacios Mena', cargo: 'Auxiliar de Archivo y Correspondencia', dep: '310' },
  direccion: { nombre: 'Dirección General', cargo: 'Director(a) General', dep: '100' },
  lhurtado: { nombre: 'Luis Hurtado Asprilla', cargo: 'Investigador', dep: '200' },
  pasprilla: { nombre: 'Paola Asprilla Murillo', cargo: 'Investigadora', dep: '200' },
  jmoreno: { nombre: 'Jorge Moreno Cuesta', cargo: 'Profesional de Planeación', dep: '130' },
  dcuesta: { nombre: 'Diana Cuesta Valoyes', cargo: 'Profesional financiera', dep: '300' },
  rlozano: { nombre: 'Ricardo Lozano Ibargüen', cargo: 'Profesional de Control Interno', dep: '120' },
  mrivas: { nombre: 'Mónica Rivas Chaverra', cargo: 'Profesional de Comunicaciones', dep: '140' },
  ktorres: { nombre: 'Karen Torres Lloreda', cargo: 'Profesional de Talento Humano', dep: '320' },
  hmena: { nombre: 'Héctor Mena Palacios', cargo: 'Profesional de Contratos y Convenios', dep: '330' },
};
// Cada dependencia sin persona de ejemplo recibe un responsable genérico.
DEPS.forEach(([c, n]) => { if (!Object.values(USERS).some((u) => u.dep === c)) USERS[`jefe${c}`] = { nombre: `Responsable de ${n}`, cargo: 'Líder de la dependencia', dep: c }; });
const ROLES = [
  ['avalencia', 'Secretaría General · Jurídica'],
  ['cpalacios', 'Archivo y Correspondencia'],
  ['direccion', 'Dirección General (firma)'],
];
const actor = (uid) => { const u = USERS[uid]; return u ? `${u.nombre} · ${depName(u.dep)}` : uid; };
const initials = (n) => n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const FIRMANTES = [
  ['Dirección General', 'Director(a) General'],
  ['Secretaría General', 'Secretario(a) General'],
  ['Subdirección de Investigaciones', 'Subdirector(a) de Investigaciones'],
  ['Subdirección Administrativa y Financiera', 'Subdirector(a) Administrativo(a) y Financiero(a)'],
];

const TRD = [
  ['Derechos de petición (PQRSD)', ['Peticiones', 'Consultas', 'Quejas', 'Reclamos', 'Sugerencias', 'Denuncias']],
  ['Acciones constitucionales', ['Acciones de tutela', 'Acciones populares']],
  ['Informes', ['Informes a entes de control', 'Informes al Congreso de la República']],
  ['Comunicaciones oficiales', ['Comunicaciones recibidas', 'Comunicaciones enviadas', 'Comunicaciones entre autoridades']],
  ['Conceptos jurídicos', ['Conceptos']],
  ['Contratos', ['Prestación de servicios', 'Convenios']],
];
const TRD_DEFAULT = {
  peticion_general: [0, 0], peticion_documentos: [0, 0], consulta: [0, 1], queja: [0, 2], reclamo: [0, 3], sugerencia: [0, 4], denuncia: [0, 5],
  entre_autoridades: [3, 2], congresista: [2, 1], ente_control: [2, 0], judicial: [1, 0], correspondencia: [3, 0],
};
const trdOf = (clase) => { const [s, ss] = TRD_DEFAULT[clase]; return { serie: TRD[s][0], subserie: TRD[s][1][ss] }; };

const CANALES = ['Ventanilla física – Sede principal Quibdó', 'Correo electrónico institucional', 'Formulario web PQRSD', 'Correo certificado', 'Ventanilla – Sede Bogotá', 'Petición verbal (Decreto 1166 de 2016)'];
const TIPOS_PERSONA = { natural: 'Persona natural', juridica: 'Persona jurídica', publica: 'Entidad pública', anonimo: 'Anónimo' };

const ESTADOS = [
  ['radicado', 'Radicado'], ['asignado', 'Asignado'], ['tramite', 'En trámite'], ['revision', 'Revisión jurídica'],
  ['firma', 'Para firma'], ['respondido', 'Respondido'], ['archivado', 'Archivado'],
];
const estIdx = (k) => ESTADOS.findIndex((e) => e[0] === k);
const estName = (k) => (ESTADOS.find((e) => e[0] === k) || [, k])[1];
const isOpen = (r) => r.tipo === 'E' && estIdx(r.estado) < estIdx('respondido');

// ======================================================================
// Base de datos (localStorage)
// ======================================================================
const KEY = 'iiap-ventanilla-demo-v1';
let db;

function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* almacenamiento no disponible */ } pushShared(); }
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const x = JSON.parse(raw); if (x && x.v === 1 && x.seedDay === ymd(TODAY)) return x; if (x && x.v === 1 && x.keep) return x; } } catch (e) { /* ignorar */ }
  return seed();
}
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
function nextId(tipo, date) {
  const y = (date ? new Date(date) : TODAY).getFullYear();
  db.seq[tipo] = (db.seq[tipo] || 0) + 1;
  return `${y}-${tipo}-${pad(db.seq[tipo], 6)}`;
}
const byId = (id) => db.radicados.find((r) => r.id === id);
const hist = (r, f, uid, t, n) => r.historial.push({ f, a: uid ? actor(uid) : 'Sistema', t, n: n || '' });

function computeVence(r) {
  if (r.tipo !== 'E') return null;
  if (r.prorroga) return r.prorroga.nuevaFecha;
  const n = r.terminoDias;
  if (!n) return null;
  const base = r.reactivado ? parseYMD(r.reactivado) : new Date(r.fecha);
  return ymd(addBiz(base, n));
}
const startOf = (r) => (r.reactivado ? parseYMD(r.reactivado) : new Date(r.fecha));
function respDate(r) { const s = r.respuestaId && byId(r.respuestaId); return s ? d0(new Date(s.fecha)) : null; }

/** Semáforo de términos. */
function sem(r) {
  if (r.tipo === 'S') return { cls: 'chip-gris', txt: 'Salida', k: 'salida' };
  if (!isOpen(r)) {
    if (r.cierre === 'traslado') return { cls: 'chip-verde', txt: 'Trasladado por competencia', k: 'ok' };
    const rd = respDate(r);
    if (!r.vence || !rd) return { cls: 'chip-verde', txt: 'Atendido', k: 'ok' };
    return rd <= parseYMD(r.vence) ? { cls: 'chip-verde', txt: 'Respondido a tiempo', k: 'ok' } : { cls: 'chip-naranja', txt: 'Respondido fuera de término', k: 'tarde' };
  }
  if (r.suspension && !r.suspension.hasta) return { cls: 'chip-azul', txt: 'Término suspendido (art. 17)', k: 'susp' };
  if (!r.vence) return { cls: 'chip-gris', txt: 'Sin término legal', k: 'sin' };
  const d = bizBetween(TODAY, parseYMD(r.vence));
  if (d < 0) return { cls: 'chip-rojo', txt: `Vencido hace ${plural(-d, 'día hábil', 'días hábiles')}`, k: 'vencido', d };
  if (d === 0) return { cls: 'chip-naranja', txt: 'Vence hoy', k: 'porvencer', d };
  if (d <= 5) return { cls: 'chip-oro', txt: `Vence en ${plural(d, 'día hábil', 'días hábiles')}`, k: 'porvencer', d };
  return { cls: 'chip-verde', txt: `${plural(d, 'día hábil', 'días hábiles')}`, k: 'atiempo', d };
}

// ---------------------- Plantillas de oficios -------------------------
const SALUDO = (rem) => rem.tipoPersona === 'natural' ? 'Respetado(a) señor(a):' : rem.tipoPersona === 'anonimo' ? 'Respetado(a) ciudadano(a):' : 'Respetados señores:';
const TEMPLATES = {
  respuesta: { nombre: 'Respuesta a derecho de petición' },
  documentos: { nombre: 'Entrega de documentos e información' },
  traslado: { nombre: 'Traslado por competencia (art. 21)' },
  requerimiento: { nombre: 'Requerimiento para completar la petición (art. 17)' },
  prorroga: { nombre: 'Aviso de prórroga (parágrafo del art. 14)' },
  ente: { nombre: 'Respuesta a ente de control o despacho judicial' },
  general: { nombre: 'Comunicación general' },
};
function tplFor(key, r, extra = {}) {
  const rem = r ? r.remitente : { tipoPersona: 'juridica' };
  const ref = r ? `su comunicación radicada en el Instituto con el No. ${r.id} del ${fmtDate(new Date(r.fecha))}` : '';
  const sal = SALUDO(rem);
  switch (key) {
    case 'respuesta': return {
      asunto: `Respuesta a derecho de petición – Radicado ${r.id}`,
      cuerpo: `${sal}\n\nEl Instituto de Investigaciones Ambientales del Pacífico – IIAP, en atención a ${ref}, presentada en ejercicio del derecho fundamental de petición consagrado en el artículo 23 de la Constitución Política y regulado por la Ley 1755 de 2015, se permite dar respuesta en los siguientes términos:\n\n${extra.fondo || '[Desarrolle aquí la respuesta de fondo: clara, precisa, congruente con lo pedido y que resuelva cada punto de la solicitud.]'}\n\nCualquier inquietud adicional puede dirigirla al correo iiap@iiap.org.co, citando el número de radicado de esta comunicación.`,
    };
    case 'documentos': return {
      asunto: `Entrega de documentos e información – Radicado ${r.id}`,
      cuerpo: `${sal}\n\nEn atención a ${ref}, mediante la cual solicita copia de documentos e información en poder del Instituto, y dentro del término previsto en el numeral 1 del artículo 14 de la Ley 1437 de 2011, sustituido por la Ley 1755 de 2015, le informamos:\n\n${extra.fondo || '[Relacione los documentos que se entregan, su número de folios y el formato de entrega.]'}\n\nLa información entregada es de carácter público, de conformidad con la Ley 1712 de 2014.`,
    };
    case 'traslado': return {
      asunto: `Traslado por competencia – Radicado ${r.id}`,
      cuerpo: `${sal}\n\nEn atención a ${ref}, le informamos que, una vez analizado su contenido, el asunto planteado no corresponde a las funciones del Instituto de Investigaciones Ambientales del Pacífico – IIAP.\n\nPor esta razón, y de conformidad con el artículo 21 de la Ley 1437 de 2011, sustituido por el artículo 1 de la Ley 1755 de 2015, dentro de los cinco (5) días hábiles siguientes a su recepción remitimos su petición a ${extra.entidad || '[nombre de la autoridad competente]'}, entidad competente para resolverla, a la cual podrá dirigirse para hacer seguimiento.\n\nSe envía copia de esta comunicación a la autoridad mencionada.`,
    };
    case 'requerimiento': return {
      asunto: `Solicitud para completar su petición – Radicado ${r.id}`,
      cuerpo: `${sal}\n\nEn atención a ${ref}, y de conformidad con el artículo 17 de la Ley 1437 de 2011, sustituido por la Ley 1755 de 2015, le informamos que para dar respuesta de fondo es necesario que aporte la siguiente información o documentación:\n\n${extra.falta || '[Indique de manera concreta la información o los documentos que hacen falta.]'}\n\nCuenta con un plazo máximo de un (1) mes para completar su solicitud. El término para resolver se reactivará a partir del día siguiente a la recepción de lo requerido. Si no lo allega en ese plazo, se entenderá que ha desistido de su petición, sin perjuicio de que pueda presentarla nuevamente.`,
    };
    case 'prorroga': return {
      asunto: `Aviso de ampliación del término de respuesta – Radicado ${r.id}`,
      cuerpo: `${sal}\n\nEn atención a ${ref}, y de conformidad con el parágrafo del artículo 14 de la Ley 1437 de 2011, sustituido por la Ley 1755 de 2015, le informamos que no es posible resolver su solicitud dentro del término inicialmente previsto, por las siguientes razones:\n\n${extra.motivo || '[Explique las razones de la demora.]'}\n\nSu respuesta será emitida a más tardar el ${extra.nueva ? fmtLong(extra.nueva) : '[fecha]'}, plazo que no excede el doble del término inicialmente previsto.`,
    };
    case 'ente': return {
      asunto: `Respuesta a requerimiento – Radicado ${r.id}`,
      cuerpo: `${sal}\n\nEl Instituto de Investigaciones Ambientales del Pacífico – IIAP, NIT 818.000.156-8, en atención a ${ref}, y dentro del término concedido, se permite remitir la siguiente información:\n\n${extra.fondo || '[Desarrolle aquí la respuesta punto por punto, con los soportes que se anexan.]'}\n\nQuedamos atentos a cualquier requerimiento adicional.`,
    };
    default: return {
      asunto: extra.asunto || '[Asunto de la comunicación]',
      cuerpo: `${sal}\n\n${extra.fondo || '[Escriba aquí el contenido de la comunicación.]'}`,
    };
  }
}
function defaultTemplate(r) {
  if (!r) return 'general';
  if (r.clase === 'peticion_documentos') return 'documentos';
  if (r.clase === 'ente_control' || r.clase === 'judicial' || r.clase === 'congresista' || r.clase === 'entre_autoridades') return 'ente';
  return 'respuesta';
}
function destFrom(r) {
  const m = r.remitente;
  return { nombre: m.nombre, cargo: m.cargo || '', direccion: m.dir || '', ciudad: m.municipio || '', email: m.email || '' };
}

/** Crea un radicado de salida. */
function createSalida({ fecha, entrada, plantilla, asunto, cuerpo, dest, firmante, cargoFirmante, proyecto, reviso, anexos, uid, canal }) {
  const s = {
    id: entrada && entrada.web ? sharedId('S', fecha) : nextId('S', fecha), tipo: 'S', fecha: fecha || nowISO(), codigo: newCode(), plantilla,
    asunto, cuerpo, dest, firmante, cargoFirmante, proyecto, reviso: reviso || '', anexos: anexos || '',
    entradaId: entrada ? entrada.id : null, dependencia: uid ? USERS[uid].dep : '110', canalEnvio: canal || 'Correo electrónico', historial: [],
  };
  hist(s, s.fecha, uid, 'Radicado de salida generado', `Firmado por ${firmante}`);
  db.radicados.push(s);
  if (entrada && dest && dest.email && /correo electr/i.test(s.canalEnvio)) mailSalida(s, entrada);
  return s;
}

// ======================================================================
// Datos de ejemplo
// ======================================================================
function seed() {
  db = { v: 1, seedDay: ymd(TODAY), user: 'avalencia', seq: { E: 1873, S: 911 }, radicados: [], ref: {} };
  const P = (tipoPersona, nombre, o = {}) => ({ tipoPersona, nombre, docTipo: o.docTipo || (tipoPersona === 'natural' ? 'CC' : tipoPersona === 'anonimo' ? '' : 'NIT'), doc: o.doc || '', email: o.email || '', tel: o.tel || '', dir: o.dir || '', municipio: o.municipio || 'Quibdó, Chocó', cargo: o.cargo || '' });
  const S = [
    { key: 'tutela', c: 'judicial', ago: 1, st: 'tramite', dep: '110', resp: 'avalencia', dias: 2, prio: 'Alta', canal: 1,
      rem: P('publica', 'Juzgado Primero Civil del Circuito de Quibdó', { email: 'j01cctoqdo@cendoj.ramajudicial.gov.co', cargo: 'Secretaría del despacho', dir: 'Palacio de Justicia' }),
      asunto: 'Acción de tutela 27001-31-03-001-2026-00318-00 – Traslado para rendir informe',
      desc: 'El despacho admite acción de tutela interpuesta por un ciudadano contra el IIAP por presunta vulneración del derecho fundamental de petición, y concede dos (2) días para rendir informe y aportar pruebas.', folios: 14, anexos: ['Auto admisorio', 'Escrito de tutela'] },
    { key: 'vencida', c: 'queja', ago: 16, st: 'tramite', dep: '110', resp: 'avalencia', canal: 2,
      rem: P('natural', 'Yesid Andrés Mosquera Rivas', { doc: '1.077.432.118', email: 'yesid.mosquera@correo-ejemplo.co', tel: '312 000 0000', dir: 'Barrio Medrano, Cra 3 # 12-40' }),
      asunto: 'Queja por presunta demora en el pago de honorarios de un contrato de prestación de servicios',
      desc: 'El peticionario manifiesta que no ha recibido el pago de los honorarios de los meses de agosto y septiembre, pese a haber radicado los informes de actividades aprobados por la supervisión.', folios: 3, anexos: ['Informes de actividades'] },
    { key: 'revision', c: 'peticion_documentos', ago: 8, st: 'revision', dep: '200', resp: 'lhurtado', canal: 2,
      rem: P('natural', 'Valentina Córdoba Perea', { doc: '1.152.884.301', email: 'valentina.cordoba@correo-ejemplo.co', dir: 'Universidad Tecnológica del Chocó, programa de Biología', municipio: 'Quibdó, Chocó' }),
      asunto: 'Solicitud de copia del informe de caracterización de la fauna íctica en la cuenca media del río Atrato',
      desc: 'Estudiante de último semestre solicita copia digital del informe técnico para su trabajo de grado, y los metadatos de las estaciones de muestreo.', folios: 1, anexos: [],
      fondo: 'Le informamos que el informe técnico «Caracterización de la fauna íctica en la cuenca media del río Atrato» es de carácter público. Con esta comunicación le enviamos copia digital del documento (84 folios) en formato PDF, junto con la tabla de metadatos de las 12 estaciones de muestreo.\n\nLa entrega en formato digital no genera ningún costo para usted.' },
    { key: 'consulta', c: 'consulta', ago: 12, st: 'tramite', dep: '110', resp: 'avalencia', canal: 0,
      rem: P('juridica', 'Consejo Comunitario Río Claro (ejemplo)', { doc: '900.000.000-1', email: 'consejo.rioclaro@correo-ejemplo.co', cargo: 'Representante legal', dir: 'Corregimiento Río Claro' }),
      asunto: 'Consulta sobre requisitos para adelantar investigación científica en territorio colectivo',
      desc: 'El Consejo Comunitario consulta qué requisitos, permisos y acuerdos deben cumplirse para que el Instituto y otras entidades adelanten investigación científica en su territorio colectivo, y cómo se protege el conocimiento tradicional asociado.', folios: 4, anexos: ['Acta de asamblea'] },
    { key: 'firma', c: 'entre_autoridades', ago: 9, st: 'firma', dep: '200', resp: 'pasprilla', canal: 1,
      rem: P('publica', 'Secretaría de Desarrollo Económico y Ambiental – Gobernación (ejemplo)', { email: 'ambiente@gobernacion-ejemplo.gov.co', cargo: 'Secretario(a) de Despacho', dir: 'Centro Administrativo Departamental' }),
      asunto: 'Solicitud de resultados del monitoreo de calidad del agua en el río San Juan, vigencia 2026',
      desc: 'La Secretaría solicita los resultados del monitoreo de calidad del agua en el río San Juan para el informe departamental de gestión ambiental.', folios: 2, anexos: [],
      fondo: 'Remitimos el consolidado de resultados del monitoreo de calidad del agua en el río San Juan durante la vigencia 2026, correspondiente a las estaciones de muestreo a cargo del Instituto, con los parámetros fisicoquímicos y microbiológicos medidos en cada campaña.\n\nLos datos se entregan en formato de hoja de cálculo y con su respectiva ficha metodológica.' },
    { key: 'congresista', c: 'congresista', ago: 2, st: 'asignado', dep: '130', resp: 'jmoreno', canal: 1, prio: 'Alta',
      rem: P('publica', 'Unidad de Trabajo Legislativo – Cámara de Representantes (ejemplo)', { email: 'utl@camara-ejemplo.gov.co', cargo: 'Representante a la Cámara', dir: 'Edificio Nuevo del Congreso', municipio: 'Bogotá D. C.' }),
      asunto: 'Solicitud de informe sobre ejecución presupuestal y proyectos de investigación 2026',
      desc: 'Se solicita informe detallado de la ejecución presupuestal de la vigencia 2026 y del estado de los proyectos de investigación financiados.', folios: 2, anexos: [] },
    { key: 'ente', c: 'ente_control', ago: 3, dias: 10, st: 'tramite', dep: '300', resp: 'dcuesta', canal: 1, prio: 'Alta',
      rem: P('publica', 'Contraloría General de la República – Gerencia Departamental Chocó', { email: 'gerencia.choco@contraloria-ejemplo.gov.co', cargo: 'Auditor(a) líder' }),
      asunto: 'Requerimiento de información – Auditoría financiera vigencia 2025',
      desc: 'Solicitan relación de contratos suscritos en 2025, conciliaciones bancarias y notas a los estados financieros, con plazo de diez (10) días hábiles.', folios: 5, anexos: ['Oficio de requerimiento'] },
    { key: 'denuncia', c: 'denuncia', ago: 4, st: 'asignado', dep: '120', resp: 'rlozano', canal: 2,
      rem: P('anonimo', 'Anónimo'),
      asunto: 'Denuncia por presunta extracción de material biológico sin permiso en una estación de campo',
      desc: 'Se denuncia que personas ajenas al Instituto habrían retirado muestras biológicas de una estación de campo sin autorización.', folios: 1, anexos: [] },
    { key: 'sugerencia', c: 'sugerencia', ago: 6, st: 'tramite', dep: '140', resp: 'mrivas', canal: 2,
      rem: P('natural', 'Julián Ospina Murillo', { doc: '1.020.334.567', email: 'julian.ospina@correo-ejemplo.co', municipio: 'Medellín, Antioquia' }),
      asunto: 'Sugerencia: publicar en datos abiertos las bases de monitoreo de biodiversidad',
      desc: 'Propone publicar en el portal de datos abiertos las bases de datos de monitoreo de biodiversidad del Instituto.', folios: 1, anexos: [] },
    { key: 'info', c: 'correspondencia', ago: 1, st: 'radicado', canal: 1,
      rem: P('juridica', 'Universidad del Pacífico (ejemplo)', { email: 'investigaciones@universidad-ejemplo.edu.co', cargo: 'Vicerrectoría de Investigaciones', municipio: 'Buenaventura, Valle del Cauca' }),
      asunto: 'Invitación a la mesa técnica regional de biodiversidad del Pacífico',
      desc: 'Invitación a participar en la mesa técnica regional que se realizará en el primer trimestre de 2027.', folios: 2, anexos: [] },
    { key: 'nuevo1', c: 'peticion_general', ago: 0, st: 'radicado', canal: 0,
      rem: P('natural', 'Luz Dary Palacios Córdoba', { doc: '35.889.204', email: 'luzdary.palacios@correo-ejemplo.co', tel: '320 000 0000', dir: 'Barrio Kennedy, Calle 30 # 4-15' }),
      asunto: 'Solicitud de certificado de participación como coinvestigadora en proyecto de investigación',
      desc: 'Solicita certificación de su participación como coinvestigadora comunitaria en el proyecto de restauración de manglares 2024-2025.', folios: 1, anexos: [] },
    { key: 'nuevo2', c: 'reclamo', ago: 0, st: 'radicado', canal: 2,
      rem: P('natural', 'Edwin Moreno Lozano', { doc: '11.810.552', email: 'edwin.moreno@correo-ejemplo.co' }),
      asunto: 'Reclamo por certificación contractual expedida con fechas incorrectas',
      desc: 'La certificación expedida registra una fecha de terminación del contrato distinta a la del acta de liquidación.', folios: 2, anexos: ['Certificación', 'Acta de liquidación'] },
    { key: 'prorroga', c: 'consulta', ago: 28, st: 'tramite', dep: '110', resp: 'avalencia', canal: 3, prorroga: { at: 26, dias: 15, motivo: 'La consulta exige un análisis técnico conjunto con la Subdirección de Investigaciones sobre el alcance del concepto emitido, que requiere revisar información de campo.' },
      rem: P('juridica', 'Constructora del Pacífico S.A.S. (ejemplo)', { doc: '901.000.000-2', email: 'juridica@constructora-ejemplo.co', cargo: 'Apoderado(a)', municipio: 'Cali, Valle del Cauca' }),
      asunto: 'Consulta sobre el alcance de un concepto técnico emitido para un proyecto de infraestructura vial',
      desc: 'Consulta si el concepto técnico emitido por el Instituto sobre la zona de influencia del proyecto tiene carácter vinculante para el trámite de licenciamiento.', folios: 6, anexos: ['Concepto técnico', 'Plano de localización'] },
    { key: 'suspendida', c: 'peticion_general', ago: 7, st: 'tramite', dep: '320', resp: 'ktorres', canal: 2, susp: { at: 5, falta: 'Indicar el número del contrato y el periodo que debe constar en la certificación.' },
      rem: P('natural', 'Mayerli Asprilla Mena', { doc: '1.077.998.431', email: 'mayerli.asprilla@correo-ejemplo.co' }),
      asunto: 'Solicitud de certificación laboral con funciones',
      desc: 'Solicita certificación laboral con funciones para presentarla en un concurso de méritos.', folios: 1, anexos: [] },
    { key: 'contrato', c: 'peticion_general', ago: 11, st: 'tramite', dep: '330', resp: 'hmena', canal: 1,
      rem: P('natural', 'Fredy Lemos Rentería', { doc: '4.833.210', email: 'fredy.lemos@correo-ejemplo.co' }),
      asunto: 'Solicitud de copia de contrato y actas de supervisión',
      desc: 'Solicita copia de su contrato de prestación de servicios y de las actas de supervisión para un trámite pensional.', folios: 1, anexos: [] },
    // cerrados
    { c: 'peticion_documentos', ago: 42, st: 'archivado', dep: '200', resp: 'lhurtado', respIn: 7, canal: 2, rem: P('natural', 'Natalia Rojas Hinestroza', { email: 'natalia.rojas@correo-ejemplo.co' }), asunto: 'Solicitud de base de datos de inventario forestal', desc: 'Solicita la base de datos del inventario forestal del Medio Atrato.', folios: 1, anexos: [] },
    { c: 'peticion_general', ago: 36, st: 'archivado', dep: '330', resp: 'hmena', respIn: 12, canal: 0, rem: P('natural', 'Jhon Fredy Cuesta Mosquera', { email: 'jf.cuesta@correo-ejemplo.co' }), asunto: 'Solicitud de información sobre procesos de contratación abiertos', desc: 'Consulta por procesos de contratación vigentes para profesionales en biología.', folios: 1, anexos: [] },
    { c: 'queja', ago: 31, st: 'respondido', dep: '110', resp: 'avalencia', respIn: 18, canal: 2, rem: P('natural', 'Ana Milena Chaverra', { email: 'ana.chaverra@correo-ejemplo.co' }), asunto: 'Queja por trato inadecuado en la atención telefónica', desc: 'Manifiesta inconformidad por la atención recibida en la línea de la sede principal.', folios: 1, anexos: [] },
    { c: 'consulta', ago: 44, st: 'archivado', dep: '110', resp: 'avalencia', respIn: 25, canal: 1, rem: P('publica', 'Alcaldía Municipal (ejemplo)', { email: 'planeacion@alcaldia-ejemplo.gov.co', cargo: 'Secretaría de Planeación' }), asunto: 'Consulta sobre uso de información del Instituto en el plan de ordenamiento territorial', desc: 'Consulta las condiciones para citar y usar la cartografía del Instituto en el POT.', folios: 3, anexos: [] },
    { c: 'reclamo', ago: 25, st: 'respondido', dep: '320', resp: 'ktorres', respIn: 9, canal: 2, rem: P('natural', 'Wilmar Ibargüen Palacios', { email: 'wilmar.ibarguen@correo-ejemplo.co' }), asunto: 'Reclamo por error en certificado de ingresos y retenciones', desc: 'El certificado de ingresos y retenciones presenta un valor distinto al pagado.', folios: 2, anexos: [] },
    { c: 'entre_autoridades', ago: 22, st: 'archivado', dep: '200', resp: 'pasprilla', respIn: 8, canal: 1, rem: P('publica', 'Parques Nacionales Naturales – Dirección Territorial Pacífico (ejemplo)', { email: 'dtpa@parques-ejemplo.gov.co' }), asunto: 'Solicitud de registros de especies amenazadas', desc: 'Solicitan registros de especies amenazadas en el área de influencia de un parque nacional.', folios: 1, anexos: [] },
    { c: 'peticion_general', ago: 20, st: 'respondido', dep: '300', resp: 'dcuesta', respIn: 14, canal: 0, rem: P('juridica', 'Cooperativa de Pescadores (ejemplo)', { email: 'coopesca@correo-ejemplo.co' }), asunto: 'Solicitud de información sobre convenios de apoyo a comunidades pesqueras', desc: 'Pregunta por convenios vigentes con comunidades pesqueras.', folios: 1, anexos: [] },
    { c: 'sugerencia', ago: 18, st: 'respondido', dep: '140', resp: 'mrivas', respIn: 10, canal: 2, rem: P('natural', 'Camila Restrepo Valencia', { email: 'camila.restrepo@correo-ejemplo.co' }), asunto: 'Sugerencia de publicar boletines en lenguas nativas', desc: 'Sugiere traducir boletines de divulgación a lenguas embera y wounaan.', folios: 1, anexos: [] },
    { c: 'peticion_documentos', ago: 15, st: 'respondido', dep: '330', resp: 'hmena', respIn: 12, canal: 2, rem: P('natural', 'Óscar Rentería Lozano', { email: 'oscar.renteria@correo-ejemplo.co' }), asunto: 'Solicitud de copia de estudios previos de un proceso contractual', desc: 'Solicita copia de los estudios previos del proceso de contratación de servicios de transporte fluvial.', folios: 1, anexos: [] },
    { c: 'congresista', ago: 13, st: 'respondido', dep: '130', resp: 'jmoreno', respIn: 4, canal: 1, rem: P('publica', 'Senado de la República – Comisión Quinta (ejemplo)', { email: 'comision.quinta@senado-ejemplo.gov.co' }), asunto: 'Cuestionario sobre investigación en ecosistemas de manglar', desc: 'Cuestionario para debate de control político sobre ecosistemas de manglar.', folios: 3, anexos: [] },
    { key: 'trasladada', c: 'peticion_general', ago: 10, st: 'respondido', dep: '110', resp: 'avalencia', traslado: { at: 3, entidad: 'la Corporación Autónoma Regional para el Desarrollo Sostenible del Chocó – CODECHOCÓ' }, canal: 0,
      rem: P('natural', 'Pedro Nel Valencia Mosquera', { email: 'pedronel.valencia@correo-ejemplo.co', dir: 'Vereda La Troje' }), asunto: 'Solicitud de permiso de aprovechamiento forestal doméstico', desc: 'Solicita permiso para aprovechamiento forestal doméstico en su predio.', folios: 2, anexos: [] },
    { c: 'judicial', ago: 38, dias: 2, st: 'archivado', dep: '110', resp: 'avalencia', respIn: 2, canal: 1, rem: P('publica', 'Juzgado Segundo Administrativo de Quibdó', { email: 'j02admqdo@cendoj.ramajudicial.gov.co' }), asunto: 'Acción de tutela 2026-00271 – Solicitud de informe', desc: 'Solicitud de informe dentro de acción de tutela por derecho de petición.', folios: 9, anexos: [] },
    { c: 'peticion_general', ago: 5, st: 'respondido', dep: '200', resp: 'lhurtado', respIn: 3, canal: 2, rem: P('natural', 'Sebastián Mena Cuesta', { email: 'sebastian.mena@correo-ejemplo.co' }), asunto: 'Información sobre la convocatoria de jóvenes investigadores 2027', desc: 'Pregunta por fechas y requisitos de la convocatoria de jóvenes investigadores.', folios: 1, anexos: [] },
  ];
  S.sort((a, b) => b.ago - a.ago);
  const salidas = [];
  S.forEach((o, i) => {
    const day = subBiz(TODAY, o.ago);
    const hh = 8 + ((i * 5) % 8), mm = (i * 17) % 60;
    const fecha = o.ago === 0 ? new Date(Math.max(TODAY.getTime() + 60000, Date.now() - (S.length - i) * 9 * 60000)).toISOString() : atTime(day, hh, mm);
    const r = {
      id: nextId('E', fecha), tipo: 'E', fecha, codigo: newCode(), clase: o.c, canal: CANALES[o.canal || 0], remitente: o.rem,
      asunto: o.asunto, descripcion: o.desc, folios: o.folios || 1, anexos: o.anexos || [], dependencia: o.dep || '', responsable: o.resp || '',
      estado: o.st, terminoDias: o.dias ?? termOf(o.c), prioridad: o.prio || 'Normal', trd: trdOf(o.c), historial: [],
      prorroga: null, suspension: null, reactivado: null, respuestaId: null, borrador: null, cierre: null, notifElectronica: !!o.rem.email,
    };
    r.vence = computeVence(r);
    hist(r, fecha, 'cpalacios', 'Radicado de entrada', `Canal: ${r.canal}. ${r.folios} folio(s).`);
    const step = (n) => { const d = addBiz(day, Math.min(n, o.ago)); return atTime(d, 9 + (n % 7), 10 + n * 3); };
    if (estIdx(o.st) >= 1) hist(r, o.ago === 0 ? fecha : step(0 + (o.ago > 1 ? 1 : 0)), 'cpalacios', `Asignado a ${depName(r.dependencia)}`, `Responsable: ${USERS[r.responsable].nombre}.`);
    if (estIdx(o.st) >= 2) hist(r, step(Math.min(2, o.ago)), r.responsable, 'Inicia trámite', '');
    if (o.susp) {
      const at = atTime(subBiz(TODAY, o.susp.at), 15, 20);
      salidas.push({ r, kind: 'requerimiento', fecha: at, extra: { falta: o.susp.falta } });
      r.suspension = { desde: at.slice(0, 10), nota: o.susp.falta, hasta: null };
    }
    if (o.prorroga) {
      const at = subBiz(TODAY, o.prorroga.at);
      const nueva = ymd(addBiz(new Date(r.fecha), r.terminoDias + o.prorroga.dias));
      salidas.push({ r, kind: 'prorroga', fecha: atTime(at, 11, 5), extra: { motivo: o.prorroga.motivo, nueva } });
      r.prorroga = { dias: o.prorroga.dias, motivo: o.prorroga.motivo, fecha: ymd(at), nuevaFecha: nueva };
      r.vence = nueva;
    }
    if (o.fondo) {
      const t = tplFor(defaultTemplate(r), r, { fondo: o.fondo });
      const fUser = USERS[r.responsable];
      r.borrador = { plantilla: defaultTemplate(r), asunto: t.asunto, cuerpo: t.cuerpo, dest: destFrom(r), firmante: 'Dirección General', cargoFirmante: 'Director(a) General', proyecto: `${fUser.nombre} – ${depName(fUser.dep)}`, reviso: '', anexos: o.c === 'peticion_documentos' ? 'Informe técnico en PDF (84 folios); tabla de metadatos' : 'Base de datos de monitoreo (XLSX); ficha metodológica' };
      hist(r, step(Math.max(0, o.ago - 2)), r.responsable, 'Proyecto de respuesta enviado a revisión jurídica', '');
      if (o.st === 'firma') {
        r.borrador.reviso = `${USERS.avalencia.nombre} – Secretaría General`;
        hist(r, step(Math.max(0, o.ago - 1)), 'avalencia', 'Visto bueno jurídico de la Secretaría General', 'Sin observaciones. Pasa a firma de la Dirección General.');
      }
    }
    if (o.respIn != null) salidas.push({ r, kind: 'respuesta', fecha: atTime(addBiz(day, o.respIn), 16, 5 + i), archive: o.st === 'archivado' });
    if (o.traslado) salidas.push({ r, kind: 'traslado', fecha: atTime(addBiz(day, o.traslado.at), 10, 40), extra: { entidad: o.traslado.entidad } });
    db.radicados.push(r);
    if (o.key) db.ref[o.key] = r.id;
  });
  salidas.sort((a, b) => a.fecha.localeCompare(b.fecha));
  salidas.forEach(({ r, kind, fecha, extra, archive }) => {
    const u = USERS[r.responsable];
    const plantilla = kind === 'respuesta' ? defaultTemplate(r) : kind;
    const t = tplFor(plantilla, r, extra || { fondo: 'Se da respuesta de fondo a cada uno de los puntos planteados en su solicitud, en los términos del documento adjunto, que hace parte integral de esta comunicación.' });
    const firm = kind === 'respuesta' ? FIRMANTES[0] : FIRMANTES[1];
    const s = createSalida({ fecha, entrada: r, plantilla, asunto: t.asunto, cuerpo: t.cuerpo, dest: destFrom(r), firmante: firm[0], cargoFirmante: firm[1], proyecto: `${u.nombre} – ${depName(u.dep)}`, reviso: `${USERS.avalencia.nombre} – Secretaría General`, uid: r.responsable, canal: r.remitente.email ? 'Correo electrónico' : 'Correo certificado' });
    if (kind === 'respuesta') {
      hist(r, fecha, r.responsable, 'Proyecto de respuesta aprobado y firmado', '');
      hist(r, fecha, 'direccion', `Respuesta radicada con el No. ${s.id}`, `Notificada por ${s.canalEnvio.toLowerCase()}.`);
      r.respuestaId = s.id;
      if (archive) { r.estado = 'archivado'; hist(r, atTime(addBiz(new Date(fecha), 2), 10, 0), 'cpalacios', 'Archivado en expediente', `TRD: ${r.trd.serie} › ${r.trd.subserie}.`); }
    } else if (kind === 'traslado') {
      hist(r, fecha, r.responsable, `Trasladado por competencia (art. 21) a ${extra.entidad}`, `Oficio de traslado No. ${s.id}. Se informó al peticionario.`);
      r.respuestaId = s.id; r.cierre = 'traslado';
    } else if (kind === 'prorroga') {
      hist(r, fecha, r.responsable, 'Prórroga del término informada al peticionario', `Nuevo vencimiento: ${fmtDate(extra.nueva)}. Aviso No. ${s.id}.`);
    } else if (kind === 'requerimiento') {
      hist(r, fecha, r.responsable, 'Se requirió al peticionario para completar la solicitud (art. 17)', `Oficio No. ${s.id}. El término queda suspendido.`);
    }
  });
  db.radicados.filter((r) => r.tipo === 'E' && r.remitente.email && r.notifElectronica !== false).forEach((r) => mailAcuse(r));
  const now = nowISO();
  (db.correos || []).forEach((m) => { if (m.f > now) m.f = now; });
  db.radicados.forEach((r) => { if (r.fecha > now) r.fecha = now; r.historial.forEach((h) => { if (h.f > now) h.f = now; }); r.historial.sort((a, b) => a.f.localeCompare(b.f)); });
  save();
  return db;
}

// ======================================================================
// Código de barras (Code 39) para el rótulo
// ======================================================================
const C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'E': 'wnnnwwnnn', 'S': 'nnwnnnwwn', 'I': 'nnwnnwwnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn' };
function barcode(text) {
  const s = `*${text}*`; let x = 0; const rects = [];
  for (const ch of s) {
    const p = C39[ch] || C39['-'];
    for (let i = 0; i < 9; i++) { const w = p[i] === 'w' ? 2.6 : 1; if (i % 2 === 0) rects.push(`<rect x="${x.toFixed(1)}" y="0" width="${w}" height="40"/>`); x += w; }
    x += 1;
  }
  return `<svg viewBox="0 0 ${x.toFixed(1)} 40" preserveAspectRatio="none" aria-label="Código de barras ${esc(text)}">${rects.join('')}</svg>`;
}

// ======================================================================
// Piezas reutilizables
// ======================================================================
const chip = (cls, txt) => `<span class="chip ${cls}">${esc(txt)}</span>`;
const semChip = (r) => { const s = sem(r); return chip(s.cls, s.txt); };
const estadoChip = (r) => {
  if (r.tipo === 'S') return chip('chip-gris nodot', 'Enviado');
  const m = { radicado: 'chip-gris', asignado: 'chip-azul', tramite: 'chip-oro', revision: 'chip-oro', firma: 'chip-oro', respondido: 'chip-verde', archivado: 'chip-verde' };
  return chip(m[r.estado], estName(r.estado));
};
const rotulo = (txt) => `<div class="rotulo overline"><img src="assets/punto.svg" alt="">${esc(txt)}</div>`;
const option = (v, label, sel) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(label)}</option>`;

function stickerHTML(r) {
  const destino = r.tipo === 'E' ? (r.dependencia ? depName(r.dependencia) : 'Por asignar') : (r.dest ? r.dest.nombre : '');
  return `<div class="sticker">
    <div class="top"><img src="assets/iiap-emblema-hoja.jpg" alt="IIAP"><div><div class="t1">INSTITUTO DE INVESTIGACIONES AMBIENTALES DEL PACÍFICO – IIAP</div><div style="font-size:9.5px">NIT 818.000.156-8 · Ventanilla Única</div></div></div>
    <div class="row"><span>${r.tipo === 'E' ? 'RADICADO DE ENTRADA' : 'RADICADO DE SALIDA'}</span><span>Folios: ${r.folios || 1}</span></div>
    <div class="rn">No. ${esc(r.id)}</div>
    ${barcode(r.id)}
    <div class="row"><span>Fecha: ${fmtDT(r.fecha)}</span><span>Cód. verificación: <b>${esc(r.codigo)}</b></span></div>
    <div>${r.tipo === 'E' ? 'Destino' : 'Destinatario'}: ${esc(destino)}</div>
    <div style="margin-top:3px;font-size:9.5px">Consulte el estado en www.iiap.org.co › Ventanilla Única</div>
  </div>`;
}

/* Marco de página oficial: membrete y pie institucionales del IIAP.
   En impresión, una tabla con thead/tfoot reserva el espacio del membrete en cada hoja. */
function pageHTML(inner, { print } = {}) {
  const top = '<img class="mb-top" src="assets/membrete-encabezado.jpg" alt="Instituto de Investigaciones Ambientales del Pacífico – IIAP · NIT 818000156-8">';
  const foot = '<img class="mb-foot" src="assets/membrete-pie.jpg" alt="Somos investigación, somos Chocó Biogeográfico, somos IIAP. Sedes: Quibdó, Bogotá, Buenaventura, Tumaco y Guapi. www.iiap.org.co / iiap@iiap.org.co">';
  if (print) return `<div class="letter">${top}${foot}<table class="pg"><thead><tr><td><div></div></td></tr></thead><tbody><tr><td>${inner}</td></tr></tbody><tfoot><tr><td><div></div></td></tr></tfoot></table></div>`;
  return `<div class="letter">${top}${inner}${foot}</div>`;
}
const paras = (txt) => esc(txt || '').split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>').replace(/\[([^\]]+)\]/g, '<span class="placeholder">[$1]</span>')}</p>`).join('');

/** Oficio de salida con el formato institucional. */
function letterHTML(o, opts) {
  const d = o.dest || {};
  const box = o.id
    ? `<div class="rad-box">Radicado de salida<b>No. ${esc(o.id)}</b>${barcode(o.id)}${fmtDT(o.fecha)} · Cód. ${esc(o.codigo)}</div>`
    : `<div class="rad-box draft">Proyecto de respuesta<b>Sin radicar</b>El número se asigna al firmar</div>`;
  const destino = [d.cargo, d.direccion, d.email, d.ciudad].filter(Boolean).map(esc).join('<br>');
  const firma = o.id
    ? `<div class="e-sign"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg>Firmado electrónicamente · ${fmtDT(o.fecha)}</div>`
    : '<div class="pend">Espacio para la firma</div>';
  const inner = `${box}
    <p>Quibdó, ${fmtDate(o.id ? new Date(o.fecha) : TODAY)}</p>
    <div class="dest">${d.tratamiento ? `${esc(d.tratamiento)}<br>` : ''}<span class="n">${esc(d.nombre || '')}</span>${destino ? `<br>${destino}` : ''}</div>
    <div class="asunto"><b>Asunto:</b> ${esc(o.asunto || '')}</div>
    <div class="just">${paras(o.cuerpo)}</div>
    <p style="margin-top:12px">Cordialmente,</p>
    <div class="firma">${firma}<br><span class="nm">${esc(o.cargoFirmante || '')}</span><br>${esc(o.firmante || '')}<br>Instituto de Investigaciones Ambientales del Pacífico – IIAP</div>
    <div class="meta">${o.anexos ? `Anexos: ${esc(o.anexos)}<br>` : ''}${o.copia ? `Copia: ${esc(o.copia)}<br>` : ''}Proyectó: ${esc(o.proyecto || '')}${o.reviso ? `<br>Revisó: ${esc(o.reviso)}` : ''}</div>`;
  return pageHTML(inner, opts);
}

/** Constancia de radicación para el peticionario, con la tabla de datos del formato institucional. */
function constanciaHTML(r, opts) {
  const c = CLASES[r.clase]; const m = r.remitente;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const inner = `<div class="rad-box">Radicado de entrada<b>No. ${esc(r.id)}</b>${barcode(r.id)}${fmtDT(r.fecha)} · Cód. ${esc(r.codigo)}</div>
    <div class="doc-title">CONSTANCIA DE RADICACIÓN</div>
    <div class="doc-sub">${esc(c.nombre.toUpperCase())}</div>
    <div class="doc-sub2">Recibida por el Instituto de Investigaciones Ambientales del Pacífico – IIAP</div>
    <div class="sec">Datos del radicado</div>
    <table class="datos">
      ${row('Radicado No.', `<b>${esc(r.id)}</b>`)}${row('Fecha y hora', fmtDT(r.fecha))}${row('Código de verificación', `<b>${esc(r.codigo)}</b>`)}
      ${row('Remitente', `${esc(m.nombre)}${m.doc ? `, ${esc(m.docTipo)} ${esc(m.doc)}` : ''}`)}${row('Canal de recepción', esc(r.canal))}
      ${row('Asunto', esc(r.asunto))}${row('Folios y anexos', `${r.folios} folio(s)${r.anexos.length ? ` · ${esc(r.anexos.join(', '))}` : ''}`)}
      ${row('Dependencia que tramita', r.dependencia ? esc(depName(r.dependencia)) : 'En asignación')}
      ${row('Plazo máximo de respuesta', r.vence ? `<b>${cap(fmtLong(r.vence))}</b> (${plural(r.terminoDias, 'día hábil', 'días hábiles')})` : 'No aplica')}
    </table>
    <div class="sec">Término de respuesta</div>
    <div class="just"><p>${r.vence ? `De conformidad con ${esc(c.norma)}, su solicitud será resuelta a más tardar el ${fmtLong(r.vence)}. El término se cuenta en días hábiles a partir del día siguiente a la radicación.` : 'Esta comunicación no genera un término legal de respuesta.'} Si se requiere información adicional o un plazo mayor, se le informará por escrito antes del vencimiento.</p></div>
    <div class="sec">Consulta del estado</div>
    <div class="just"><p>Consulte el avance de su trámite en www.iiap.org.co › Ventanilla Única, con el número de radicado y el código de verificación. Las comunicaciones se enviarán a ${esc(m.email || m.dir || 'la dirección registrada')}${r.notifElectronica ? ', medio que usted autorizó para notificaciones electrónicas (art. 56 de la Ley 1437 de 2011)' : ''}.</p>
    <p>Sus datos personales serán tratados conforme a la Ley 1581 de 2012 y la política de tratamiento de datos del IIAP.</p></div>
    <div class="firma"><div class="pend">Recibido por</div><span class="nm">Archivo y Correspondencia</span><br>Ventanilla Única · Subdirección Administrativa y Financiera</div>`;
  return pageHTML(inner, opts);
}

function webFormHTML(r) {
  const m = r.remitente;
  const row = (k, v) => (v ? `<tr><td>${k}</td><td>${esc(v)}</td></tr>` : '');
  return pageHTML(`<div class="doc-title">FORMULARIO WEB DE PQRSD</div><div class="doc-sub">Registro del portal ciudadano · ${fmtDT(r.fecha)}</div>
    <div class="sec">Datos del peticionario</div><table class="datos">${row('Tipo de persona', TIPOS_PERSONA[m.tipoPersona])}${row('Nombre', m.nombre)}${row('Documento', m.doc ? `${m.docTipo} ${m.doc}` : '')}${row('Correo electrónico', m.email)}${row('Celular', m.tel)}${row('Municipio', m.municipio)}${row('Notificación electrónica', r.notifElectronica ? 'Autorizada (art. 56 de la Ley 1437 de 2011)' : 'No autorizada')}</table>
    <div class="sec">Solicitud</div><table class="datos">${row('Tipo', CLASES[r.clase].nombre)}${row('Asunto', r.asunto)}${row('Adjuntos', r.anexos.join(', ') || 'Sin adjuntos')}</table>
    <div class="just mt-4">${paras(r.descripcion)}</div>`);
}
function scannedHTML(r) {
  const m = r.remitente;
  if (r.web) return webFormHTML(r);
  return `<div class="letter scan">
    <div style="display:flex;justify-content:flex-end">${stickerHTML(r).replace('class="sticker"', 'class="sticker" style="transform:scale(.82);transform-origin:top right;margin-bottom:-30px"')}</div>
    <div class="lbody" style="font-family:Georgia,serif;font-size:12px;line-height:18px">${esc((m.municipio || 'Quibdó').split(',')[0])}, ${fmtDate(new Date(r.fecha))}

Señores
INSTITUTO DE INVESTIGACIONES AMBIENTALES DEL PACÍFICO – IIAP
Quibdó, Chocó

Referencia: ${esc(r.asunto)}

${esc(r.descripcion)}

Para efectos de notificación, recibiré respuesta en ${esc(m.email || m.dir || 'la dirección registrada')}.

Atentamente,


${esc(m.nombre)}
${m.doc ? `${esc(m.docTipo)} ${esc(m.doc)}` : ''}${m.cargo ? `\n${esc(m.cargo)}` : ''}</div>
    <div style="text-align:center;font-size:10px;color:#5e6862;padding:14px 0">Imagen digitalizada del documento recibido · Folio 1 de ${r.folios}</div>
  </div>`;
}

// ======================================================================
// Modal, aviso e impresión
// ======================================================================
function openModal({ title, sub, body, foot, wide, onMount }) {
  closeModal();
  const el = document.createElement('div');
  el.className = 'modal-bg';
  el.id = 'modal';
  el.innerHTML = `<div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="m-title">
    <div class="modal-head"><div><h2 class="h2" id="m-title">${title}</h2>${sub ? `<div class="body-s muted mt-2">${sub}</div>` : ''}</div><button class="x" data-close aria-label="Cerrar">${ICON.x}</button></div>
    <div class="modal-body">${body}</div>
    ${foot ? `<div class="modal-foot">${foot}</div>` : ''}
  </div>`;
  document.body.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) closeModal(); });
  const first = el.querySelector('input, select, textarea, .modal-foot .btn-primary');
  if (first) setTimeout(() => first.focus(), 30);
  if (onMount) onMount(el);
  return el;
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

let toastTimer;
function toast(msg, href) {
  let t = $('.toast'); if (t) t.remove();
  t = document.createElement(href ? 'a' : 'div'); t.className = `toast${href ? ' link' : ''}`; t.setAttribute('role', 'status');
  if (href) { t.href = href; t.onclick = () => t.remove(); }
  t.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5c300" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg><span>${esc(msg)}</span>${href ? '<b class="go">Ver</b>' : ''}`;
  document.body.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), href ? 8000 : 3600);
}
const EMBED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const NO_PRINT = 'La versión en línea del demo no puede imprimir. Abra index.html en el navegador para imprimir en el formato oficial.';
function doPrint() { if (EMBED) { toast(NO_PRINT); return false; } window.print(); return true; }
function printHTML(html) {
  if (EMBED) { toast(NO_PRINT); return; }
  const root = $('#print-root'); root.innerHTML = html;
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 150);
}

// ======================================================================
// Enrutador y estructura
// ======================================================================
function route() {
  const h = location.hash.replace(/^#\/?/, '') || 'inicio';
  const [path, qs] = h.split('?');
  const parts = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  return { view: parts[0] || 'inicio', id: parts[1] ? decodeURIComponent(parts[1]) : null, params };
}
const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

const NAV = [
  ['inicio', 'Tablero', ICON.home],
  ['radicar', 'Radicar', ICON.in],
  ['bandeja', 'Bandeja', ICON.inbox],
  ['salida', 'Salida', ICON.out],
  ['correos', 'Correos', ICON.mail],
  ['dependencias', 'Dependencias', ICON.org],
  ['terminos', 'Términos', ICON.scale],
  ['reportes', 'Reportes', ICON.chart],
  ['consulta', 'Portal ciudadano', ICON.person],
];

function shell() {
  const u = USERS[db.user];
  $('#app').innerHTML = `
  <a class="sr-only" href="#main">Saltar al contenido</a>
  <section class="gov-banner" aria-label="Sistema oficial">
    <div class="wrap"><img src="assets/punto.svg" alt=""><span>Sistema oficial del Instituto de Investigaciones Ambientales del Pacífico – IIAP</span>
      <button id="gov-toggle" aria-expanded="false">Así sabe que es un sistema oficial</button>
      <span class="demo-pill">DEMO · DATOS FICTICIOS</span></div>
  </section>
  <section class="gov-banner-detail" id="gov-detail" hidden>
    <div class="wrap">
      <div class="item">${ICON.bldg}<div><strong>Los sistemas oficiales usan el dominio iiap.org.co</strong>Verifique que la dirección termine en iiap.org.co antes de ingresar datos o documentos.</div></div>
      <div class="item">${ICON.lock}<div><strong>La conexión es segura</strong>El candado o <b>https://</b> indican que la información viaja cifrada. Los datos personales se tratan conforme a la Ley 1581 de 2012.</div></div>
    </div>
  </section>
  <header class="site-header">
    <img class="ondas" src="assets/ondas.jpg" alt="" aria-hidden="true">
    <div class="wrap">
      <a class="brand" href="#/inicio"><img src="assets/iiap-logo-horizontal.jpg" alt="Instituto de Investigaciones Ambientales del Pacífico – IIAP"><div class="brand-text"><div class="name">Ventanilla Única</div><div class="sub">Correspondencia, radicación y derechos de petición</div></div></a>
      <div class="header-tools">
        <form class="search" id="gsearch" role="search"><label class="sr-only" for="gq">Buscar radicado</label><input id="gq" placeholder="Buscar radicado, remitente o asunto"><button aria-label="Buscar">${ICON.search}</button></form>
        <div class="user-chip" data-tour="rol"><div class="avatar" aria-hidden="true">${initials(u.nombre)}</div><div><div class="who">${esc(u.nombre)}</div><label class="sr-only" for="role">Perfil</label><select id="role">${ROLES.map(([id, n]) => option(id, n, db.user)).join('')}</select></div></div>
      </div>
    </div>
  </header>
  <nav class="site-nav" aria-label="Principal"><div class="wrap" id="navwrap"></div></nav>
  <main id="main" tabindex="-1"></main>
  <footer class="site-footer">
    <div class="greca" aria-hidden="true"></div>
    <div class="wrap">
      <div class="logo-card"><img src="assets/iiap-logo-horizontal.jpg" alt="Instituto de Investigaciones Ambientales del Pacífico – IIAP"></div>
      <div><div class="lema">Somos investigación, somos Chocó Biogeográfico, somos IIAP</div><p class="mt-2" style="margin-bottom:0">Instituto de Investigaciones Ambientales del Pacífico "John von Neumann" – IIAP · NIT 818.000.156-8<br>Sede principal: Cra 7 N° 29-57, B/ César Conto, Quibdó, Chocó</p></div>
      <div><b>Canales de atención</b><br><a href="https://www.iiap.org.co" target="_blank" rel="noopener">www.iiap.org.co</a> · iiap@iiap.org.co<br>Horario de radicación: lunes a viernes, días hábiles.<br>Política de tratamiento de datos personales (Ley 1581 de 2012).</div>
    </div>
    <div class="legal"><div class="wrap"><span>Demo de presentación para Jurídica – Secretaría General · Todos los nombres, documentos y radicados son ficticios · Estructura de dependencias y TRD de ejemplo.</span><span class="legal-btns"><button id="clearweb">Borrar radicaciones en línea</button><button id="reset">Restablecer demo</button></span></div></div>
  </footer>`;
  $('#gov-toggle').onclick = (e) => { const d = $('#gov-detail'); d.hidden = !d.hidden; e.target.setAttribute('aria-expanded', String(!d.hidden)); };
  $('#role').onchange = (e) => { db.user = e.target.value; save(); shell(); render(); toast(`Perfil: ${ROLES.find((r) => r[0] === db.user)[1]}`); };
  $('#gsearch').onsubmit = (e) => {
    e.preventDefault(); const q = $('#gq').value.trim(); if (!q) return;
    const exact = db.radicados.find((r) => r.id.toLowerCase() === q.toLowerCase() || r.id.endsWith(q));
    go(exact ? `#/exp/${exact.id}` : `#/bandeja?f=todos&q=${encodeURIComponent(q)}`);
  };
  $('#reset').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) { /* ignorar */ } db = seed(); wiz = null; save(); if (SB.staff) loadAll(); else startPoll(); shell(); go('#/inicio'); toast('Demo restablecido con los datos de ejemplo'); };
  $('#clearweb').onclick = clearShared;
}

function renderNav(view) {
  const active = view === 'exp' ? 'bandeja' : view;
  $('#navwrap').innerHTML = NAV.map(([k, n, ic]) => `<a href="#/${k}" class="${active === k ? 'active' : ''}"${active === k ? ' aria-current="page"' : ''}>${ic}${n}</a>`).join('')
    + `<span class="spacer"></span><button class="tour-btn" id="tourbtn" title="Recorrido guiado">${ICON.play}Recorrido</button>`;
  $('#tourbtn').onclick = () => startTour();
}

let MODE_CZ = false;
function render() {
  const r = route();
  const cz = r.view.startsWith('ciudadano');
  if (cz !== MODE_CZ) { MODE_CZ = cz; if (cz) { endTour(); citShell(); } else shell(); }
  if (cz) { renderCit(r); return; }
  if (r.view !== 'radicar' && wiz && wiz.done) wiz = null;
  if (r.view !== 'salida') comp = null;
  renderNav(r.view);
  const main = $('#main');
  const V = { dependencias: viewDependencias, inicio: viewInicio, radicar: viewRadicar, bandeja: viewBandeja, exp: viewExp, salida: viewSalida, terminos: viewTerminos, reportes: viewReportes, consulta: viewConsulta, correos: viewCorreos };
  (V[r.view] || viewInicio)(main, r);
  applyTour();
}

// ======================================================================
// Vista: Tablero
// ======================================================================
function inPeriod(iso, p) {
  const d = new Date(iso);
  if (p === 'mes') return d.getFullYear() === TODAY.getFullYear() && d.getMonth() === TODAY.getMonth();
  if (p === 'trim') return d.getFullYear() === TODAY.getFullYear() && Math.floor(d.getMonth() / 3) === Math.floor(TODAY.getMonth() / 3);
  if (p === 'anio') return d.getFullYear() === TODAY.getFullYear();
  return true;
}
function stats(period) {
  const E = db.radicados.filter((r) => r.tipo === 'E');
  const open = E.filter(isOpen);
  const pv = open.filter((r) => sem(r).k === 'porvencer');
  const venc = open.filter((r) => sem(r).k === 'vencido');
  const closed = E.filter((r) => !isOpen(r) && r.vence && inPeriod(r.fecha, period || 'trim'));
  const ontime = closed.filter((r) => sem(r).k === 'ok').length;
  return { E, open, pv, venc, closed, cumplimiento: closed.length ? Math.round((ontime / closed.length) * 100) : 100 };
}

function attentionFor(uid) {
  const open = db.radicados.filter(isOpen);
  let list;
  if (uid === 'cpalacios') list = open.filter((r) => r.estado === 'radicado');
  else if (uid === 'direccion') list = open.filter((r) => r.estado === 'firma');
  else list = open.filter((r) => r.dependencia === '110' || r.estado === 'revision' || ['judicial', 'ente_control'].includes(r.clase));
  const rank = (r) => { const s = sem(r); return s.k === 'vencido' ? -1000 + (s.d || 0) : s.k === 'porvencer' ? s.d : s.k === 'atiempo' ? 100 + s.d : 500; };
  return list.sort((a, b) => rank(a) - rank(b));
}

function viewInicio(main) {
  const u = USERS[db.user];
  const st = stats('trim');
  const mes = st.E.filter((r) => inPeriod(r.fecha, 'mes'));
  const hoy = st.E.filter((r) => ymd(new Date(r.fecha)) === ymd(TODAY));
  const att = attentionFor(db.user);
  const roleTitle = { avalencia: 'Bandeja jurídica de la Secretaría General', cpalacios: 'Radicados pendientes de asignar', direccion: 'Comunicaciones listas para su firma' }[db.user];
  const byTipo = {};
  st.E.filter((r) => inPeriod(r.fecha, 'trim')).forEach((r) => { byTipo[r.clase] = (byTipo[r.clase] || 0) + 1; });
  const tipos = Object.entries(byTipo).sort((a, b) => b[1] - a[1]);
  const maxT = Math.max(1, ...tipos.map((t) => t[1]));
  const byDep = {};
  st.open.forEach((r) => { const k = r.dependencia || '—'; byDep[k] = (byDep[k] || 0) + 1; });
  const deps = Object.entries(byDep).sort((a, b) => b[1] - a[1]);
  const maxD = Math.max(1, ...deps.map((t) => t[1]));
  const recent = db.radicados.flatMap((r) => r.historial.map((h) => ({ ...h, id: r.id }))).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 6);
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 18 ? 'Buenas tardes' : 'Buenas noches';

  main.innerHTML = `<div class="page">
    <div class="page-head" data-tour="bienvenida">
      <div><div class="overline muted">${cap(fmtLong(TODAY))}</div><h1 class="h1 mt-2">${saludo}, ${esc(u.nombre.split(' ')[0] === 'Dirección' ? 'Dirección General' : u.nombre.split(' ')[0])}</h1>
      <p class="lead">Estado de la correspondencia y de los derechos de petición del Instituto. Los términos se cuentan en días hábiles y descuentan los festivos de Colombia.</p></div>
      <div class="actions"><a class="btn btn-primary" href="#/radicar">${ICON.in}Radicar entrada</a><a class="btn btn-secondary" href="#/salida">${ICON.out}Radicar salida</a></div>
    </div>

    ${liveCardHTML()}
    <div class="grid g-5" data-tour="kpis">
      <a class="card kpi" style="--bar:var(--verde-iiap);text-decoration:none;color:inherit" href="#/bandeja?f=todos"><div class="overline muted">Entradas del mes</div><div class="val">${mes.length}</div><div class="foot">${plural(hoy.length, 'radicado hoy', 'radicados hoy')}</div></a>
      <a class="card kpi" style="--bar:var(--verde-selva);text-decoration:none;color:inherit" href="#/bandeja?f=abiertos"><div class="overline muted">En trámite</div><div class="val">${st.open.length}</div><div class="foot">Con término legal en curso</div></a>
      <a class="card kpi" style="--bar:var(--oro);text-decoration:none;color:inherit" href="#/bandeja?f=porvencer"><div class="overline muted">Por vencer</div><div class="val">${st.pv.length}</div><div class="foot">5 días hábiles o menos</div></a>
      <a class="card kpi" style="--bar:var(--rojo);text-decoration:none;color:inherit" href="#/bandeja?f=vencidos"><div class="overline muted">Vencidos</div><div class="val">${st.venc.length}</div><div class="foot">${st.venc.length ? 'Requieren acción inmediata' : 'Sin términos vencidos'}</div></a>
      <a class="card kpi" style="--bar:var(--esmeralda);text-decoration:none;color:inherit" href="#/reportes"><div class="overline muted">Cumplimiento</div><div class="val">${st.cumplimiento}%</div><div class="foot">Respondidos a tiempo en el trimestre</div></a>
    </div>

    <div class="grid g-main mt-8">
      <section class="card" data-tour="atencion">
        <div class="card-head">${rotulo('Requieren su atención')}<span class="right body-s muted">${esc(roleTitle)}</span></div>
        ${att.length ? `<ul class="att-list">${att.slice(0, 7).map((r) => `<li data-go="#/exp/${r.id}" tabindex="0">
            <div><div class="r1">${r.id} · ${esc(CLASES[r.clase].corto)}</div><div class="r2">${esc(r.asunto)}</div><div class="r3">${esc(r.remitente.nombre)} · ${r.dependencia ? esc(depName(r.dependencia)) : 'Sin asignar'} · ${estName(r.estado)}</div></div>
            <div style="text-align:right">${semChip(r)}${r.vence ? `<div class="r3 mt-2">Vence ${fmtShort(r.vence)}</div>` : ''}</div></li>`).join('')}</ul>
            ${att.length > 7 ? `<div style="padding:12px 24px"><a href="#/bandeja?f=mios">Ver los ${att.length} pendientes</a></div>` : ''}` : '<div class="empty">No tiene pendientes. Buen trabajo.</div>'}
      </section>
      <div class="stack">
        <section class="card"><div class="card-head">${rotulo('Radicados del trimestre por tipo')}</div><div class="card-body"><div class="bars">
          ${tipos.map(([k, n]) => `<div class="bar-row"><span>${esc(CLASES[k].corto)}</span><div class="track"><div class="fill" style="width:${(n / maxT) * 100}%"></div></div><span class="n">${n}</span></div>`).join('')}
        </div></div></section>
        <section class="card"><div class="card-head">${rotulo('Carga abierta por dependencia')}</div><div class="card-body"><div class="bars">
          ${deps.map(([k, n]) => `<div class="bar-row"><span>${esc(k === '—' ? 'Sin asignar' : depName(k))}</span><div class="track"><div class="fill" style="width:${(n / maxD) * 100}%;background:var(--verde-selva)"></div></div><span class="n">${n}</span></div>`).join('')}
        </div></div></section>
      </div>
    </div>

    <section class="card mt-8"><div class="card-head">${rotulo('Actividad reciente')}</div><div class="card-body">
      <ul class="timeline">${recent.map((h, i) => `<li class="${i === 0 ? 'first' : ''}"><span class="dot"></span><div class="when">${fmtDT(h.f)} · <a href="#/exp/${h.id}">${h.id}</a></div><div class="what">${esc(h.t)}</div><div class="note muted">${esc(h.a)}</div></li>`).join('')}</ul>
    </div></section>
  </div>`;
  $$('[data-go]', main).forEach((el) => { el.onclick = () => go(el.dataset.go); el.onkeydown = (e) => { if (e.key === 'Enter') go(el.dataset.go); }; });
}

// ======================================================================
// Vista: Radicar entrada (asistente en 4 pasos)
// ======================================================================
let wiz = null;
const WSTEPS = ['Remitente', 'Documento', 'Clasificación y término', 'Revisión'];
function newWiz() {
  return { step: 0, errors: {}, done: null, d: {
    tipoPersona: 'natural', nombre: '', docTipo: 'CC', doc: '', email: '', tel: '', dir: '', municipio: 'Quibdó, Chocó', cargo: '',
    notifElectronica: true, habeas: false,
    canal: CANALES[0], clase: '', asunto: '', descripcion: '', folios: 1, anexos: '', terminoDias: '',
    dependencia: '', responsable: '', prioridad: 'Normal', trdSerie: '', trdSub: '', instrucciones: '',
  } };
}
function wizVence() {
  const d = wiz.d; if (!d.clase) return null;
  const n = CLASES[d.clase].editable ? Number(d.terminoDias || termOf(d.clase)) : termOf(d.clase);
  if (!n) return { n: 0 };
  const v = addBiz(TODAY, n);
  return { n, v, hol: skippedHolidays(TODAY, v) };
}
function termBox(info, clase) {
  if (!clase) return `<div class="recuadro" data-tour="termino">${rotulo('Término legal')}<p>Elija el tipo documental y el sistema calculará la fecha de vencimiento en días hábiles.</p></div>`;
  const c = CLASES[clase];
  if (!info || !info.n) return `<div class="recuadro" data-tour="termino">${rotulo('Término legal')}<p><b>${esc(c.nombre)}.</b> ${esc(c.norma)}. No se controla vencimiento.</p></div>`;
  return `<div class="recuadro oro" data-tour="termino">${rotulo('Término legal calculado')}
    <p style="font-size:17px;line-height:24px"><b>Vence el ${fmtLong(info.v)}</b></p>
    <p>${plural(info.n, 'día hábil', 'días hábiles')} contados desde el día siguiente a la radicación · ${esc(c.norma)}.</p>
    ${info.hol.length ? `<p class="body-s">Festivos descontados: ${info.hol.map(([d, n]) => `${fmtShort(d)} (${esc(n)})`).join(', ')}.</p>` : ''}
    <p class="body-s">${esc(c.nota)}</p></div>`;
}

function viewRadicar(main, rt) {
  if (!wiz || rt.params.nuevo) { wiz = newWiz(); if (rt.params.nuevo) { delete rt.params.nuevo; history.replaceState(null, '', '#/radicar'); } }
  if (wiz.done) return viewRadicarOk(main);
  const d = wiz.d, e = wiz.errors, s = wiz.step;
  const err = (k) => e[k] ? `<span class="err-msg">${esc(e[k])}</span>` : '';
  const ec = (k) => e[k] ? ' err' : '';
  const steps = `<ol class="steps" aria-label="Pasos de radicación" data-tour="pasos">${WSTEPS.map((n, i) => `<li class="${i < s ? 'done' : i === s ? 'current' : ''}"${i === s ? ' aria-current="step"' : ''}><div class="bar"></div><div class="txt">${n}</div></li>`).join('')}</ol>`;
  let body = '';
  if (s === 0) {
    body = `<div class="wizard-head"><span class="stepno">1</span><div><h2 class="h2">¿Quién envía la comunicación?</h2><p class="muted" style="margin:4px 0 0">Datos del peticionario o de la entidad remitente.</p></div></div>
    <fieldset style="border:0;padding:0;margin:0 0 24px"><legend class="label mb-2">Tipo de remitente <span class="req">*</span></legend>
      <div class="radio-cards">${Object.entries(TIPOS_PERSONA).map(([k, n]) => `<label class="radio-card"><input type="radio" name="tipoPersona" value="${k}" ${d.tipoPersona === k ? 'checked' : ''}><span>${n}<small>${{ natural: 'Ciudadano o ciudadana', juridica: 'Empresa, consejo comunitario, ONG', publica: 'Autoridad, juzgado, ente de control', anonimo: 'Sin identificación (art. 81 Ley 962 de 2005)' }[k]}</small></span></label>`).join('')}</div></fieldset>
    ${d.tipoPersona === 'anonimo' ? `<div class="recuadro">${rotulo('Petición anónima')}<p>Se radica sin datos del remitente. La respuesta se publica en la cartelera y en el sitio web del Instituto.</p></div>` : `
    <div class="form-grid">
      <div class="field full"><label for="f-nombre">${d.tipoPersona === 'natural' ? 'Nombres y apellidos' : 'Razón social o nombre de la entidad'} <span class="req">*</span></label>${err('nombre')}<input class="input${ec('nombre')}" id="f-nombre" data-k="nombre" value="${esc(d.nombre)}" autocomplete="off"></div>
      ${d.tipoPersona !== 'natural' ? `<div class="field full"><label for="f-cargo">Dependencia o cargo de quien firma</label><input class="input" id="f-cargo" data-k="cargo" value="${esc(d.cargo)}"></div>` : ''}
      <div class="field"><label for="f-doctipo">Tipo de documento</label><select class="select" id="f-doctipo" data-k="docTipo">${['CC', 'CE', 'TI', 'PA', 'NIT'].map((t) => option(t, { CC: 'Cédula de ciudadanía', CE: 'Cédula de extranjería', TI: 'Tarjeta de identidad', PA: 'Pasaporte', NIT: 'NIT' }[t], d.docTipo)).join('')}</select></div>
      <div class="field"><label for="f-doc">Número de documento</label><input class="input" id="f-doc" data-k="doc" value="${esc(d.doc)}" inputmode="numeric"></div>
      <div class="field"><label for="f-email">Correo electrónico</label>${err('email')}<input class="input${ec('email')}" id="f-email" data-k="email" value="${esc(d.email)}" type="email"><span class="hint">Recomendado: permite notificar la respuesta electrónicamente.</span></div>
      <div class="field"><label for="f-tel">Teléfono</label><input class="input" id="f-tel" data-k="tel" value="${esc(d.tel)}"></div>
      <div class="field"><label for="f-dir">Dirección física</label>${err('dir')}<input class="input${ec('dir')}" id="f-dir" data-k="dir" value="${esc(d.dir)}"></div>
      <div class="field"><label for="f-mun">Municipio y departamento</label><input class="input" id="f-mun" data-k="municipio" value="${esc(d.municipio)}"></div>
      <div class="full stack" style="margin-top:8px">
        <label class="check"><input type="checkbox" data-k="notifElectronica" ${d.notifElectronica ? 'checked' : ''}><span>Acepta ser notificado(a) por medios electrónicos (Ley 1437 de 2011, art. 56).</span></label>
        <label class="check" style="margin-top:12px"><input type="checkbox" data-k="habeas" ${d.habeas ? 'checked' : ''}><span>El remitente fue informado de la política de tratamiento de datos personales del IIAP (Ley 1581 de 2012). <span class="req">*</span></span></label>${err('habeas')}
      </div>
    </div>`}`;
  } else if (s === 1) {
    const groups = ['PQRSD', 'Especiales', 'Otras'];
    body = `<div class="wizard-head"><span class="stepno">2</span><div><h2 class="h2">¿Qué se recibe?</h2><p class="muted" style="margin:4px 0 0">El tipo documental define el término legal de respuesta.</p></div></div>
    <div class="form-grid">
      <div class="field"><label for="f-canal">Canal de recepción <span class="req">*</span></label><select class="select" id="f-canal" data-k="canal">${CANALES.map((c) => option(c, c, d.canal)).join('')}</select></div>
      <div class="field" data-tour="tipo"><label for="f-clase">Tipo documental <span class="req">*</span></label>${err('clase')}<select class="select${ec('clase')}" id="f-clase" data-k="clase"><option value="">Seleccione…</option>${groups.map((g) => `<optgroup label="${g}">${Object.entries(CLASES).filter(([, c]) => c.grupo === g).map(([k, c]) => option(k, `${c.nombre}${c.dias ? ` · ${c.dias} días` : ''}`, d.clase)).join('')}</optgroup>`).join('')}</select></div>
      ${d.clase && CLASES[d.clase].editable ? `<div class="field"><label for="f-term">Término fijado (días hábiles) <span class="req">*</span></label><input class="input" id="f-term" data-k="terminoDias" type="number" min="1" max="60" value="${esc(d.terminoDias || termOf(d.clase))}"><span class="hint">Copie el término que fija el oficio o el auto.</span></div>` : ''}
      <div class="field full"><label for="f-asunto">Asunto <span class="req">*</span></label>${err('asunto')}<input class="input${ec('asunto')}" id="f-asunto" data-k="asunto" value="${esc(d.asunto)}" maxlength="180"><span class="hint">Una línea que diga qué se pide. Máximo 180 caracteres.</span></div>
      <div class="field full"><label for="f-desc">Resumen del contenido</label><textarea class="textarea" id="f-desc" data-k="descripcion">${esc(d.descripcion)}</textarea></div>
      <div class="field"><label for="f-folios">Número de folios <span class="req">*</span></label><input class="input" id="f-folios" data-k="folios" type="number" min="1" value="${esc(d.folios)}"></div>
      <div class="field"><label for="f-anexos">Anexos</label><input class="input" id="f-anexos" data-k="anexos" value="${esc(d.anexos)}" placeholder="Separe con comas"><span class="hint">En producción: carga del PDF escaneado y de los anexos.</span></div>
      <div class="full">${termBox(wizVence(), d.clase)}</div>
    </div>`;
  } else if (s === 2) {
    const trd = d.trdSerie ? null : (d.clase ? trdOf(d.clase) : null);
    if (trd) { d.trdSerie = trd.serie; d.trdSub = trd.subserie; }
    const subs = (TRD.find((t) => t[0] === d.trdSerie) || TRD[0])[1];
    const usersDep = Object.entries(USERS).filter(([, u]) => u.dep === d.dependencia);
    body = `<div class="wizard-head"><span class="stepno">3</span><div><h2 class="h2">¿Quién lo tramita?</h2><p class="muted" style="margin:4px 0 0">Asignación, prioridad y clasificación en la Tabla de Retención Documental.</p></div></div>
    <div class="form-grid">
      <div class="field"><label for="f-dep">Dependencia responsable</label><select class="select" id="f-dep" data-k="dependencia"><option value="">Dejar sin asignar (la asigna Ventanilla)</option>${DEPS.map(([c, n]) => option(c, `${c} · ${n}`, d.dependencia)).join('')}</select></div>
      <div class="field"><label for="f-resp">Responsable</label><select class="select" id="f-resp" data-k="responsable" ${d.dependencia ? '' : 'disabled'}><option value="">${d.dependencia ? 'Seleccione…' : 'Primero elija la dependencia'}</option>${usersDep.map(([id, u]) => option(id, `${u.nombre} – ${u.cargo}`, d.responsable)).join('')}</select></div>
      <div class="field"><label for="f-prio">Prioridad</label><select class="select" id="f-prio" data-k="prioridad">${['Normal', 'Alta', 'Urgente'].map((p) => option(p, p, d.prioridad)).join('')}</select></div>
      <div class="field"><label>&nbsp;</label><span class="hint">Urgente: tutelas, entes de control y riesgos para la vida o la integridad (art. 20 Ley 1755 de 2015).</span></div>
      <div class="field"><label for="f-serie">Serie documental (TRD)</label><select class="select" id="f-serie" data-k="trdSerie">${TRD.map(([sname]) => option(sname, sname, d.trdSerie)).join('')}</select></div>
      <div class="field"><label for="f-sub">Subserie</label><select class="select" id="f-sub" data-k="trdSub">${subs.map((x) => option(x, x, d.trdSub)).join('')}</select></div>
      <div class="field full"><label for="f-ins">Instrucciones para el responsable</label><textarea class="textarea" id="f-ins" data-k="instrucciones" style="min-height:80px">${esc(d.instrucciones)}</textarea></div>
      <div class="full">${termBox(wizVence(), d.clase)}</div>
    </div>`;
  } else {
    const info = wizVence();
    const c = CLASES[d.clase];
    body = `<div class="wizard-head"><span class="stepno">4</span><div><h2 class="h2">Revise antes de radicar</h2><p class="muted" style="margin:4px 0 0">Al radicar se asigna el número consecutivo, la fecha y la hora. El número no se puede anular.</p></div></div>
    <div class="grid g-2">
      <div><h3 class="h3 mb-4">Remitente <button class="btn btn-text btn-sm" data-step="0">Editar</button></h3><dl class="kv">
        <dt>Tipo</dt><dd>${TIPOS_PERSONA[d.tipoPersona]}</dd>
        ${d.tipoPersona !== 'anonimo' ? `<dt>Nombre</dt><dd>${esc(d.nombre)}</dd><dt>Documento</dt><dd>${esc(d.docTipo)} ${esc(d.doc || '—')}</dd><dt>Correo</dt><dd>${esc(d.email || '—')}</dd><dt>Dirección</dt><dd>${esc(d.dir || '—')}</dd><dt>Notificación electrónica</dt><dd>${d.notifElectronica ? 'Sí' : 'No'}</dd>` : ''}
      </dl></div>
      <div><h3 class="h3 mb-4">Documento <button class="btn btn-text btn-sm" data-step="1">Editar</button></h3><dl class="kv">
        <dt>Tipo documental</dt><dd>${esc(c.nombre)}</dd><dt>Asunto</dt><dd>${esc(d.asunto)}</dd><dt>Canal</dt><dd>${esc(d.canal)}</dd><dt>Folios</dt><dd>${esc(d.folios)}</dd><dt>Anexos</dt><dd>${esc(d.anexos || '—')}</dd>
        <dt>Dependencia</dt><dd>${d.dependencia ? esc(depName(d.dependencia)) : 'Sin asignar'}</dd><dt>Responsable</dt><dd>${d.responsable ? esc(USERS[d.responsable].nombre) : '—'}</dd><dt>TRD</dt><dd>${esc(d.trdSerie)} › ${esc(d.trdSub)}</dd>
      </dl></div>
    </div>
    <div class="mt-6">${termBox(info, d.clase)}</div>`;
  }
  main.innerHTML = `<div class="page">
    <div class="breadcrumb"><a href="#/inicio">Tablero</a> › Radicar entrada</div>
    <div class="page-head"><div><h1 class="h1">Radicación de entrada</h1><p class="lead">Registre la comunicación recibida. El sistema asigna número, calcula el término y la envía al responsable.</p></div>
      <div class="actions"><button class="btn btn-text" id="w-demo">Llenar con un ejemplo</button></div></div>
    <div class="card card-pad" style="padding:32px 40px">${steps}<form id="wform" novalidate>${body}
      <div class="wizard-foot">${s > 0 ? '<button type="button" class="btn btn-secondary" id="w-back">Anterior</button>' : ''}<div class="right"><a class="btn btn-text" href="#/inicio">Cancelar</a>
      ${s < 3 ? '<button type="submit" class="btn btn-primary">Continuar</button>' : '<button type="submit" class="btn btn-primary" id="w-go">Radicar</button>'}</div></div>
    </form></div></div>`;

  const form = $('#wform');
  const upd = (el) => {
    const k = el.dataset.k; if (!k) return;
    d[k] = el.type === 'checkbox' ? el.checked : el.value;
    if (k === 'tipoPersona') { if (d.tipoPersona !== 'natural') d.docTipo = 'NIT'; else d.docTipo = 'CC'; wiz.errors = {}; viewRadicar(main, rt); applyTour(); }
    if (k === 'clase') { d.trdSerie = ''; d.terminoDias = ''; viewRadicar(main, rt); applyTour(); $('#f-clase') && $('#f-clase').focus(); }
    if (k === 'terminoDias') { const box = $('[data-tour=termino]'); if (box) box.outerHTML = termBox(wizVence(), d.clase); }
    if (k === 'dependencia') { d.responsable = ''; viewRadicar(main, rt); }
    if (k === 'trdSerie') { d.trdSub = (TRD.find((t) => t[0] === d.trdSerie) || TRD[0])[1][0]; viewRadicar(main, rt); }
  };
  $$('[data-k]', form).forEach((el) => { el.addEventListener('change', () => upd(el)); if (el.tagName !== 'SELECT' && el.type !== 'radio' && el.type !== 'checkbox') el.addEventListener('input', () => { d[el.dataset.k] = el.value; if (el.dataset.k === 'terminoDias') upd(el); }); });
  $$('input[name=tipoPersona]', form).forEach((el) => el.addEventListener('change', () => { d.tipoPersona = el.value; upd({ dataset: { k: 'tipoPersona' }, value: el.value }); }));
  $$('[data-step]', form).forEach((b) => b.onclick = () => { wiz.step = Number(b.dataset.step); viewRadicar(main, rt); });
  if ($('#w-back')) $('#w-back').onclick = () => { wiz.step--; wiz.errors = {}; viewRadicar(main, rt); window.scrollTo(0, 0); };
  $('#w-demo').onclick = () => {
    Object.assign(d, { tipoPersona: 'natural', nombre: 'María Camila Rentería Palacios', docTipo: 'CC', doc: '1.077.456.982', email: 'mcamila.renteria@correo-ejemplo.co', tel: '311 000 0000', dir: 'Barrio Pandeyuca, Calle 26 # 5-30', municipio: 'Quibdó, Chocó', notifElectronica: true, habeas: true,
      canal: CANALES[2], clase: 'peticion_general', asunto: 'Solicitud de información sobre los resultados del estudio de calidad del aire en Quibdó', descripcion: 'La peticionaria solicita conocer los resultados del estudio de calidad del aire adelantado por el Instituto en la zona urbana de Quibdó y si existen recomendaciones para la población.', folios: 2, anexos: 'Copia de cédula',
      dependencia: '110', responsable: 'avalencia', prioridad: 'Normal', trdSerie: '', trdSub: '', instrucciones: 'Coordinar con la Subdirección de Investigaciones la información técnica.' });
    wiz.errors = {}; viewRadicar(main, rt); toast('Formulario llenado con datos de ejemplo');
  };
  form.onsubmit = (ev) => {
    ev.preventDefault();
    const er = {};
    if (s === 0 && d.tipoPersona !== 'anonimo') {
      if (!d.nombre.trim()) er.nombre = 'Escriba el nombre del remitente.';
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) er.email = 'El correo no tiene un formato válido.';
      if (!d.email && !d.dir) er.dir = 'Indique al menos un correo o una dirección para notificar la respuesta.';
      if (!d.habeas) er.habeas = 'Confirme que se informó la política de tratamiento de datos.';
    }
    if (s === 1) { if (!d.clase) er.clase = 'Elija el tipo documental.'; if (!d.asunto.trim()) er.asunto = 'Escriba el asunto.'; }
    wiz.errors = er;
    if (Object.keys(er).length) { viewRadicar(main, rt); const f = $('.err', main); if (f) f.focus(); return; }
    if (s < 3) { wiz.step++; viewRadicar(main, rt); window.scrollTo(0, 0); applyTour(); return; }
    // Radicar
    const fecha = nowISO();
    const r = {
      id: nextId('E', fecha), tipo: 'E', fecha, codigo: newCode(), clase: d.clase, canal: d.canal,
      remitente: d.tipoPersona === 'anonimo' ? { tipoPersona: 'anonimo', nombre: 'Anónimo', docTipo: '', doc: '', email: '', tel: '', dir: '', municipio: '', cargo: '' } : { tipoPersona: d.tipoPersona, nombre: d.nombre.trim(), docTipo: d.docTipo, doc: d.doc, email: d.email, tel: d.tel, dir: d.dir, municipio: d.municipio, cargo: d.cargo },
      asunto: d.asunto.trim(), descripcion: d.descripcion.trim() || d.asunto.trim(), folios: Number(d.folios) || 1, anexos: d.anexos ? d.anexos.split(',').map((x) => x.trim()).filter(Boolean) : [],
      dependencia: d.dependencia, responsable: d.responsable, estado: d.dependencia ? 'asignado' : 'radicado',
      terminoDias: CLASES[d.clase].editable ? Number(d.terminoDias || termOf(d.clase)) : termOf(d.clase), prioridad: d.prioridad,
      trd: { serie: d.trdSerie || trdOf(d.clase).serie, subserie: d.trdSub || trdOf(d.clase).subserie }, historial: [],
      prorroga: null, suspension: null, reactivado: null, respuestaId: null, borrador: null, cierre: null, notifElectronica: !!d.notifElectronica,
    };
    r.vence = computeVence(r);
    hist(r, fecha, db.user, 'Radicado de entrada', `Canal: ${r.canal}. ${r.folios} folio(s).`);
    if (r.dependencia) hist(r, fecha, db.user, `Asignado a ${depName(r.dependencia)}`, `${r.responsable ? `Responsable: ${USERS[r.responsable].nombre}. ` : ''}${d.instrucciones}`);
    db.radicados.push(r);
    if (r.remitente.email && r.notifElectronica) mailAcuse(r);
    if (r.responsable) mailAsignacion(r, d.instrucciones);
    save();
    wiz.done = r.id; viewRadicarOk(main); window.scrollTo(0, 0);
  };
}

function viewRadicarOk(main) {
  const r = byId(wiz.done);
  main.innerHTML = `<div class="page">
    <div class="card"><div class="success-hero">
      <div class="check-circle">${ICON.check}</div>
      <div class="overline muted">Comunicación radicada</div>
      <div class="radnum">${r.id}</div>
      <p class="lead" style="margin:0 auto;max-width:640px">${esc(CLASES[r.clase].nombre)} de ${esc(r.remitente.nombre)}. ${r.vence ? `Vence el <b>${fmtLong(r.vence)}</b>.` : 'Sin término legal de respuesta.'}</p>
    </div>
    <div class="divider" style="margin:0"></div>
    <div class="card-body grid g-2" style="align-items:start">
      <div>${rotulo('Rótulo para el documento físico')}<p class="body-s muted">Imprímalo y péguelo en el primer folio. El código de barras identifica el radicado en el archivo.</p>${stickerHTML(r)}
        <div class="mt-6">${rotulo('Constancia para el peticionario')}<p class="body-s muted">Documento oficial con el membrete del IIAP, el plazo de respuesta y el código para consultar el estado.</p>
        <div class="letter-shell" style="max-height:520px">${constanciaHTML(r)}</div></div></div>
      <div class="stack">
        <div class="recuadro">${rotulo('Constancia para el peticionario')}<p>Se envió al correo ${esc(r.remitente.email || 'registrado')} la constancia de radicación con el número <b>${r.id}</b> y el código de verificación <b>${r.codigo}</b>, con los que puede consultar el estado de su trámite en el portal.</p></div>
        <div class="flex wrap-gap"><button class="btn btn-secondary" id="ok-print">${ICON.print}Imprimir rótulo</button><button class="btn btn-secondary" id="ok-const">${ICON.print}Imprimir constancia</button><a class="btn btn-primary" href="#/exp/${r.id}">Ver expediente</a><button class="btn btn-text" id="ok-new">Radicar otra comunicación</button></div>
      </div>
    </div></div></div>`;
  $('#ok-print').onclick = () => printHTML(stickerHTML(r));
  $('#ok-const').onclick = () => printHTML(constanciaHTML(r, { print: true }));
  $('#ok-new').onclick = () => { wiz = newWiz(); render(); };
}

// ======================================================================
// Vista: Bandeja
// ======================================================================
const FILTERS = [
  ['todos', 'Todas las entradas', (r) => r.tipo === 'E'],
  ['mios', 'Asignados a mí', (r) => r.tipo === 'E' && isOpen(r) && (r.responsable === db.user || (db.user === 'cpalacios' && r.estado === 'radicado') || (db.user === 'direccion' && r.estado === 'firma'))],
  ['abiertos', 'En trámite', (r) => isOpen(r)],
  ['porvencer', 'Por vencer', (r) => isOpen(r) && sem(r).k === 'porvencer'],
  ['vencidos', 'Vencidos', (r) => isOpen(r) && sem(r).k === 'vencido'],
  ['cerrados', 'Respondidos', (r) => r.tipo === 'E' && !isOpen(r)],
  ['salida', 'Salidas', (r) => r.tipo === 'S'],
];
function viewBandeja(main, rt) {
  const f = rt.params.f || 'abiertos';
  const q = (rt.params.q || '').toLowerCase();
  const tipo = rt.params.t || '';
  const dep = rt.params.d || '';
  const fil = FILTERS.find((x) => x[0] === f) || FILTERS[2];
  const match = (r) => (!q || [r.id, r.asunto, r.tipo === 'E' ? r.remitente.nombre : r.dest.nombre, r.codigo].join(' ').toLowerCase().includes(q))
    && (!tipo || r.clase === tipo) && (!dep || r.dependencia === dep);
  let rows = db.radicados.filter(fil[2]).filter(match);
  if (f === 'salida' || f === 'cerrados' || f === 'todos') rows.sort((a, b) => b.fecha.localeCompare(a.fecha));
  else rows.sort((a, b) => (a.vence || '9999').localeCompare(b.vence || '9999'));
  const qs = (o) => '#/bandeja?' + new URLSearchParams(Object.fromEntries(Object.entries({ f, q: rt.params.q || '', t: tipo, d: dep, ...o }).filter(([, v]) => v))).toString();

  const tableE = () => `<table class="data"><thead><tr><th>Radicado</th><th>Recibido</th><th>Remitente y asunto</th><th>Tipo</th><th>Responsable</th><th>Estado</th><th>Término</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="clickable" data-go="#/exp/${r.id}" tabindex="0"><td class="rad">${r.id}${r.prioridad !== 'Normal' ? `<div class="mt-2">${chip(r.prioridad === 'Urgente' ? 'chip-rojo nodot' : 'chip-naranja nodot', r.prioridad)}</div>` : ''}</td><td style="white-space:nowrap">${fmtShort(new Date(r.fecha))}</td>
      <td style="min-width:280px"><b>${esc(r.remitente.nombre)}</b><div class="ellipsis muted">${esc(r.asunto)}</div></td><td>${esc(CLASES[r.clase].corto)}</td>
      <td>${r.dependencia ? `${esc(depName(r.dependencia))}<div class="muted">${r.responsable ? esc(USERS[r.responsable].nombre) : ''}</div>` : '<span class="muted">Sin asignar</span>'}</td>
      <td>${estadoChip(r)}</td><td>${semChip(r)}${r.vence && isOpen(r) ? `<div class="caption mt-2">${fmtShort(r.vence)}</div>` : ''}</td></tr>`).join('')}
  </tbody></table>`;
  const tableS = () => `<table class="data"><thead><tr><th>Radicado</th><th>Fecha</th><th>Destinatario y asunto</th><th>Responde a</th><th>Firmó</th><th>Envío</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="clickable" data-go="#/exp/${r.id}" tabindex="0"><td class="rad">${r.id}</td><td style="white-space:nowrap">${fmtShort(new Date(r.fecha))}</td><td style="min-width:300px"><b>${esc(r.dest.nombre)}</b><div class="ellipsis muted">${esc(r.asunto)}</div></td>
      <td>${r.entradaId ? `<a href="#/exp/${r.entradaId}" onclick="event.stopPropagation()">${r.entradaId}</a>` : '—'}</td><td>${esc(r.firmante)}</td><td>${esc(r.canalEnvio)}</td></tr>`).join('')}
  </tbody></table>`;

  main.innerHTML = `<div class="page">
    <div class="page-head"><div><h1 class="h1">Bandeja de correspondencia</h1><p class="lead">Ordenada por fecha de vencimiento. Haga clic en una fila para abrir el expediente.</p></div>
      <div class="actions"><button class="btn btn-secondary" id="csv">Exportar CSV</button><a class="btn btn-primary" href="#/radicar">${ICON.in}Radicar entrada</a></div></div>
    <section class="card">
      <div class="tabs" role="tablist" data-tour="tabs" style="padding:0 12px">${FILTERS.map(([k, n, fn]) => `<button role="tab" aria-selected="${k === f}" class="${k === f ? 'active' : ''}" data-href="${qs({ f: k })}">${n}<span class="count">${db.radicados.filter(fn).filter(match).length}</span></button>`).join('')}</div>
      <div class="toolbar">
        <form id="bq" class="search grow" style="max-width:420px" role="search"><label class="sr-only" for="bqi">Filtrar</label><input id="bqi" style="width:100%" placeholder="Filtrar por número, remitente, asunto o código" value="${esc(rt.params.q || '')}"><button aria-label="Filtrar">${ICON.search}</button></form>
        ${f !== 'salida' ? `<label class="sr-only" for="bt">Tipo</label><select class="select" id="bt" style="width:auto"><option value="">Todos los tipos</option>${Object.entries(CLASES).map(([k, c]) => option(k, c.corto, tipo)).join('')}</select>` : ''}
        <label class="sr-only" for="bd">Dependencia</label><select class="select" id="bd" style="width:auto"><option value="">Todas las dependencias</option>${DEPS.map(([c, n]) => option(c, n, dep)).join('')}</select>
        <span class="grow"></span><span class="body-s muted">${plural(rows.length, 'registro', 'registros')}</span>
      </div>
      <div class="table-wrap" data-tour="tabla">${rows.length ? (f === 'salida' ? tableS() : tableE()) : '<div class="empty">No hay registros con estos filtros.</div>'}</div>
    </section></div>`;
  $$('[data-href]', main).forEach((b) => b.onclick = () => go(b.dataset.href));
  $$('[data-go]', main).forEach((el) => { el.onclick = () => go(el.dataset.go); el.onkeydown = (e) => { if (e.key === 'Enter') go(el.dataset.go); }; });
  $('#bq').onsubmit = (e) => { e.preventDefault(); go(qs({ q: $('#bqi').value.trim() })); };
  if ($('#bt')) $('#bt').onchange = (e) => go(qs({ t: e.target.value }));
  $('#bd').onchange = (e) => go(qs({ d: e.target.value }));
  $('#csv').onclick = () => downloadCSV(rows, `bandeja-${f}-${ymd(TODAY)}.csv`);
}

function downloadCSV(rows, name) {
  const head = ['Radicado', 'Tipo', 'Fecha', 'Clase', 'Remitente/Destinatario', 'Asunto', 'Dependencia', 'Responsable', 'Estado', 'Vence', 'Semáforo', 'Respuesta'];
  const lines = rows.map((r) => [r.id, r.tipo === 'E' ? 'Entrada' : 'Salida', fmtDT(r.fecha), r.clase ? CLASES[r.clase].nombre : '', r.tipo === 'E' ? r.remitente.nombre : r.dest.nombre, r.asunto, depName(r.dependencia), r.responsable ? USERS[r.responsable].nombre : '', r.tipo === 'E' ? estName(r.estado) : 'Enviado', r.vence || '', sem(r).txt, r.respuestaId || r.entradaId || '']);
  const csv = '\ufeff' + [head, ...lines].map((l) => l.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
  if (EMBED) {
    const txt = csv.slice(1);
    const ok = () => toast('Tabla copiada: péguela en Excel (la versión en línea no descarga archivos)');
    try { navigator.clipboard.writeText(txt).then(ok, () => toast('La versión en línea del demo no permite descargar ni copiar el CSV.')); } catch (e) { toast('La versión en línea del demo no permite descargar el CSV.'); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`Exportado ${name}`);
}

// ======================================================================
// Vista: Expediente
// ======================================================================
function viewExp(main, rt) {
  const r = byId(rt.id);
  if (!r) { main.innerHTML = `<div class="page"><div class="card empty">No existe el radicado ${esc(rt.id)}. <a href="#/bandeja">Volver a la bandeja</a></div></div>`; return; }
  if (r.tipo === 'S') return viewExpSalida(main, r);
  const c = CLASES[r.clase];
  const s = sem(r);
  const idx = estIdx(r.estado);
  const steps = `<ol class="steps" data-tour="flujo" aria-label="Etapas del trámite">${ESTADOS.map(([k, n], i) => `<li class="${i < idx || (i === idx && i === ESTADOS.length - 1) ? 'done' : i === idx ? 'current' : ''}"><div class="bar"></div><div class="txt">${n}</div></li>`).join('')}</ol>`;
  const m = r.remitente;
  const resp = r.respuestaId ? byId(r.respuestaId) : null;
  const salidas = db.radicados.filter((x) => x.tipo === 'S' && x.entradaId === r.id);

  // Término
  let termTop = '';
  const total = r.terminoDias + (r.prorroga ? r.prorroga.dias : 0);
  if (!isOpen(r)) {
    termTop = `<div class="term-top done"><div class="overline" style="color:var(--oro)">Trámite cerrado</div><div class="h2 mt-2">${esc(s.txt)}</div>${resp ? `<div class="mt-2">Respuesta ${esc(resp.id)} del ${fmtDate(new Date(resp.fecha))}</div>` : ''}${r.vence ? `<div class="body-s mt-2" style="opacity:.85">Vencía el ${fmtDate(r.vence)}</div>` : ''}</div>`;
  } else if (s.k === 'susp') {
    termTop = `<div class="term-top pause"><div class="overline">Término suspendido</div><div class="h2 mt-2">Esperando información del peticionario</div><div class="body-s mt-2">Desde el ${fmtDate(r.suspension.desde)} (art. 17, Ley 1755 de 2015). El peticionario tiene un mes para completar la solicitud.</div></div>`;
  } else if (!r.vence) {
    termTop = `<div class="term-top"><div class="overline" style="color:var(--oro)">Sin término legal</div><div class="h2 mt-2">Comunicación informativa</div></div>`;
  } else {
    const d = s.d;
    const used = Math.max(0, bizBetween(startOf(r), TODAY));
    const pct = Math.min(100, Math.round((used / Math.max(1, total)) * 100));
    const cls = s.k === 'vencido' ? 'late' : s.k === 'porvencer' ? 'warn' : '';
    termTop = `<div class="term-top ${cls}"><div class="overline" style="${cls ? '' : 'color:var(--oro)'}">${s.k === 'vencido' ? 'Término vencido' : 'Días hábiles restantes'}</div>
      <div><span class="big">${Math.abs(d)}</span> <span class="unit">${s.k === 'vencido' ? (Math.abs(d) === 1 ? 'día hábil de retraso' : 'días hábiles de retraso') : d === 0 ? 'vence hoy' : (d === 1 ? 'día hábil' : 'días hábiles')}</span></div>
      <div class="body-s">Vence el ${fmtLong(r.vence)}</div></div>
      <div style="padding:16px 24px 0"><div class="meter ${cls}"><span style="width:${pct}%"></span></div><div class="caption mt-2">${used} de ${total} días hábiles transcurridos${r.prorroga ? ` · incluye prórroga de ${r.prorroga.dias} días` : ''}</div></div>`;
  }

  // Acciones según etapa
  const A = [];
  const can = (cond, html) => { if (cond) A.push(html); };
  can(r.estado === 'radicado', '<button class="btn btn-primary btn-block" data-act="asignar">Asignar a dependencia</button>');
  can(r.estado === 'asignado', '<button class="btn btn-primary btn-block" data-act="iniciar">Iniciar trámite</button>');
  can(['asignado', 'tramite'].includes(r.estado) && !(r.suspension && !r.suspension.hasta), `<a class="btn btn-primary btn-block" href="#/salida?resp=${r.id}">Proyectar respuesta</a>`);
  can(r.estado === 'revision', '<button class="btn btn-primary btn-block" data-act="aprobar">Dar visto bueno jurídico</button><button class="btn btn-secondary btn-block" data-act="devolver">Devolver con observaciones</button>');
  can(r.estado === 'firma', '<button class="btn btn-accent btn-block" data-act="firmar">Firmar y radicar respuesta</button>');
  can(['revision', 'firma'].includes(r.estado), `<a class="btn btn-text btn-block" href="#/salida?resp=${r.id}">Editar proyecto de respuesta</a>`);
  can(r.estado === 'respondido', '<button class="btn btn-primary btn-block" data-act="archivar">Archivar en expediente (TRD)</button>');
  const legal = [];
  if (isOpen(r) && r.vence && !(r.suspension && !r.suspension.hasta)) {
    legal.push(`<button class="btn btn-secondary btn-sm" data-act="prorroga" ${r.prorroga ? 'disabled title="Ya se aplicó una prórroga"' : ''}>Prórroga (par. art. 14)</button>`);
    legal.push('<button class="btn btn-secondary btn-sm" data-act="requerir">Requerir información (art. 17)</button>');
    legal.push('<button class="btn btn-secondary btn-sm" data-act="traslado">Traslado por competencia (art. 21)</button>');
  }
  if (r.suspension && !r.suspension.hasta) legal.push('<button class="btn btn-primary btn-sm" data-act="reactivar">Registrar respuesta del peticionario y reactivar término</button>');
  if (isOpen(r) && r.estado !== 'radicado') legal.push('<button class="btn btn-text btn-sm" data-act="asignar">Reasignar</button>');

  main.innerHTML = `<div class="page">
    <div class="breadcrumb"><a href="#/inicio">Tablero</a> › <a href="#/bandeja">Bandeja</a> › ${r.id}</div>
    <div class="page-head" style="margin-bottom:24px"><div>
      <div class="flex wrap-gap"><span class="overline muted">Radicado de entrada</span>${estadoChip(r)}${semChip(r)}${r.prioridad !== 'Normal' ? chip('chip-naranja nodot', `Prioridad ${r.prioridad.toLowerCase()}`) : ''}</div>
      <h1 class="h1 mt-2">${r.id}</h1><p class="lead" style="max-width:820px">${esc(r.asunto)}</p></div>
      <div class="actions"><button class="btn btn-secondary btn-sm" id="x-sticker">${ICON.print}Rótulo</button></div></div>
    ${steps}
    <div class="grid g-main">
      <div class="stack">
        <section class="card"><div class="card-head">${rotulo('Datos del radicado')}</div><div class="card-body"><dl class="kv">
          <dt>Tipo documental</dt><dd>${esc(c.nombre)}</dd>
          <dt>Fundamento del término</dt><dd class="normal">${esc(c.norma)} · ${r.terminoDias ? plural(r.terminoDias, 'día hábil', 'días hábiles') : 'sin término'}</dd>
          <dt>Fecha y hora de radicación</dt><dd>${fmtDT(r.fecha)}</dd>
          <dt>Canal</dt><dd class="normal">${esc(r.canal)}</dd>
          <dt>Dependencia</dt><dd>${r.dependencia ? esc(depName(r.dependencia)) : 'Sin asignar'}</dd>
          <dt>Responsable</dt><dd>${r.responsable ? `${esc(USERS[r.responsable].nombre)} <span class="muted" style="font-weight:400">· ${esc(USERS[r.responsable].cargo)}</span>` : '—'}</dd>
          <dt>Clasificación TRD</dt><dd class="normal">${esc(r.trd.serie)} › ${esc(r.trd.subserie)}</dd>
          <dt>Código de verificación</dt><dd class="mono">${r.codigo}</dd>
          <dt>Resumen</dt><dd class="normal">${esc(r.descripcion)}</dd>
          ${r.prorroga ? `<dt>Prórroga</dt><dd class="normal">${plural(r.prorroga.dias, 'día hábil', 'días hábiles')} informada el ${fmtDate(r.prorroga.fecha)}. ${esc(r.prorroga.motivo)}</dd>` : ''}
          ${r.suspension ? `<dt>Requerimiento art. 17</dt><dd class="normal">${esc(r.suspension.nota)} ${r.suspension.hasta ? `Información recibida el ${fmtDate(r.suspension.hasta)}; término reactivado.` : ''}</dd>` : ''}
        </dl></div></section>

        <section class="card"><div class="card-head">${rotulo('Remitente')}</div><div class="card-body"><dl class="kv">
          <dt>Nombre</dt><dd>${esc(m.nombre)}</dd><dt>Tipo</dt><dd class="normal">${TIPOS_PERSONA[m.tipoPersona]}</dd>
          ${m.doc ? `<dt>Documento</dt><dd class="normal">${esc(m.docTipo)} ${esc(m.doc)}</dd>` : ''}${m.cargo ? `<dt>Cargo</dt><dd class="normal">${esc(m.cargo)}</dd>` : ''}
          ${m.email ? `<dt>Correo</dt><dd class="normal">${esc(m.email)}</dd>` : ''}${m.dir ? `<dt>Dirección</dt><dd class="normal">${esc(m.dir)}${m.municipio ? `, ${esc(m.municipio)}` : ''}</dd>` : ''}
          <dt>Notificación electrónica</dt><dd class="normal">${r.notifElectronica ? 'Autorizada (art. 56 CPACA)' : 'No autorizada: notificar en físico'}</dd>
        </dl></div></section>

        <section class="card"><div class="card-head">${rotulo('Documentos')}</div><div class="card-body" style="padding:0">
          <table class="data"><tbody>
            <tr class="clickable" data-doc="constancia"><td style="width:36px;color:var(--verde-iiap)">${ICON.doc}</td><td><b>Constancia de radicación</b><div class="muted">Enviada al peticionario · formato institucional</div></td><td class="num"><span class="btn btn-text btn-sm">Ver</span></td></tr>
            <tr class="clickable" data-doc="principal"><td style="width:36px;color:var(--verde-iiap)">${ICON.doc}</td><td><b>${r.web ? "Formulario web de PQRSD" : "Documento principal (digitalizado)"}</b><div class="muted">${r.web ? "Registro del portal ciudadano" : `${plural(r.folios, "folio", "folios")} · PDF`}</div></td><td class="num"><span class="btn btn-text btn-sm">Ver</span></td></tr>
            ${r.anexos.map((a) => `<tr><td style="color:var(--ink-muted)">${ICON.doc}</td><td>${esc(a)}<div class="muted">Anexo · PDF</div></td><td></td></tr>`).join('')}
            ${salidas.map((x) => `<tr class="clickable" data-go="#/exp/${x.id}"><td style="color:var(--verde-iiap)">${ICON.out}</td><td><b>${x.id}</b> · ${esc(TEMPLATES[x.plantilla] ? TEMPLATES[x.plantilla].nombre : 'Comunicación')}<div class="muted">${fmtDT(x.fecha)} · Firmó ${esc(x.firmante)}</div></td><td class="num"><span class="btn btn-text btn-sm">Abrir</span></td></tr>`).join('')}
            ${r.borrador && !resp ? `<tr class="clickable" data-doc="borrador"><td style="color:#c99c00">${ICON.doc}</td><td><b>Proyecto de respuesta</b> (borrador)<div class="muted">Proyectó ${esc(r.borrador.proyecto)}${r.borrador.reviso ? ` · Vo. Bo. ${esc(r.borrador.reviso)}` : ''}</div></td><td class="num"><span class="btn btn-text btn-sm">Ver</span></td></tr>` : ''}
          </tbody></table></div></section>

        ${(() => { const ms = (db.correos || []).filter((x) => x.radicado === r.id).sort((a, b) => b.f.localeCompare(a.f)); return `<section class="card"><div class="card-head">${rotulo('Correos enviados')}<span class="right caption">Notificaciones automáticas de este radicado</span></div><div class="card-body" style="padding:0">${ms.length ? `<table class="data"><tbody>${ms.map((x) => `<tr class="clickable" data-go="#/correos?m=${x.id}"><td style="width:36px;color:var(--verde-iiap)">${ICON.mail}</td><td><b>${esc(x.asunto)}</b><div class="muted">${x.interno ? 'Interno' : 'Al ciudadano'} · ${esc(x.para)} · ${fmtDT(x.f)}${x.real && x.real.ok ? ' · enviado por correo' : x.real && !x.interno ? ' · solo en el sistema' : ''}</div></td><td class="num"><span class="btn btn-text btn-sm">Abrir</span></td></tr>`).join('')}</tbody></table>` : `<p class="body-s muted" style="padding:16px 24px;margin:0">${r.notifElectronica === false || !r.remitente.email ? 'El remitente no autorizó la notificación por correo electrónico: se notifica en físico.' : 'Aún no hay correos para este radicado.'}</p>`}</div></section>`; })()}
        <section class="card" data-tour="traza"><div class="card-head">${rotulo('Trazabilidad')}<span class="right caption">Registro inalterable de cada actuación</span></div><div class="card-body">
          <ul class="timeline">${r.historial.slice().reverse().map((h, i) => `<li class="${i === 0 ? 'first' : ''}"><span class="dot"></span><div class="when">${fmtDT(h.f)}</div><div class="what">${esc(h.t)}</div><div class="note"><span class="muted">${esc(h.a)}</span>${h.n ? ` — ${esc(h.n)}` : ''}</div></li>`).join('')}</ul>
        </div></section>
      </div>

      <aside class="stack">
        <section class="card term-card" data-tour="termcard">${termTop}<div style="padding:16px 24px 24px">
          ${A.length ? `<div style="display:flex;flex-direction:column;gap:8px">${A.join('')}</div>` : '<p class="body-s muted" style="margin:0">No hay acciones pendientes en esta etapa.</p>'}
          ${legal.length ? `<div class="divider" style="margin:16px 0"></div><div class="overline muted mb-2">Actuaciones legales</div><div class="flex wrap-gap" style="gap:8px">${legal.join('')}</div>` : ''}
        </div></section>
        <section class="recuadro">${rotulo('Fundamento')}<p class="body-s"><b>${esc(c.nombre)}.</b> ${esc(c.nota)}</p><p class="body-s">${esc(c.norma)}. <a href="#/terminos">Ver guía de términos</a></p></section>
      </aside>
    </div></div>`;

  $('#x-sticker').onclick = () => printHTML(stickerHTML(r));
  $$('[data-go]', main).forEach((el) => el.onclick = () => go(el.dataset.go));
  $$('[data-doc]', main).forEach((el) => el.onclick = () => {
    if (el.dataset.doc === 'constancia') openModal({ title: 'Constancia de radicación', sub: r.id, wide: true, body: `<div class="letter-shell">${constanciaHTML(r)}</div>`, foot: `<button class="btn btn-secondary" id="m-pc">${ICON.print}Imprimir</button><button class="btn btn-primary" data-close>Cerrar</button>`, onMount: (m) => $('#m-pc', m).onclick = () => printHTML(constanciaHTML(r, { print: true })) });
    else if (el.dataset.doc === 'principal') openModal({ title: 'Documento principal', sub: `${r.id} · imagen digitalizada`, wide: true, body: `<div class="letter-shell">${scannedHTML(r)}</div>` });
    else openModal({ title: 'Proyecto de respuesta', sub: 'Borrador en revisión', wide: true, body: `<div class="letter-shell">${letterHTML(r.borrador)}</div>`, foot: `<a class="btn btn-secondary" href="#/salida?resp=${r.id}" data-close>Editar</a><button class="btn btn-primary" data-close>Cerrar</button>` });
  });
  $$('[data-act]', main).forEach((b) => b.onclick = () => ACTIONS[b.dataset.act](r));
}

function viewExpSalida(main, r) {
  const e = r.entradaId ? byId(r.entradaId) : null;
  main.innerHTML = `<div class="page">
    <div class="breadcrumb"><a href="#/inicio">Tablero</a> › <a href="#/bandeja?f=salida">Salidas</a> › ${r.id}</div>
    <div class="page-head"><div><div class="flex"><span class="overline muted">Radicado de salida</span>${chip('chip-verde', 'Enviado')}</div><h1 class="h1 mt-2">${r.id}</h1><p class="lead">${esc(r.asunto)}</p></div>
    <div class="actions"><button class="btn btn-secondary" id="s-st">${ICON.print}Rótulo</button><button class="btn btn-primary" id="s-pr">${ICON.print}Imprimir oficio</button></div></div>
    <div class="grid g-main">
      <div class="letter-shell">${letterHTML(r)}</div>
      <aside class="stack">
        <section class="card"><div class="card-head">${rotulo('Datos del envío')}</div><div class="card-body"><dl class="kv" style="grid-template-columns:120px 1fr">
          <dt>Fecha</dt><dd>${fmtDT(r.fecha)}</dd><dt>Destinatario</dt><dd>${esc(r.dest.nombre)}</dd><dt>Medio</dt><dd class="normal">${esc(r.canalEnvio)}</dd>
          <dt>Firmó</dt><dd class="normal">${esc(r.firmante)}</dd><dt>Proyectó</dt><dd class="normal">${esc(r.proyecto)}</dd><dt>Código</dt><dd class="mono">${r.codigo}</dd>
        </dl></div></section>
        ${e ? `<section class="card"><div class="card-head">${rotulo('Responde al radicado')}</div><div class="card-body"><a href="#/exp/${e.id}" style="font-weight:600">${e.id}</a><p class="body-s" style="margin:6px 0">${esc(e.asunto)}</p>${semChip(e)}</div></section>` : ''}
        <section class="card"><div class="card-head">${rotulo('Trazabilidad')}</div><div class="card-body"><ul class="timeline">${r.historial.slice().reverse().map((h, i) => `<li class="${i === 0 ? 'first' : ''}"><span class="dot"></span><div class="when">${fmtDT(h.f)}</div><div class="what">${esc(h.t)}</div><div class="note muted">${esc(h.a)}${h.n ? ` — ${esc(h.n)}` : ''}</div></li>`).join('')}</ul></div></section>
      </aside>
    </div></div>`;
  $('#s-st').onclick = () => printHTML(stickerHTML(r));
  $('#s-pr').onclick = () => printHTML(letterHTML(r, { print: true }));
}

// ----------------------------- Acciones -------------------------------
function commit(r, msg) { db.radicados.forEach((x) => x.historial.sort((a, b) => a.f.localeCompare(b.f))); save(); closeModal(); render(); if (msg) toast(msg); }
const ACTIONS = {
  asignar(r) {
    const usersOf = (dep) => Object.entries(USERS).filter(([, u]) => u.dep === dep);
    openModal({ title: r.estado === 'radicado' ? 'Asignar radicado' : 'Reasignar radicado', sub: `${r.id} · ${esc(r.asunto)}`,
      body: `<div class="field"><label for="m-dep">Dependencia</label><select class="select" id="m-dep">${DEPS.map(([c, n]) => option(c, `${c} · ${n}`, r.dependencia || '110')).join('')}</select></div>
        <div class="field"><label for="m-usr">Responsable</label><select class="select" id="m-usr"></select></div>
        <div class="field"><label for="m-ins">Instrucciones</label><textarea class="textarea" id="m-ins" style="min-height:80px" placeholder="Opcional"></textarea></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Asignar</button>',
      onMount: (el) => {
        const fill = () => { const dep = $('#m-dep', el).value; $('#m-usr', el).innerHTML = usersOf(dep).map(([id, u]) => option(id, `${u.nombre} – ${u.cargo}`, r.responsable)).join(''); };
        fill(); $('#m-dep', el).onchange = fill;
        $('#m-ok', el).onclick = () => {
          const reas = r.estado !== 'radicado';
          r.dependencia = $('#m-dep', el).value; r.responsable = $('#m-usr', el).value;
          if (r.estado === 'radicado') r.estado = 'asignado';
          hist(r, nowISO(), db.user, `${reas ? 'Reasignado' : 'Asignado'} a ${depName(r.dependencia)}`, `Responsable: ${USERS[r.responsable].nombre}. ${$('#m-ins', el).value}`);
          mailAsignacion(r, $('#m-ins', el).value.trim());
          commit(r, `Radicado ${reas ? 'reasignado' : 'asignado'} a ${depName(r.dependencia)}`);
        };
      } });
  },
  iniciar(r) { r.estado = 'tramite'; hist(r, nowISO(), db.user, 'Inicia trámite', ''); commit(r, 'Trámite iniciado'); },
  aprobar(r) {
    openModal({ title: 'Visto bueno jurídico', sub: `${r.id} · el proyecto pasa a firma de ${esc(r.borrador.firmante)}`, wide: true,
      body: `<div class="letter-shell" style="max-height:420px">${letterHTML(r.borrador)}</div><div class="field"><label for="m-obs">Observaciones (opcional)</label><textarea class="textarea" id="m-obs" style="min-height:70px"></textarea></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Aprobar y enviar a firma</button>',
      onMount: (el) => $('#m-ok', el).onclick = () => {
        r.borrador.reviso = `${USERS[db.user].nombre} – ${depName(USERS[db.user].dep)}`; r.estado = 'firma';
        hist(r, nowISO(), db.user, 'Visto bueno jurídico de la Secretaría General', $('#m-obs', el).value || 'Sin observaciones.');
        mailFirma(r);
        commit(r, 'Proyecto aprobado. Pasa a firma');
      } });
  },
  devolver(r) {
    openModal({ title: 'Devolver con observaciones', sub: r.id,
      body: '<div class="field"><label for="m-obs">Observaciones para quien proyectó <span class="req">*</span></label><textarea class="textarea" id="m-obs"></textarea></div>',
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Devolver</button>',
      onMount: (el) => $('#m-ok', el).onclick = () => {
        const o = $('#m-obs', el).value.trim(); if (!o) { $('#m-obs', el).classList.add('err'); return; }
        r.estado = 'tramite'; hist(r, nowISO(), db.user, 'Proyecto devuelto con observaciones', o); commit(r, 'Proyecto devuelto');
      } });
  },
  firmar(r) {
    openModal({ title: 'Firmar y radicar respuesta', sub: `Se asigna número de salida y se notifica a ${esc(r.remitente.nombre)}`, wide: true,
      body: `<div class="letter-shell" style="max-height:420px">${letterHTML(r.borrador)}</div>
        <div class="form-grid"><div class="field"><label for="m-canal">Medio de envío</label><select class="select" id="m-canal">${['Correo electrónico', 'Correo certificado', 'Entrega personal', 'Publicación en cartelera y sitio web'].map((x) => option(x, x, r.notifElectronica && r.remitente.email ? 'Correo electrónico' : r.remitente.tipoPersona === 'anonimo' ? 'Publicación en cartelera y sitio web' : 'Correo certificado')).join('')}</select></div>
        <div class="field"><label>Firma</label><label class="check" style="margin-top:8px"><input type="checkbox" id="m-ok-chk" checked><span>Firmo electrónicamente como ${esc(r.borrador.firmante)}</span></label></div></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-accent" id="m-ok">Firmar y radicar</button>',
      onMount: (el) => $('#m-ok', el).onclick = () => {
        if (!$('#m-ok-chk', el).checked) return;
        const b = r.borrador;
        const s = createSalida({ fecha: nowISO(), entrada: r, plantilla: b.plantilla, asunto: b.asunto, cuerpo: b.cuerpo, dest: b.dest, firmante: b.firmante, cargoFirmante: b.cargoFirmante, proyecto: b.proyecto, reviso: b.reviso, anexos: b.anexos, uid: db.user, canal: $('#m-canal', el).value });
        r.respuestaId = s.id; r.estado = 'respondido';
        hist(r, s.fecha, db.user, `Respuesta firmada y radicada con el No. ${s.id}`, `Notificada por ${s.canalEnvio.toLowerCase()}.`);
        commit(r, `Respuesta radicada: ${s.id}`);
      } });
  },
  archivar(r) {
    openModal({ title: 'Archivar en el expediente', sub: `${r.id} · cierre del trámite`,
      body: `<div class="field"><label for="m-serie">Serie</label><select class="select" id="m-serie">${TRD.map(([s]) => option(s, s, r.trd.serie)).join('')}</select></div>
        <div class="field"><label for="m-sub">Subserie</label><select class="select" id="m-sub"></select></div>
        <div class="recuadro">${rotulo('Expediente electrónico')}<p class="body-s">Se archivan juntos la entrada, la respuesta y los anexos, con su índice electrónico, conforme a la TRD del Instituto.</p></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Archivar</button>',
      onMount: (el) => {
        const fill = () => { const s = TRD.find((t) => t[0] === $('#m-serie', el).value)[1]; $('#m-sub', el).innerHTML = s.map((x) => option(x, x, r.trd.subserie)).join(''); };
        fill(); $('#m-serie', el).onchange = fill;
        $('#m-ok', el).onclick = () => { r.trd = { serie: $('#m-serie', el).value, subserie: $('#m-sub', el).value }; r.estado = 'archivado'; hist(r, nowISO(), db.user, 'Archivado en expediente', `TRD: ${r.trd.serie} › ${r.trd.subserie}.`); commit(r, 'Expediente archivado'); };
      } });
  },
  prorroga(r) {
    const left = bizBetween(TODAY, parseYMD(r.vence));
    const max = r.terminoDias;
    if (left < 0) { openModal({ title: 'Prórroga no disponible', body: `<div class="recuadro rojo">${rotulo('Término vencido')}<p>La prórroga debe informarse <b>antes</b> del vencimiento del término (parágrafo del art. 14, Ley 1755 de 2015). Este radicado venció el ${fmtDate(r.vence)}: responda cuanto antes.</p></div>`, foot: '<button class="btn btn-primary" data-close>Entendido</button>' }); return; }
    openModal({ title: 'Ampliar el término de respuesta', sub: `${r.id} · parágrafo del artículo 14, Ley 1755 de 2015`,
      body: `<div class="recuadro oro">${rotulo('Regla')}<p class="body-s">Antes de que venza el término, se informa al peticionario la razón de la demora y la fecha en que se responderá. El nuevo plazo no puede exceder el doble del término inicial: aquí, hasta ${plural(max, 'día hábil adicional', 'días hábiles adicionales')}.</p></div>
        <div class="field"><label for="m-dias">Días hábiles adicionales</label><input class="input" type="number" id="m-dias" min="1" max="${max}" value="${max}"><span class="hint" id="m-nueva"></span></div>
        <div class="field"><label for="m-mot">Razones de la demora <span class="req">*</span></label><textarea class="textarea" id="m-mot"></textarea></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Aplicar y enviar aviso</button>',
      onMount: (el) => {
        const calc = () => { const n = Math.min(max, Math.max(1, Number($('#m-dias', el).value) || 1)); const nv = addBiz(startOf(r), r.terminoDias + n); $('#m-nueva', el).textContent = `Nuevo vencimiento: ${fmtLong(nv)}.`; return { n, nv }; };
        calc(); $('#m-dias', el).oninput = calc;
        $('#m-ok', el).onclick = () => {
          const mot = $('#m-mot', el).value.trim(); if (!mot) { $('#m-mot', el).classList.add('err'); return; }
          const { n, nv } = calc(); const u = USERS[db.user];
          const t = tplFor('prorroga', r, { motivo: mot, nueva: ymd(nv) });
          const s = createSalida({ fecha: nowISO(), entrada: r, plantilla: 'prorroga', asunto: t.asunto, cuerpo: t.cuerpo, dest: destFrom(r), firmante: FIRMANTES[1][0], cargoFirmante: FIRMANTES[1][1], proyecto: `${u.nombre} – ${depName(u.dep)}`, uid: db.user, canal: r.remitente.email ? 'Correo electrónico' : 'Correo certificado' });
          r.prorroga = { dias: n, motivo: mot, fecha: ymd(TODAY), nuevaFecha: ymd(nv) }; r.vence = ymd(nv);
          hist(r, s.fecha, db.user, 'Prórroga del término informada al peticionario', `Nuevo vencimiento: ${fmtDate(nv)}. Aviso No. ${s.id}.`);
          commit(r, `Prórroga aplicada. Aviso ${s.id}`);
        };
      } });
  },
  requerir(r) {
    openModal({ title: 'Requerir al peticionario', sub: `${r.id} · artículo 17, Ley 1755 de 2015`,
      body: `<div class="recuadro">${rotulo('Petición incompleta')}<p class="body-s">Se requiere dentro de los 10 días siguientes a la radicación. El término para resolver se suspende y se reactiva cuando el peticionario aporte lo pedido. Si no responde en un mes, se entiende que desistió.</p></div>
        <div class="field"><label for="m-falta">Información o documentos que faltan <span class="req">*</span></label><textarea class="textarea" id="m-falta"></textarea></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Enviar requerimiento</button>',
      onMount: (el) => $('#m-ok', el).onclick = () => {
        const f = $('#m-falta', el).value.trim(); if (!f) { $('#m-falta', el).classList.add('err'); return; }
        const u = USERS[db.user]; const t = tplFor('requerimiento', r, { falta: f });
        const s = createSalida({ fecha: nowISO(), entrada: r, plantilla: 'requerimiento', asunto: t.asunto, cuerpo: t.cuerpo, dest: destFrom(r), firmante: FIRMANTES[1][0], cargoFirmante: FIRMANTES[1][1], proyecto: `${u.nombre} – ${depName(u.dep)}`, uid: db.user, canal: r.remitente.email ? 'Correo electrónico' : 'Correo certificado' });
        r.suspension = { desde: ymd(TODAY), nota: f, hasta: null };
        hist(r, s.fecha, db.user, 'Se requirió al peticionario para completar la solicitud (art. 17)', `Oficio No. ${s.id}. El término queda suspendido.`);
        commit(r, `Requerimiento enviado: ${s.id}`);
      } });
  },
  reactivar(r) {
    r.suspension.hasta = ymd(TODAY); r.reactivado = ymd(TODAY); r.prorroga = null; r.vence = computeVence(r);
    hist(r, nowISO(), db.user, 'El peticionario completó la información: se reactiva el término', `Nuevo vencimiento: ${fmtDate(r.vence)}.`);
    commit(r, `Término reactivado. Vence el ${fmtShort(r.vence)}`);
  },
  traslado(r) {
    const el5 = bizBetween(new Date(r.fecha), TODAY);
    openModal({ title: 'Trasladar por competencia', sub: `${r.id} · artículo 21, Ley 1755 de 2015`,
      body: `<div class="recuadro ${el5 > 5 ? 'rojo' : ''}">${rotulo(el5 > 5 ? 'Fuera del plazo de 5 días' : 'Plazo para trasladar')}<p class="body-s">La petición se remite a la autoridad competente dentro de los 5 días hábiles siguientes a la recepción, y se informa al peticionario. Han transcurrido ${plural(el5, 'día hábil', 'días hábiles')}.</p></div>
        <div class="field"><label for="m-ent">Autoridad competente <span class="req">*</span></label><input class="input" id="m-ent" placeholder="Ej.: la Corporación Autónoma Regional para el Desarrollo Sostenible del Chocó – CODECHOCÓ"></div>`,
      foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Trasladar e informar</button>',
      onMount: (el) => $('#m-ok', el).onclick = () => {
        const ent = $('#m-ent', el).value.trim(); if (!ent) { $('#m-ent', el).classList.add('err'); return; }
        const u = USERS[db.user]; const t = tplFor('traslado', r, { entidad: ent });
        const s = createSalida({ fecha: nowISO(), entrada: r, plantilla: 'traslado', asunto: t.asunto, cuerpo: t.cuerpo, dest: destFrom(r), firmante: FIRMANTES[1][0], cargoFirmante: FIRMANTES[1][1], proyecto: `${u.nombre} – ${depName(u.dep)}`, uid: db.user, canal: r.remitente.email ? 'Correo electrónico' : 'Correo certificado' });
        r.respuestaId = s.id; r.cierre = 'traslado'; r.estado = 'respondido';
        hist(r, s.fecha, db.user, `Trasladado por competencia (art. 21) a ${ent}`, `Oficio de traslado No. ${s.id}. Se informó al peticionario.`);
        commit(r, `Traslado radicado: ${s.id}`);
      } });
  },
};

// ======================================================================
// Vista: Radicar salida (redacción del oficio)
// ======================================================================
let comp = null;
function viewSalida(main, rt) {
  const r = rt.params.resp ? byId(rt.params.resp) : null;
  const u = USERS[db.user];
  const key = r ? r.id : '_libre';
  if (!comp || comp.key !== key) {
    if (r && r.borrador) comp = { key, ...JSON.parse(JSON.stringify(r.borrador)) };
    else {
      const p = defaultTemplate(r); const t = tplFor(p, r);
      comp = { key, plantilla: p, asunto: t.asunto, cuerpo: t.cuerpo, dest: r ? destFrom(r) : { nombre: '', cargo: '', direccion: '', ciudad: '', email: '' }, firmante: FIRMANTES[0][0], cargoFirmante: FIRMANTES[0][1], proyecto: `${u.nombre} – ${depName(u.dep)}`, reviso: '', anexos: '' };
    }
  }
  const c = comp;
  main.innerHTML = `<div class="page">
    <div class="breadcrumb"><a href="#/inicio">Tablero</a> › ${r ? `<a href="#/exp/${r.id}">${r.id}</a> › Proyectar respuesta` : 'Radicar salida'}</div>
    <div class="page-head"><div><h1 class="h1">${r ? 'Proyectar respuesta' : 'Radicación de salida'}</h1><p class="lead">${r ? `Respuesta al radicado <a href="#/exp/${r.id}">${r.id}</a> · ${esc(r.remitente.nombre)} · ${semChip(r)}` : 'Redacte la comunicación con el membrete del IIAP. El número de salida se asigna al firmar.'}</p></div></div>
    <div class="grid" style="grid-template-columns:minmax(0,440px) minmax(0,1fr);align-items:start" data-tour="composer">
      <section class="card card-pad stack" style="padding:24px">
        <div class="field"><label for="c-tpl">Plantilla</label><select class="select" id="c-tpl">${Object.entries(TEMPLATES).filter(([k]) => r || k === 'general').map(([k, t]) => option(k, t.nombre, c.plantilla)).join('')}</select><span class="hint">Las plantillas incluyen las fórmulas legales. Cambiarla reemplaza el texto.</span></div>
        <fieldset style="border:0;padding:8px 0 0;margin:0"><legend class="label mb-2" style="float:left;width:100%">Destinatario</legend><div class="stack" style="gap:8px">
          <input class="input" data-c="dest.nombre" placeholder="Nombre o entidad *" value="${esc(c.dest.nombre)}">
          <input class="input" data-c="dest.cargo" placeholder="Cargo (opcional)" value="${esc(c.dest.cargo)}">
          <input class="input" data-c="dest.direccion" placeholder="Dirección" value="${esc(c.dest.direccion)}">
          <div class="flex"><input class="input" data-c="dest.ciudad" placeholder="Ciudad" value="${esc(c.dest.ciudad)}"><input class="input" data-c="dest.email" placeholder="Correo" value="${esc(c.dest.email)}"></div>
        </div></fieldset>
        <div class="field"><label for="c-asunto">Asunto</label><input class="input" id="c-asunto" data-c="asunto" value="${esc(c.asunto)}"></div>
        <div class="field"><label for="c-cuerpo">Texto de la comunicación</label><textarea class="textarea" id="c-cuerpo" data-c="cuerpo" style="min-height:300px;font-size:14px;line-height:21px">${esc(c.cuerpo)}</textarea><span class="hint">Los textos entre [corchetes] se resaltan en amarillo hasta que los reemplace.</span></div>
        <div class="field"><label for="c-firm">Firma</label><select class="select" id="c-firm">${FIRMANTES.map(([n]) => option(n, n, c.firmante)).join('')}</select></div>
        <div class="field"><label for="c-anx">Anexos</label><input class="input" id="c-anx" data-c="anexos" value="${esc(c.anexos)}"></div>
        <div class="field"><label>Proyectó</label><div class="body-s">${esc(c.proyecto)}</div></div>
        <div id="c-warn"></div>
        <div class="flex wrap-gap">${r ? `<button class="btn btn-primary" id="c-send">Enviar a revisión jurídica</button>` : '<button class="btn btn-accent" id="c-firmar">Firmar y radicar salida</button>'}<button class="btn btn-secondary" id="c-print">${ICON.print}Imprimir borrador</button></div>
      </section>
      <div class="letter-shell" id="c-prev" style="position:sticky;top:12px">${letterHTML(c)}</div>
    </div></div>`;
  const prev = () => { $('#c-prev').innerHTML = letterHTML(c); const n = (c.cuerpo.match(/\[[^\]]+\]/g) || []).length; $('#c-warn').innerHTML = n ? `<div class="recuadro oro">${rotulo('Pendiente')}<p class="body-s">Quedan ${plural(n, 'campo', 'campos')} entre corchetes por completar.</p></div>` : ''; };
  prev();
  $$('[data-c]', main).forEach((el) => el.oninput = () => { const k = el.dataset.c; if (k.startsWith('dest.')) c.dest[k.slice(5)] = el.value; else c[k] = el.value; prev(); });
  $('#c-tpl').onchange = (e) => { const t = tplFor(e.target.value, r); c.plantilla = e.target.value; c.asunto = t.asunto; c.cuerpo = t.cuerpo; viewSalida(main, rt); };
  $('#c-firm').onchange = (e) => { const f = FIRMANTES.find((x) => x[0] === e.target.value); c.firmante = f[0]; c.cargoFirmante = f[1]; prev(); };
  $('#c-print').onclick = () => printHTML(letterHTML(c, { print: true }));
  if ($('#c-send')) $('#c-send').onclick = () => {
    if ((c.cuerpo.match(/\[[^\]]+\]/g) || []).length) { toast('Complete los campos entre corchetes antes de enviar'); $('#c-cuerpo').focus(); return; }
    const { key: _k, ...b } = c; r.borrador = b; r.borrador.reviso = '';
    r.estado = 'revision';
    hist(r, nowISO(), db.user, 'Proyecto de respuesta enviado a revisión jurídica', `Plantilla: ${TEMPLATES[c.plantilla].nombre}.`);
    save(); comp = null; go(`#/exp/${r.id}`); toast('Proyecto enviado a revisión jurídica');
  };
  if ($('#c-firmar')) $('#c-firmar').onclick = () => {
    if (!c.dest.nombre.trim()) { toast('Escriba el destinatario'); return; }
    if ((c.cuerpo.match(/\[[^\]]+\]/g) || []).length) { toast('Complete los campos entre corchetes antes de firmar'); $('#c-cuerpo').focus(); return; }
    const s = createSalida({ fecha: nowISO(), entrada: null, plantilla: c.plantilla, asunto: c.asunto, cuerpo: c.cuerpo, dest: { ...c.dest }, firmante: c.firmante, cargoFirmante: c.cargoFirmante, proyecto: c.proyecto, anexos: c.anexos, uid: db.user, canal: c.dest.email ? 'Correo electrónico' : 'Correo certificado' });
    save(); comp = null; go(`#/exp/${s.id}`); toast(`Salida radicada: ${s.id}`);
  };
}

// ======================================================================
// Vista: Dependencias y mapa de procesos
// ======================================================================
/* Normas del Plan de Control de Requisitos Legales que rigen la correspondencia y las PQRSD. */
const NORMAS = [
  ['Constitución Política, art. 23', 'Derecho fundamental de petición', 'Asamblea Nacional Constituyente', 'Todos los procesos'],
  ['Ley 1437 de 2011', 'Código de Procedimiento Administrativo y de lo Contencioso Administrativo', 'Congreso de la República', 'Todos los procesos'],
  ['Ley 1755 de 2015', 'Regula el derecho de petición: alcances, plazos de respuesta y procedimiento', 'Congreso de la República', 'Secretaría General'],
  ['Decreto 1166 de 2016', 'Presentación, tratamiento y radicación de peticiones verbales', 'Presidencia de la República', 'Secretaría General'],
  ['Ley 1474 de 2011', 'Estatuto anticorrupción: dependencia de quejas y reclamos e informe de PQRS', 'Congreso de la República', 'Todos los procesos'],
  ['Decreto 648 de 2017, art. 2.2.21.4.9', 'Control Interno verifica las PQRS recibidas y atendidas, y la calidad de las respuestas', 'Función Pública', 'Control Interno'],
  ['Ley 1712 de 2014', 'Transparencia y acceso a la información pública', 'Congreso de la República', 'Todos los procesos'],
  ['Ley 1581 de 2012 y Decreto 1377 de 2013', 'Protección de datos personales y autorización del titular', 'Congreso · Presidencia', 'Todos los empleados'],
  ['Decreto 019 de 2012', 'Supresión de trámites innecesarios', 'Presidencia de la República', 'Todos los procesos'],
  ['Ley 594 de 2000', 'Ley General de Archivos', 'Congreso de la República', 'Archivo'],
  ['Decreto 2609 de 2012', 'Gestión documental en entidades públicas y privadas', 'Presidencia de la República', 'Archivo'],
  ['Decreto 1081 de 2015', 'Registro y archivo de documentos electrónicos', 'Presidencia de la República', 'Archivo'],
  ['Acuerdo 005 de 2013', 'Clasificación, ordenación y descripción de archivos', 'Archivo General de la Nación', 'Archivo'],
  ['Acuerdo 003 de 2015', 'Gestión de documentos electrónicos', 'Archivo General de la Nación', 'Archivo'],
  ['Circular 003 de 2015', 'Elaboración de Tablas de Retención Documental', 'Archivo General de la Nación', 'Archivo'],
  ['Acuerdo 004 de 2019', 'Elaboración, aprobación y convalidación de TRD y TVD', 'Archivo General de la Nación', 'Archivo'],
  ['Acuerdo 001 de 2024', 'Acuerdo Único de la Función Archivística', 'Archivo General de la Nación', 'Archivo'],
];
function viewDependencias(main) {
  const E = db.radicados.filter((r) => r.tipo === 'E');
  const cnt = (c) => { const L = E.filter((r) => r.dependencia === c); return { open: L.filter(isOpen).length, venc: L.filter((r) => isOpen(r) && sem(r).k === 'vencido').length, pv: L.filter((r) => isOpen(r) && sem(r).k === 'porvencer').length }; };
  const depRow = (c) => { const k = cnt(c); return `<li><a href="#/bandeja?f=abiertos&d=${c}"><span class="cod">${c}</span><span>${esc(depName(c))}<span class="sub">${esc(depSub(c))}</span></span><span>${k.venc ? chip('chip-rojo nodot', k.venc) : k.pv ? chip('chip-oro nodot', k.pv) : ''} ${k.open ? chip('chip-gris nodot', `${k.open} ${k.open === 1 ? "abierto" : "abiertos"}`) : '<span class="caption">Al día</span>'}</span></a></li>`; };
  main.innerHTML = `<div class="page">
    <div class="page-head"><div><h1 class="h1">Dependencias y mapa de procesos</h1><p class="lead">Estructura tomada del Plan de Control de Requisitos Legales del IIAP. Cada dependencia muestra sus radicados abiertos; un clic abre su bandeja.</p></div>
      <div class="actions"><span class="chip chip-rojo nodot">Vencidos</span><span class="chip chip-oro nodot">Por vencer</span><span class="chip chip-gris nodot">Abiertos</span></div></div>
    <div class="mapa" data-tour="mapa">
      <div class="lado"><span>Ciudadanía, comunidades y partes interesadas</span></div>
      <div class="bandas">${PROCESOS.map((m) => `<section class="banda ${m.k}"><div class="banda-head"><span class="overline">${esc(m.macro)}</span><span class="desc">${esc(m.desc)}</span></div>
        <div class="banda-body">${m.procs.map((p) => `<div class="proc"><div class="proc-head"><span class="proc-num">${p.n}</span><span class="proc-name">${esc(p.nombre)}</span></div><ul>${p.deps.map(depRow).join('')}</ul></div>`).join('')}</div></section>`).join('')}</div>
      <div class="lado der"><span>Respuesta oportuna y de fondo</span></div>
    </div>
    <section class="card mt-8"><div class="card-head">${rotulo('Marco normativo de la correspondencia y las PQRSD')}<span class="right norma-src">Fuente: Plan de Control de Requisitos Legales (MGC)</span></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Norma</th><th>Tema</th><th>Entidad que emite</th><th>Responsable en el IIAP</th></tr></thead>
      <tbody>${NORMAS.map(([n, t, e, r]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(t)}</td><td class="muted">${esc(e)}</td><td>${esc(r)}</td></tr>`).join('')}</tbody></table></div></section>
    <div class="recuadro mt-6">${rotulo('Por validar')}<p class="body-s">Los códigos de dependencia (100, 110, 310…) son una propuesta para numerar radicados y armar la TRD. El proceso 2 no aparece en la matriz; confirme el mapa de procesos vigente con Calidad y Planeación.</p></div>
  </div>`;
}

// ======================================================================
// Vista: Términos legales
// ======================================================================
function viewTerminos(main, rt) {
  const clase = rt.params.c || 'peticion_general';
  const fecha = rt.params.d || ymd(TODAY);
  const dias = Number(rt.params.n || termOf(clase));
  const v = dias ? addBiz(parseYMD(fecha), dias) : null;
  const hol = v ? skippedHolidays(parseYMD(fecha), v) : [];
  const y = TODAY.getFullYear();
  const listHol = (yy) => Array.from(holidays(yy).entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([d, n]) => `<li>${cap(fmtLong(d)).replace(` de ${yy}`, '')} · ${esc(n)}</li>`).join('');
  main.innerHTML = `<div class="page">
    <div class="page-head"><div><h1 class="h1">Términos legales</h1><p class="lead">Guía de términos para responder y calculadora de vencimientos en días hábiles. Los términos se cuentan a partir del día siguiente a la radicación.</p></div></div>
    <div class="grid g-main">
      <section class="card" data-tour="guia"><div class="card-head">${rotulo('Guía de términos de respuesta')}</div><div class="table-wrap"><table class="data">
        <thead><tr><th>Tipo</th><th class="num">Días hábiles</th><th>Fundamento</th><th>Nota</th></tr></thead>
        <tbody>${Object.entries(CLASES).map(([, c]) => `<tr><td><b>${esc(c.nombre)}</b></td><td class="num" style="font-size:17px;font-weight:600">${c.dias ? c.dias : c.dias === 0 ? '—' : 'Variable'}</td><td>${esc(c.norma)}</td><td class="muted">${esc(c.nota)}</td></tr>`).join('')}</tbody></table></div>
        <div class="card-body stack" style="border-top:1px solid var(--line)">
          <div class="recuadro oro">${rotulo('Prórroga')}<p class="body-s">Cuando no sea posible responder a tiempo, se informa al peticionario <b>antes del vencimiento</b> la razón de la demora y la fecha de respuesta, que no puede exceder el doble del término inicial (parágrafo del art. 14).</p></div>
          <div class="recuadro">${rotulo('Peticiones incompletas')}<p class="body-s">Se requiere al peticionario dentro de los 10 días siguientes para que complete la solicitud en un mes; el término se reactiva cuando aporte lo pedido. Si no responde, se decreta el desistimiento tácito (art. 17).</p></div>
          <div class="recuadro">${rotulo('Falta de competencia')}<p class="body-s">Se remite a la autoridad competente dentro de los 5 días hábiles siguientes a la recepción y se informa al peticionario (art. 21).</p></div>
          <div class="recuadro rojo">${rotulo('Atención prioritaria')}<p class="body-s">Peticiones para el reconocimiento de un derecho fundamental cuando se pueda causar un perjuicio irremediable, y las de periodistas en ejercicio de su actividad, se tramitan de manera preferente (art. 20).</p></div>
        </div></section>
      <aside class="stack">
        <section class="card" data-tour="calc"><div class="card-head">${rotulo('Calculadora de vencimiento')}</div><div class="card-body stack" style="gap:12px">
          <div class="field"><label for="t-c">Tipo</label><select class="select" id="t-c">${Object.entries(CLASES).filter(([, c]) => c.dias !== 0).map(([k, c]) => option(k, c.corto, clase)).join('')}</select></div>
          <div class="field"><label for="t-d">Fecha de radicación</label><input class="input" type="date" id="t-d" value="${fecha}"></div>
          <div class="field"><label for="t-n">Días hábiles</label><input class="input" type="number" min="1" max="90" id="t-n" value="${dias}"></div>
          ${v ? `<div class="recuadro oro">${rotulo('Vence el')}<p style="font-size:20px;line-height:26px"><b>${cap(fmtLong(v))}</b></p>${hol.length ? `<p class="body-s">Festivos descontados: ${hol.map(([d, n]) => `${fmtShort(d)} (${esc(n)})`).join(', ')}.</p>` : '<p class="body-s">Sin festivos en el periodo.</p>'}</div>` : ''}
        </div></section>
        <section class="card"><div class="card-head">${rotulo(`Festivos ${y} y ${y + 1}`)}</div><div class="card-body"><h3 class="h3 mb-2">${y}</h3><ul class="hol-list">${listHol(y)}</ul><h3 class="h3 mb-2 mt-6">${y + 1}</h3><ul class="hol-list">${listHol(y + 1)}</ul><p class="caption mt-4">Calculados con la Ley 51 de 1983 (traslado al lunes) y el calendario de Semana Santa.</p></div></section>
      </aside>
    </div></div>`;
  const upd = (o) => go('#/terminos?' + new URLSearchParams({ c: clase, d: fecha, n: dias, ...o }).toString());
  $('#t-c').onchange = (e) => upd({ c: e.target.value, n: termOf(e.target.value) });
  $('#t-d').onchange = (e) => e.target.value && upd({ d: e.target.value });
  $('#t-n').onchange = (e) => upd({ n: Math.max(1, Number(e.target.value) || 1) });
}

// ======================================================================
// Vista: Reportes
// ======================================================================
function viewReportes(main, rt) {
  const p = rt.params.p || 'trim';
  const PER = { mes: `Mes de ${MESES[TODAY.getMonth()]}`, trim: `Trimestre ${Math.floor(TODAY.getMonth() / 3) + 1} de ${TODAY.getFullYear()}`, anio: `Año ${TODAY.getFullYear()}`, todo: 'Todo el periodo' };
  const E = db.radicados.filter((r) => r.tipo === 'E' && inPeriod(r.fecha, p));
  const rowsT = Object.entries(CLASES).map(([k, c]) => {
    const L = E.filter((r) => r.clase === k);
    const closed = L.filter((r) => !isOpen(r));
    const ok = closed.filter((r) => sem(r).k === 'ok').length;
    const late = closed.filter((r) => sem(r).k === 'tarde').length;
    const open = L.filter(isOpen);
    const venc = open.filter((r) => sem(r).k === 'vencido').length;
    const times = closed.map((r) => { const rd = respDate(r); return rd ? bizBetween(new Date(r.fecha), rd) : null; }).filter((x) => x != null);
    const avg = times.length ? (times.reduce((a, b) => a + b, 0) / times.length) : null;
    return { k, c, n: L.length, ok, late, open: open.length, venc, avg };
  }).filter((x) => x.n);
  const tot = rowsT.reduce((a, x) => ({ n: a.n + x.n, ok: a.ok + x.ok, late: a.late + x.late, open: a.open + x.open, venc: a.venc + x.venc }), { n: 0, ok: 0, late: 0, open: 0, venc: 0 });
  const cumpl = tot.ok + tot.late ? Math.round((tot.ok / (tot.ok + tot.late)) * 100) : 100;
  const byDep = DEPS.map(([cod, n]) => { const L = E.filter((r) => r.dependencia === cod); return { n, total: L.length, open: L.filter(isOpen).length, venc: L.filter((r) => isOpen(r) && sem(r).k === 'vencido').length, ok: L.filter((r) => sem(r).k === 'ok').length }; }).filter((x) => x.total);
  const canal = {}; E.forEach((r) => { canal[r.canal] = (canal[r.canal] || 0) + 1; });
  const maxC = Math.max(1, ...Object.values(canal));
  const fmt1 = (x) => x == null ? '—' : x.toFixed(1).replace('.', ',');

  main.innerHTML = `<div class="page">
    <div class="page-head"><div><h1 class="h1">Informe de PQRSD</h1><p class="lead">Seguimiento a la atención de peticiones, quejas, reclamos, sugerencias y denuncias, para el informe semestral de Control Interno (Ley 1474 de 2011, art. 76) y la publicación de transparencia (Ley 1712 de 2014).</p></div>
      <div class="actions"><label class="sr-only" for="r-p">Periodo</label><select class="select" id="r-p" style="width:auto">${Object.entries(PER).map(([k, n]) => option(k, n, p)).join('')}</select><button class="btn btn-secondary" id="r-csv">Exportar CSV</button><button class="btn btn-primary" id="r-print">${ICON.print}Imprimir</button></div></div>
    <div class="grid g-5" data-tour="rep-kpi">
      <div class="card kpi" style="--bar:var(--verde-iiap)"><div class="overline muted">Recibidas</div><div class="val">${tot.n}</div><div class="foot">${esc(PER[p])}</div></div>
      <div class="card kpi" style="--bar:var(--esmeralda)"><div class="overline muted">A tiempo</div><div class="val">${tot.ok}</div><div class="foot">Respondidas dentro del término</div></div>
      <div class="card kpi" style="--bar:var(--naranja)"><div class="overline muted">Fuera de término</div><div class="val">${tot.late}</div><div class="foot">Respondidas tarde</div></div>
      <div class="card kpi" style="--bar:var(--oro)"><div class="overline muted">En trámite</div><div class="val">${tot.open}</div><div class="foot">${plural(tot.venc, 'vencida', 'vencidas')}</div></div>
      <div class="card kpi" style="--bar:var(--verde-selva)"><div class="overline muted">Cumplimiento</div><div class="val">${cumpl}%</div><div class="foot">Sobre las respondidas</div></div>
    </div>
    <section class="card mt-8"><div class="card-head">${rotulo('Por tipo de solicitud')}</div><div class="table-wrap"><table class="data">
      <thead><tr><th>Tipo</th><th class="num">Recibidas</th><th class="num">A tiempo</th><th class="num">Fuera de término</th><th class="num">En trámite</th><th class="num">Vencidas</th><th class="num">Promedio de respuesta (días hábiles)</th><th class="num">Término</th></tr></thead>
      <tbody>${rowsT.map((x) => `<tr><td><b>${esc(x.c.nombre)}</b></td><td class="num">${x.n}</td><td class="num">${x.ok}</td><td class="num">${x.late}</td><td class="num">${x.open}</td><td class="num">${x.venc ? `<span class="chip chip-rojo nodot">${x.venc}</span>` : 0}</td><td class="num">${fmt1(x.avg)}</td><td class="num">${x.c.dias || '—'}</td></tr>`).join('')}
      <tr><td><b>Total</b></td><td class="num"><b>${tot.n}</b></td><td class="num"><b>${tot.ok}</b></td><td class="num"><b>${tot.late}</b></td><td class="num"><b>${tot.open}</b></td><td class="num"><b>${tot.venc}</b></td><td></td><td></td></tr></tbody></table></div></section>
    <div class="grid g-2 mt-8">
      <section class="card"><div class="card-head">${rotulo('Por dependencia')}</div><div class="table-wrap"><table class="data"><thead><tr><th>Dependencia</th><th class="num">Asignadas</th><th class="num">Abiertas</th><th class="num">Vencidas</th><th class="num">A tiempo</th></tr></thead>
        <tbody>${byDep.map((x) => `<tr><td>${esc(x.n)}</td><td class="num">${x.total}</td><td class="num">${x.open}</td><td class="num">${x.venc}</td><td class="num">${x.ok}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-head">${rotulo('Por canal de recepción')}</div><div class="card-body"><div class="bars">${Object.entries(canal).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="bar-row" style="grid-template-columns:220px 1fr 36px"><span>${esc(k)}</span><div class="track"><div class="fill" style="width:${(n / maxC) * 100}%"></div></div><span class="n">${n}</span></div>`).join('')}</div></div></section>
    </div></div>`;
  $('#r-p').onchange = (e) => go(`#/reportes?p=${e.target.value}`);
  $('#r-csv').onclick = () => downloadCSV(E, `informe-pqrsd-${p}-${ymd(TODAY)}.csv`);
  $('#r-print').onclick = () => doPrint();
}

// ======================================================================
// Vista: Consulta ciudadana
// ======================================================================
function publicStatus(r) {
  if (r.cierre === 'traslado') return ['Su solicitud fue trasladada', 'El asunto corresponde a otra autoridad. Remitimos su petición a la entidad competente y le enviamos una comunicación con los detalles.'];
  if (!isOpen(r)) return ['Le enviamos una respuesta', 'Su solicitud fue resuelta. Puede descargar la respuesta oficial en esta página. También la enviamos al medio de notificación que usted indicó.'];
  if (r.suspension && !r.suspension.hasta) return ['Necesitamos información adicional', 'Le enviamos una comunicación pidiendo información para poder responder de fondo. El plazo para responder se reanuda cuando la recibamos. Tiene un mes para enviarla.'];
  if (['revision', 'firma'].includes(r.estado)) return ['Estamos preparando su respuesta', 'La dependencia responsable elaboró la respuesta y está en revisión y firma. Se la enviaremos pronto.'];
  if (r.estado === 'radicado') return ['Recibimos su solicitud', 'Su comunicación fue radicada y será asignada a la dependencia competente.'];
  return ['Su solicitud está en trámite', 'La dependencia competente está estudiando su solicitud para darle una respuesta de fondo.'];
}
function viewConsulta(main, rt) {
  const r = rt.params.n ? byId(rt.params.n.trim().toUpperCase()) : null;
  const ok = r && r.tipo === 'E' && (rt.params.c || '').trim().toUpperCase() === r.codigo;
  const tried = !!rt.params.n;
  const examples = [db.ref.consulta, db.ref.prorroga, db.ref.trasladada, db.ref.suspendida].map(byId).filter(Boolean);
  let result = '';
  if (ok) {
    const [t, d] = publicStatus(r);
    const resp = r.respuestaId ? byId(r.respuestaId) : null;
    const pub = r.historial.filter((h) => /Radicado de entrada|Asignado|Prórroga|requirió|reactiva|Respuesta|Trasladado/.test(h.t)).map((h) => ({ f: h.f, t: h.t.replace(/^Asignado a .*/, 'Asignada a la dependencia competente').replace(/^Radicado de entrada$/, 'Solicitud radicada').replace(/ con el No\. .*/, '') }));
    result = `<section class="card status-card mt-8" data-tour="estado">
      <div class="status-head"><div class="overline muted">Radicado ${r.id}</div><div class="status-title">${t}</div><p style="margin:0;max-width:760px">${d}</p>
      ${isOpen(r) && r.vence && !(r.suspension && !r.suspension.hasta) ? `<div class="recuadro oro mt-4" style="display:inline-block">${rotulo('Fecha máxima de respuesta')}<p><b>${cap(fmtLong(r.vence))}</b></p></div>` : ''}
      ${resp ? `<div class="mt-4"><button class="btn btn-primary" id="p-resp">${ICON.doc}Ver respuesta oficial ${resp.id}</button></div>` : ''}</div>
      <div class="card-body grid g-2" style="align-items:start">
        <dl class="kv" style="grid-template-columns:150px 1fr"><dt>Tipo de solicitud</dt><dd>${esc(CLASES[r.clase].nombre)}</dd><dt>Asunto</dt><dd class="normal">${esc(r.asunto)}</dd><dt>Recibida</dt><dd class="normal">${fmtDT(r.fecha)}</dd><dt>Canal</dt><dd class="normal">${esc(r.canal)}</dd></dl>
        <ul class="timeline">${pub.reverse().map((h, i) => `<li class="${i === 0 ? 'first' : ''}"><span class="dot"></span><div class="when">${fmtDT(h.f)}</div><div class="what">${esc(h.t)}</div></li>`).join('')}</ul>
      </div></section>`;
  } else if (tried) {
    result = `<div class="recuadro rojo mt-8">${rotulo('No encontramos la solicitud')}<p>Verifique el número de radicado y el código de verificación que aparecen en su constancia de radicación.</p></div>`;
  }
  main.innerHTML = `<div class="page">
    <div class="portal-hero" data-tour="portal"><div class="in">
      <div><div class="overline" style="color:var(--oro)">Portal ciudadano · Ventanilla Única</div><div class="display mt-4">Consulte el estado de su <span>solicitud</span></div><p class="lead" style="color:#e3f0e9;margin-top:16px">Ingrese el número de radicado y el código de verificación de su constancia. No necesita crear una cuenta.</p></div>
      <form class="portal-form stack" id="pform" style="gap:16px">
        <div class="field"><label for="p-n">Número de radicado</label><input class="input" id="p-n" placeholder="Ej.: ${examples[0] ? examples[0].id : '2026-E-001900'}" value="${esc(rt.params.n || '')}"></div>
        <div class="field"><label for="p-c">Código de verificación</label><input class="input" id="p-c" placeholder="5 caracteres" value="${esc(rt.params.c || '')}" style="text-transform:uppercase"></div>
        <button class="btn btn-primary btn-block">Consultar</button>
        <div class="caption" style="color:#e3f0e9">¿Primera vez? <a href="#ciudadano" style="color:#fff">Radique su solicitud en línea</a>, desde el celular o el computador.</div>
      </form></div><div class="greca-band" aria-hidden="true"></div></div>
    ${result}
    <div class="recuadro mt-8">${rotulo('Para la demostración')}<p class="body-s">Pruebe con estos radicados de ejemplo: ${examples.map((e) => `<a href="#/consulta?n=${e.id}&c=${e.codigo}">${e.id} (código ${e.codigo})</a>`).join(' · ')}.</p></div>
  </div>`;
  $('#pform').onsubmit = (e) => { e.preventDefault(); go(`#/consulta?n=${encodeURIComponent($('#p-n').value.trim())}&c=${encodeURIComponent($('#p-c').value.trim())}`); };
  if ($('#p-resp')) $('#p-resp').onclick = () => { const s = byId(r.respuestaId); openModal({ title: `Respuesta ${s.id}`, wide: true, body: `<div class="letter-shell">${letterHTML(s)}</div>`, foot: `<button class="btn btn-secondary" id="p-pr">${ICON.print}Imprimir</button><button class="btn btn-primary" data-close>Cerrar</button>`, onMount: (el) => $('#p-pr', el).onclick = () => printHTML(letterHTML(s, { print: true })) }); };
}

// ======================================================================
// Correos automáticos del sistema
// ======================================================================
const MAIL_FROM = 'Ventanilla Única IIAP <ventanillaunica@iiap.org.co>';
const MAIL_SYS = 'Notificaciones Ventanilla Única <notificaciones@iiap.org.co>';
const userMail = (uid) => `${uid}@iiap.org.co`;
const hhmm = (iso) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const FIRMA_VU = 'Ventanilla Única – Archivo y Correspondencia\nInstituto de Investigaciones Ambientales del Pacífico – IIAP\nCra 7 N° 29-57, B/ César Conto, Quibdó, Chocó · www.iiap.org.co';

function mail(o) {
  if (!db.correos) db.correos = [];
  const m = {
    id: `M${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, f: o.f || nowISO(), de: o.interno ? MAIL_SYS : MAIL_FROM,
    para: o.para, paraNombre: o.paraNombre || '', asunto: o.asunto, cuerpo: o.cuerpo, radicado: o.radicado, adjuntos: o.adjuntos || [], interno: !!o.interno, real: null,
  };
  db.correos.push(m);
  const e = byId(o.radicado);
  if (!m.interno && isShared(e)) SB.outbox.add(m.id);
  return m;
}
function mailAcuse(r) {
  const m = r.remitente; const c = CLASES[r.clase];
  return mail({ f: r.fecha, para: m.email, paraNombre: m.nombre, radicado: r.id, adjuntos: [{ tipo: 'constancia', id: r.id, n: `Constancia de radicación ${r.id}.pdf` }],
    asunto: `Acuse de radicación ${r.id} – IIAP`,
    cuerpo: `${SALUDO(m)}\n\nEl Instituto de Investigaciones Ambientales del Pacífico – IIAP recibió su solicitud «${c.corto}» el ${fmtDate(new Date(r.fecha))} a las ${hhmm(r.fecha)}, por el canal «${r.canal}».\n\nNúmero de radicado: ${r.id}\nCódigo de verificación: ${r.codigo}\nAsunto: ${r.asunto}\n${r.vence ? `Fecha máxima de respuesta: ${fmtLong(r.vence)} (${plural(r.terminoDias, 'día hábil', 'días hábiles')}, ${c.norma})\n` : ''}\nCon el número de radicado y el código de verificación puede consultar el estado de su solicitud en el portal ciudadano, sin crear una cuenta. Adjuntamos la constancia de radicación.\n\nRecibe este mensaje porque autorizó la notificación por correo electrónico (art. 56 de la Ley 1437 de 2011). No responda a este correo: para aportar información, cite el número de radicado.\n\n${FIRMA_VU}` });
}
function mailAsignacion(r, ins) {
  if (!r.responsable || !USERS[r.responsable]) return null;
  const u = USERS[r.responsable];
  return mail({ interno: true, para: userMail(r.responsable), paraNombre: u.nombre, radicado: r.id,
    asunto: `Se le asignó el radicado ${r.id}${r.vence ? ` · vence el ${fmtShort(r.vence)}` : ''}`,
    cuerpo: `${u.nombre}:\n\nSe le asignó para trámite el radicado ${r.id}.\n\nTipo: ${CLASES[r.clase].nombre}\nRemitente: ${r.remitente.nombre}\nAsunto: ${r.asunto}\nDependencia: ${depName(r.dependencia)}\n${r.vence ? `Vence: ${fmtLong(r.vence)} (${CLASES[r.clase].norma})\n` : ''}${ins ? `\nInstrucciones: ${ins}\n` : ''}\nIngrese a la Ventanilla Única para ver el expediente y proyectar la respuesta.\n\nMensaje automático de la Ventanilla Única del IIAP.` });
}
function mailNuevaWeb(r) {
  return mail({ interno: true, para: userMail('cpalacios'), paraNombre: USERS.cpalacios.nombre, radicado: r.id,
    asunto: `Nueva PQRSD en línea ${r.id} pendiente de reparto`,
    cuerpo: `Archivo y Correspondencia:\n\nEntró por el portal ciudadano una nueva solicitud.\n\nRadicado: ${r.id}\nTipo: ${CLASES[r.clase].nombre}\nPeticionario: ${r.remitente.nombre}${r.remitente.email ? ` (${r.remitente.email})` : ''}\nAsunto: ${r.asunto}\nVence: ${fmtLong(r.vence)}\n\nAsígnela a la dependencia competente desde la bandeja.\n\nMensaje automático de la Ventanilla Única del IIAP.` });
}
function mailFirma(r) {
  return mail({ interno: true, para: userMail('direccion'), paraNombre: 'Dirección General', radicado: r.id,
    asunto: `Documento pendiente de firma · respuesta al radicado ${r.id}`,
    cuerpo: `Dirección General:\n\nLa Secretaría General dio visto bueno jurídico al proyecto de respuesta del radicado ${r.id}.\n\nPeticionario: ${r.remitente.nombre}\nAsunto: ${r.asunto}\n${r.vence ? `Vence: ${fmtLong(r.vence)}\n` : ''}\nIngrese a la Ventanilla Única para firmarlo electrónicamente.\n\nMensaje automático de la Ventanilla Única del IIAP.` });
}
function mailSalida(s, e) {
  const k = /prorroga/.test(s.plantilla) ? 'prorroga' : /requer/.test(s.plantilla) ? 'requerimiento' : /traslado/.test(s.plantilla) ? 'traslado' : 'respuesta';
  const txt = {
    respuesta: 'Con esta comunicación damos respuesta de fondo a su solicitud.',
    prorroga: 'Le informamos que el término para responder su solicitud se amplía, por las razones que se explican en el oficio adjunto.',
    requerimiento: 'Para responder de fondo necesitamos que complete la información indicada en el oficio adjunto. El término para resolver queda suspendido hasta que la recibamos; tiene un mes para enviarla.',
    traslado: 'Su solicitud corresponde a otra autoridad. La remitimos a la entidad competente, como se explica en el oficio adjunto.',
  }[k];
  return mail({ f: s.fecha, para: s.dest.email, paraNombre: s.dest.nombre, radicado: e.id, adjuntos: [{ tipo: 'oficio', id: s.id, n: `Oficio ${s.id}.pdf` }],
    asunto: { respuesta: `Respuesta a su radicado ${e.id} · Oficio ${s.id}`, prorroga: `Ampliación del término de su radicado ${e.id}`, requerimiento: `Necesitamos información adicional · radicado ${e.id}`, traslado: `Traslado por competencia de su radicado ${e.id}` }[k],
    cuerpo: `Respetado(a) ${s.dest.nombre}:\n\nAdjuntamos la comunicación oficial No. ${s.id} del ${fmtDate(new Date(s.fecha))}, firmada electrónicamente por ${s.firmante}, en relación con su radicado ${e.id}.\n\n${txt}\n\nPuede verificar la autenticidad del documento en el portal ciudadano con el radicado ${e.id} y el código de verificación ${e.codigo}.\n\n${FIRMA_VU}` });
}

/** Correo listo para leer: encabezado, texto y adjuntos. */
function mailBodyHTML(m) {
  return `<div class="mail-band"></div><h2 class="mail-h">${esc(m.asunto)}</h2>
    <div class="mail-meta"><span>De</span><b>${esc(m.de)}</b><span>Para</span><span><b>${esc(m.paraNombre)}</b> &lt;${esc(m.para)}&gt;</span><span>Fecha</span><span>${fmtDT(m.f)}</span>
    ${m.real && (m.real.ok || !route().view.startsWith('ciudadano')) ? `<span>Envío</span><span>${m.real.ok ? `<b style="color:var(--verde-medio)">Entregado al servicio de correo</b> · ${fmtDT(m.real.f)}` : `Solo en el sistema: ${esc(m.real.err)}`}</span>` : ''}</div>
    <div class="mail-txt">${esc(m.cuerpo)}</div>
    ${m.adjuntos.length ? `<div>${m.adjuntos.map((a) => `<button class="att" data-att="${esc(a.tipo)}" data-id="${esc(a.id)}">${ICON.doc}<span>${esc(a.n)}</span></button>`).join('')}</div>` : ''}`;
}
function bindAtts(el) {
  $$('[data-att]', el).forEach((b) => b.onclick = () => {
    const r = byId(b.dataset.id); if (!r) return toast('El documento no está disponible en este dispositivo.');
    if (b.dataset.att === 'constancia') openModal({ title: 'Constancia de radicación', sub: r.id, wide: true, body: `<div class="letter-shell">${constanciaHTML(r)}</div>`, foot: '<button class="btn btn-primary" data-close>Cerrar</button>' });
    else openModal({ title: `Oficio ${r.id}`, sub: esc(r.asunto), wide: true, body: `<div class="letter-shell">${letterHTML(r)}</div>`, foot: '<button class="btn btn-primary" data-close>Cerrar</button>' });
  });
}

// ======================================================================
// Vista: Correos del sistema (funcionarios)
// ======================================================================
function viewCorreos(main, rt) {
  const f = rt.params.f || 'todos';
  const all = (db.correos || []).slice().sort((a, b) => b.f.localeCompare(a.f));
  const list = all.filter((m) => f === 'todos' || (f === 'ext' ? !m.interno : m.interno));
  const sel = (rt.params.m && all.find((m) => m.id === rt.params.m)) || list[0];
  const n = { todos: all.length, ext: all.filter((m) => !m.interno).length, int: all.filter((m) => m.interno).length };
  const flow = [
    ['Ciudadano radica', 'Acuse con radicado, código y fecha límite a su correo'],
    ['Archivo asigna', 'Aviso interno al responsable con el vencimiento'],
    ['Jurídica da visto bueno', 'Aviso a Dirección General: documento para firma'],
    ['Dirección firma', 'Respuesta oficial con el oficio adjunto al correo del ciudadano'],
  ];
  main.innerHTML = `<div class="page">
    <div class="page-head"><div><h1 class="h1">Correos del sistema</h1>
      <p class="lead">Cada actuación envía un correo automático. El correo que escribe el ciudadano al radicar queda unido al expediente: allí le llegan el acuse, los avisos y la respuesta firmada.</p></div></div>
    <ol class="flow-mail" data-tour="correos">${flow.map(([w, t], i) => `<li><span class="n">${i + 1}</span><div class="who">${w}</div><div class="what">${t}</div></li>`).join('')}</ol>
    <div class="tabs" role="tablist">${[['todos', 'Todos'], ['ext', 'Al ciudadano'], ['int', 'Internos']].map(([k, t]) => `<a role="tab" href="#/correos?f=${k}" class="${f === k ? 'active' : ''}" aria-selected="${f === k}">${t} <span class="count">${n[k]}</span></a>`).join('')}</div>
    ${list.length ? `<div class="mailbox">
      <div class="mail-list" role="list">${list.map((m) => `<a role="listitem" class="mail-row${sel && sel.id === m.id ? ' on' : ''}" href="#/correos?f=${f}&m=${m.id}">
        <span class="mail-av${m.interno ? ' int' : ''}">${m.interno ? 'INT' : initials(m.paraNombre || m.para)}</span>
        <span style="min-width:0"><span class="to">${m.interno ? 'Interno · ' : ''}${esc(m.paraNombre || m.para)}</span><span class="sub">${esc(m.asunto)}</span><span class="to mono">${esc(m.radicado)}${m.real && m.real.ok ? ' · enviado' : ''}</span></span>
        <span class="t">${fmtShort(new Date(m.f))}<br>${hhmm(m.f)}</span></a>`).join('')}</div>
      <div class="mail-read">${sel ? `${mailBodyHTML(sel)}<div class="mt-4"><a class="btn btn-secondary btn-sm" href="#/exp/${encodeURIComponent(sel.radicado)}">${ICON.doc}Abrir expediente ${esc(sel.radicado)}</a></div>` : ''}</div>
    </div>` : '<div class="recuadro">' + rotulo('Sin correos') + '<p>Aún no hay correos en este filtro.</p></div>'}
  </div>`;
  bindAtts(main);
}

// ======================================================================
// Sincronización en vivo con Supabase (funcionarios y portal ciudadano)
// ======================================================================
const CFG = window.IIAP_CONFIG || {};
const SITIO = (CFG.sitio || '').replace(/\/?$/, '/');
const SB = { cli: null, state: 'local', user: null, staff: false, sent: {}, pending: {}, seen: { pqrsd: new Set(), correos: new Set() }, outbox: new Set(), chan: null, poll: null };
function isShared(r) { if (!r) return false; if (r.web) return true; const e = r.entradaId && byId(r.entradaId); return !!(e && e.web); }
function sharedId(tipo, fecha) {
  const d = new Date(fecha || Date.now()); const y = d.getFullYear();
  let n = 100000 + (Math.floor((d - new Date(y, 0, 1)) / 1000) % 400000);
  while (byId(`${y}-${tipo}-${pad(n, 6)}`)) n++;
  return `${y}-${tipo}-${pad(n, 6)}`;
}
function store() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignorar */ } }
async function errText(error, fallback) {
  try { const b = await error.context.json(); if (b && b.error) return b.error; } catch (e) { /* sin cuerpo */ }
  return fallback;
}

/** Escritura: solo funcionarios autorizados, y solo lo que cambió. */
function put(col, obj) {
  const k = `${col}/${obj.id}`; const j = JSON.stringify(obj);
  if (SB.sent[k] === j) return;
  SB.sent[k] = j; SB.pending[k] = j; SB.seen[col].add(obj.id);
  const data = JSON.parse(j);
  const row = col === 'correos' ? { id: obj.id, radicado: obj.radicado, data } : { id: obj.id, data };
  SB.cli.from(col).upsert(row).then(({ error }) => {
    if (SB.pending[k] === j) delete SB.pending[k];
    if (error) { if (SB.sent[k] === j) delete SB.sent[k]; toast('No se pudo guardar en la base de datos en línea. Revise la conexión.'); return; }
    if (col === 'correos' && SB.outbox.has(obj.id)) { SB.outbox.delete(obj.id); sendMail(obj.id); }
  }, () => { if (SB.pending[k] === j) delete SB.pending[k]; if (SB.sent[k] === j) delete SB.sent[k]; });
}
function pushShared() {
  if (!SB.staff) return;
  db.radicados.forEach((r) => { if (isShared(r)) put('pqrsd', r); });
  (db.correos || []).forEach((m) => { if (isShared(byId(m.radicado))) put('correos', m); });
}
/** Envío real por Resend: lo hace la función del servidor, solo al correo del peticionario. */
async function sendMail(id) {
  const { data, error } = await SB.cli.functions.invoke('enviar-correo', { body: { id } });
  let real = data && data.real;
  if (error) real = { ok: false, f: nowISO(), err: await errText(error, 'No se pudo contactar el servicio de correo.') };
  const m = (db.correos || []).find((x) => x.id === id);
  if (m && real) { m.real = real; SB.sent[`correos/${id}`] = JSON.stringify(m); store(); safeRender(); }
  if (real) toast(real.ok ? `Correo enviado a ${m ? m.para : 'el peticionario'}` : `El correo quedó en el sistema pero no salió: ${real.err}`);
}

const validDoc = (col, x) => !!x && (col === 'pqrsd'
  ? /^\d{4}-[ES]-\d{6}$/.test(x.id) && (x.tipo === 'E' ? !!CLASES[x.clase] && !!x.remitente && Array.isArray(x.historial) && Array.isArray(x.anexos) : x.tipo === 'S' && !!x.dest) && /^[A-Z0-9]{5}$/.test(x.codigo || '')
  : /^M[a-z0-9]+$/.test(x.id) && typeof x.cuerpo === 'string' && Array.isArray(x.adjuntos) && /^\d{4}-[ES]-\d{6}$/.test(x.radicado || ''));
function mergeDocs(col, docs) {
  const arr = col === 'pqrsd' ? db.radicados : (db.correos || (db.correos = []));
  const out = { changed: false, nuevos: [] };
  (docs || []).filter((x) => validDoc(col, x)).forEach((x) => {
    const k = `${col}/${x.id}`; const j = JSON.stringify(x); SB.seen[col].add(x.id);
    if (SB.pending[k] && SB.pending[k] !== j) return; // va en camino una versión más nueva de este equipo
    SB.sent[k] = j;
    const i = arr.findIndex((y) => y.id === x.id);
    if (i < 0) { const c = JSON.parse(j); arr.push(c); out.nuevos.push(c); out.changed = true; }
    else if (JSON.stringify(arr[i]) !== j) { arr[i] = JSON.parse(j); out.changed = true; }
  });
  return out;
}
/** Carga completa: lo que está en línea manda sobre la copia de este navegador. */
async function loadAll() {
  const [a, b] = await Promise.all([SB.cli.from('pqrsd').select('data'), SB.cli.from('correos').select('data')]);
  if (a.error || b.error) { SB.state = 'error'; safeRender(); return; }
  const shared = new Set(db.radicados.filter(isShared).map((r) => r.id));
  const ra = mergeDocs('pqrsd', a.data.map((x) => x.data));
  const rb = mergeDocs('correos', b.data.map((x) => x.data));
  const ids = new Set(a.data.map((x) => x.data && x.data.id)); const mids = new Set(b.data.map((x) => x.data && x.data.id));
  const n0 = db.radicados.length + db.correos.length;
  db.radicados = db.radicados.filter((r) => !(shared.has(r.id) && !ids.has(r.id)));
  db.correos = db.correos.filter((m) => !(shared.has(m.radicado) && !mids.has(m.id)));
  const borrados = n0 !== db.radicados.length + db.correos.length;
  SB.state = 'on';
  if (ra.changed || rb.changed || borrados) store();
  pushShared(); safeRender();
}
function onChange(col, p) {
  let res;
  if (p.eventType === 'DELETE') {
    const id = p.old && p.old.id; const arr = col === 'pqrsd' ? db.radicados : (db.correos || []);
    const i = id ? arr.findIndex((x) => x.id === id) : -1;
    if (i < 0) return;
    arr.splice(i, 1); SB.seen[col].delete(id); delete SB.sent[`${col}/${id}`];
    res = { changed: true, nuevos: [] };
  } else res = mergeDocs(col, [p.new && p.new.data]);
  if (!res.changed) return;
  store(); announce(col === 'pqrsd' ? res.nuevos : [], col === 'correos' ? res.nuevos : []); safeRender();
}
function announce(nuevosR, nuevosM) {
  if (route().view.startsWith('ciudadano')) {
    const st = czGet(); const mine = nuevosM.filter((m) => !m.interno && m.para === st.email);
    if (mine.length) toast(`Nuevo correo del IIAP: ${mine[mine.length - 1].asunto}`, '#ciudadano-correo');
  } else {
    const w = nuevosR.filter((r) => r.tipo === 'E' && r.web);
    if (w.length) { const r = w[w.length - 1]; toast(`Nueva PQRSD en línea: ${r.id} · ${r.remitente.nombre}`, `#/exp/${r.id}`); }
  }
}
function safeRender() {
  if ($('#modal')) return;
  const a = document.activeElement; const main = $('#main');
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && main && main.contains(a)) return;
  const v = route().view;
  if (v === 'radicar' || v === 'salida') return;
  if (v === 'ciudadano' && cit && !cit.done) return;
  const y = window.scrollY; render(); window.scrollTo(0, y);
}

function startLive() {
  stopLive();
  SB.state = 'connecting'; safeRender();
  SB.chan = SB.cli.channel('ventanilla')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pqrsd' }, (p) => onChange('pqrsd', p))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'correos' }, (p) => onChange('correos', p))
    .subscribe((st) => {
      if (st === 'SUBSCRIBED') loadAll();
      else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') { SB.state = 'error'; safeRender(); }
    });
}
function stopLive() { if (SB.chan) { SB.cli.removeChannel(SB.chan); SB.chan = null; } }
async function onSession(session) {
  const u = session && session.user ? session.user : null;
  if (u && SB.user && SB.user.id === u.id && SB.staff) return; // solo se renovó el token
  SB.user = u; SB.staff = false;
  if (!u) { stopLive(); SB.state = 'login'; safeRender(); return; }
  SB.state = 'connecting'; safeRender();
  const { data, error } = await SB.cli.from('funcionarios').select('email').limit(1);
  if (error) { SB.state = 'error'; safeRender(); return; }
  if (!data.length) { SB.state = 'nostaff'; safeRender(); return; }
  SB.staff = true; startLive();
}
/** El ciudadano no tiene cuenta: consulta lo suyo con radicado y código. */
async function fetchCz(pares) {
  if (!SB.cli || !pares.length) return { changed: false, nuevos: [] };
  const { data, error } = await SB.cli.rpc('consulta_ciudadano', { pares });
  if (error || !data) return { changed: false, nuevos: [] };
  const a = mergeDocs('pqrsd', data.radicados); const b = mergeDocs('correos', data.correos);
  if (a.changed || b.changed) store();
  return { changed: a.changed || b.changed, nuevos: b.nuevos };
}
async function pollCz() {
  if (!route().view.startsWith('ciudadano')) { clearInterval(SB.poll); SB.poll = null; return; }
  if (document.hidden) return;
  const res = await fetchCz(czGet().mios.map((x) => ({ id: x.id, codigo: x.codigo })));
  if (!res.changed) return;
  announce([], res.nuevos); safeRender();
}
function startPoll() { if (SB.poll || !SB.cli || !route().view.startsWith('ciudadano')) return; SB.poll = setInterval(pollCz, 8000); pollCz(); }
function initSB() {
  if (!CFG.supabaseUrl || !CFG.supabaseKey || !window.supabase) { SB.state = 'local'; return; }
  SB.cli = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'iiap-vu-sesion' } });
  SB.state = 'connecting';
  // Las llamadas a la base de datos se hacen fuera del aviso de sesión para no bloquearlo.
  SB.cli.auth.onAuthStateChange((ev, session) => { setTimeout(() => onSession(session), 0); });
  startPoll();
}

function loginModal() {
  openModal({ title: 'Iniciar sesión', sub: 'Funcionarios autorizados de la Ventanilla Única',
    body: `<form id="lg" novalidate><div class="field"><label for="lg-e">Correo institucional</label><input class="input" id="lg-e" type="email" autocomplete="username" autocapitalize="off" spellcheck="false"></div>
      <div class="field"><label for="lg-p">Contraseña</label><input class="input" id="lg-p" type="password" autocomplete="current-password"></div>
      <p class="err-msg" id="lg-err" role="alert" hidden></p><button hidden></button></form>`,
    foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="lg-ok">Entrar</button>',
    onMount: (el) => {
      const go2 = async (ev) => {
        if (ev) ev.preventDefault();
        const b = $('#lg-ok', el); const e = $('#lg-err', el);
        const email = $('#lg-e', el).value.trim(); const password = $('#lg-p', el).value;
        if (!email || !password) { e.textContent = 'Escriba su correo y su contraseña.'; e.hidden = false; return; }
        b.disabled = true; b.textContent = 'Entrando…';
        const { error } = await SB.cli.auth.signInWithPassword({ email, password });
        if (error) { b.disabled = false; b.textContent = 'Entrar'; e.textContent = /invalid/i.test(error.message) ? 'El correo o la contraseña no son correctos.' : 'No se pudo iniciar sesión. Intente de nuevo.'; e.hidden = false; return; }
        closeModal(); toast('Sesión iniciada'); render();
      };
      $('#lg', el).onsubmit = go2; $('#lg-ok', el).onclick = go2;
    } });
}
async function logout() {
  await SB.cli.auth.signOut();
  // En un equipo compartido no deben quedar datos de ciudadanos.
  const ids = new Set(db.radicados.filter(isShared).map((r) => r.id));
  db.radicados = db.radicados.filter((r) => !ids.has(r.id));
  db.correos = (db.correos || []).filter((m) => !ids.has(m.radicado));
  SB.sent = {}; SB.seen = { pqrsd: new Set(), correos: new Set() };
  store(); render(); toast('Sesión cerrada');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sb]'); if (!b || !SB.cli) return;
  if (b.dataset.sb === 'login') loginModal(); else if (b.dataset.sb === 'logout') logout();
});

function liveState() {
  const quien = SB.user && SB.user.email ? ` como ${SB.user.email}` : '';
  return {
    on: [`En vivo: conectado${quien}`, 'on'], connecting: ['Conectando…', ''], error: ['Sin conexión en vivo: revise la red', 'off'],
    login: ['Inicie sesión de funcionario para ver las radicaciones en línea', 'off'], nostaff: [`Su usuario${quien} no está autorizado como funcionario`, 'off'],
    local: ['Modo local: sin base de datos, se sincroniza solo entre pestañas de este navegador', ''],
  }[SB.state] || ['', ''];
}
function clearShared() {
  const enLinea = SB.staff;
  openModal({ title: 'Borrar las radicaciones en línea', sub: 'Para empezar otra demostración',
    body: `<p>${enLinea ? 'Se borran de la base de datos, en todos los equipos,' : 'Se borran de este navegador'} las solicitudes radicadas desde el portal ciudadano, sus respuestas y sus correos. Los datos de ejemplo no cambian.</p>${!enLinea && SB.cli ? '<p class="body-s muted">Para borrarlas de la base de datos, inicie sesión de funcionario.</p>' : ''}`,
    foot: '<button class="btn btn-text" data-close>Cancelar</button><button class="btn btn-primary" id="m-ok">Borrar</button>',
    onMount: (el) => $('#m-ok', el).onclick = async () => {
      const b = $('#m-ok', el); b.disabled = true;
      if (enLinea) {
        const r1 = await SB.cli.from('correos').delete().neq('id', '');
        const r2 = await SB.cli.from('pqrsd').delete().neq('id', '');
        if (r1.error || r2.error) { b.disabled = false; toast('No se pudieron borrar en línea. Intente de nuevo.'); return; }
      }
      const ids = new Set(db.radicados.filter(isShared).map((r) => r.id));
      db.radicados = db.radicados.filter((r) => !ids.has(r.id));
      db.correos = (db.correos || []).filter((m) => !ids.has(m.radicado));
      SB.sent = {}; SB.seen = { pqrsd: new Set(), correos: new Set() };
      cit = null; czMsg = null; czq = null; save(); closeModal(); render(); toast('Radicaciones en línea borradas');
    } });
}

/** Tarjeta del tablero: radicar desde el celular. */
function liveCardHTML() {
  const [txt, cls] = liveState();
  const hoy = db.radicados.filter((r) => r.web && r.tipo === 'E' && ymd(new Date(r.fecha)) === ymd(TODAY));
  const url = SITIO ? `${SITIO.replace(/^https?:\/\//, '')}#ciudadano` : '';
  const ses = !SB.cli ? '' : SB.user ? '<button class="btn btn-text btn-sm" data-sb="logout">Cerrar sesión</button>' : '<button class="btn btn-secondary btn-sm" data-sb="login">Iniciar sesión</button>';
  return `<section class="card live-card" data-tour="envivo">
    <div class="live-qr"><img src="assets/qr-ciudadano.png" alt="Código QR que abre el portal ciudadano en el celular"><span>Escanee con la cámara</span></div>
    <div>
      <div class="flex wrap-gap" style="align-items:center"><div class="live-state ${cls}"><span class="pulse"></span>${esc(txt)}</div>${ses}</div>
      <h2 class="h2 mt-2">Radique desde su celular y véalo llegar aquí</h2>
      <p class="mt-2" style="max-width:640px">Llene el formulario como cualquier ciudadano, con su propio correo. La solicitud entra a esta bandeja al instante, con número de radicado y término calculado, y el acuse llega al correo del ciudadano. Cada paso que dé el Instituto le llega también por correo.</p>
      <div class="flex wrap-gap mt-4"><a class="btn btn-primary" href="#ciudadano">${ICON.person}Abrir el portal ciudadano</a><a class="btn btn-secondary" href="#/correos">${ICON.mail}Ver los correos</a>${hoy.length ? `<a class="btn btn-text" href="#/exp/${hoy[hoy.length - 1].id}">${plural(hoy.length, 'radicada en línea hoy', 'radicadas en línea hoy')} · ver la última</a>` : ''}</div>
      ${url ? `<p class="caption mt-2">El celular abre ${esc(url)}. El ciudadano no necesita cuenta.</p>` : ''}
    </div></section>`;
}

// ======================================================================
// Portal ciudadano para el celular
// ======================================================================
const CZ_KEY = `${KEY}-ciudadano`;
function czGet() { try { const x = JSON.parse(localStorage.getItem(CZ_KEY) || 'null'); if (x) return { email: x.email || '', mios: x.mios || [], leidos: x.leidos || [] }; } catch (e) { /* ignorar */ } return { email: '', mios: [], leidos: [] }; }
function czSet(x) { try { localStorage.setItem(CZ_KEY, JSON.stringify(x)); } catch (e) { /* ignorar */ } }
const czMails = () => { const e = czGet().email; return e ? (db.correos || []).filter((m) => !m.interno && m.para === e).sort((a, b) => b.f.localeCompare(a.f)) : []; };
let cit = null; let czMsg = null; let czq = null;
const CZ_TIPOS = ['peticion_general', 'peticion_documentos', 'consulta', 'queja', 'reclamo', 'sugerencia', 'denuncia'];
const CZ_DESC = {
  peticion_general: 'Solicite una actuación del Instituto o información de su interés.',
  peticion_documentos: 'Pida copias de documentos o información pública.',
  consulta: 'Pregunte al Instituto sobre los temas a su cargo.',
  queja: 'Inconformidad con la conducta de un servidor o contratista.',
  reclamo: 'Inconformidad con un servicio o la atención recibida.',
  sugerencia: 'Proponga una mejora para el Instituto.',
  denuncia: 'Informe una posible irregularidad. Puede hacerse sin identificarse.',
};
function newCit() {
  return { step: 0, errors: {}, done: null, d: { clase: '', tipoPersona: 'natural', nombre: '', docTipo: 'CC', doc: '', email: czGet().email || '', tel: '', municipio: 'Quibdó, Chocó', notif: true, habeas: false, asunto: '', descripcion: '', archivos: [] } };
}
function citShell() {
  $('#app').innerHTML = `<div class="cz">
    <header class="cz-top"><img class="ondas" src="assets/ondas.jpg" alt="" aria-hidden="true"><a href="#ciudadano" class="cz-brand"><img src="assets/iiap-logo-horizontal.jpg" alt="Instituto de Investigaciones Ambientales del Pacífico – IIAP"></a><span class="demo-pill">DEMO</span></header>
    <nav class="cz-tabs" id="cztabs" aria-label="Portal ciudadano"></nav>
    <main id="main" tabindex="-1" class="cz-main"></main>
    <footer class="cz-foot"><div class="lema">Somos investigación, somos Chocó Biogeográfico, somos IIAP</div><p>Portal ciudadano de PQRSD · Ley 1755 de 2015 · Sus datos se tratan conforme a la Ley 1581 de 2012.</p><a href="#inicio">Ir a la Ventanilla Única de funcionarios</a></footer>
  </div>`;
}
function renderCit(rt) {
  const st = czGet();
  const unread = czMails().filter((m) => !st.leidos.includes(m.id)).length;
  const tabs = [['ciudadano', 'Radicar', ICON.in], ['ciudadano-consulta', 'Consultar', ICON.search], ['ciudadano-correo', 'Mi correo', ICON.mail]];
  $('#cztabs').innerHTML = tabs.map(([k, n, ic]) => `<a href="#${k}" class="${rt.view === k ? 'active' : ''}"${rt.view === k ? ' aria-current="page"' : ''}>${ic}<span>${n}</span>${k === 'ciudadano-correo' && unread ? `<b class="badge" aria-label="${unread} sin leer">${unread}</b>` : ''}</a>`).join('');
  const main = $('#main');
  if (rt.view === 'ciudadano-correo') czCorreo(main);
  else if (rt.view === 'ciudadano-consulta') czConsulta(main);
  else czRadicar(main);
}

function czRadicar(main) {
  if (!cit) cit = newCit();
  if (cit.done && byId(cit.done)) return czDone(main, byId(cit.done));
  const d = cit.d; const s = cit.step; const er = cit.errors;
  const anon = d.tipoPersona === 'anonimo';
  const err = (k) => (er[k] ? `<span class="err-msg" role="alert">${esc(er[k])}</span>` : '');
  const inp = (k, label, attrs = '', hint = '') => `<div class="field"><label for="cz-${k}">${label}</label><input class="input${er[k] ? ' err' : ''}" id="cz-${k}" data-k="${k}" value="${esc(d[k])}" ${attrs}>${hint ? `<span class="hint">${hint}</span>` : ''}${err(k)}</div>`;
  const STEPS = ['Tipo', 'Sus datos', 'Solicitud', 'Enviar'];
  let body = '';
  if (s === 0) {
    body = `<fieldset class="cz-tipos"><legend class="cz-q">¿Qué quiere presentar?</legend>
      ${CZ_TIPOS.map((k) => `<label class="cz-tipo${d.clase === k ? ' on' : ''}"><input type="radio" name="clase" value="${k}"${d.clase === k ? ' checked' : ''}><span class="t">${esc(CLASES[k].corto)}</span><span class="d">${esc(CZ_DESC[k])}</span><span class="n">Respuesta en máximo ${CLASES[k].dias} días hábiles</span></label>`).join('')}
    </fieldset>${err('clase')}`;
  } else if (s === 1) {
    body = `<div class="cz-q">Sus datos</div>
      <p class="caption cz-aviso">Es un demo: lo que escriba queda en la base de datos de prueba del IIAP y lo ven los funcionarios que hacen la demostración. Use datos de prueba, o los suyos si está de acuerdo.</p>
      <div class="cz-seg" role="radiogroup" aria-label="Tipo de persona">${[['natural', 'Persona natural'], ['juridica', 'Empresa u organización'], ['anonimo', 'Anónimo']].map(([k, t]) => `<label class="${d.tipoPersona === k ? 'on' : ''}"><input type="radio" name="tp" value="${k}"${d.tipoPersona === k ? ' checked' : ''}>${t}</label>`).join('')}</div>
      ${anon ? `<div class="recuadro oro">${rotulo('Solicitud anónima')}<p class="body-s">Sin datos de contacto no podremos enviarle la respuesta. Guarde el número de radicado y el código para consultarla en este portal.</p></div>` : `
      ${inp('nombre', d.tipoPersona === 'juridica' ? 'Razón social <span class="req">*</span>' : 'Nombre completo <span class="req">*</span>', 'autocomplete="name"')}
      <div class="cz-2"><div class="field"><label for="cz-docTipo">Documento</label><select class="select" id="cz-docTipo" data-k="docTipo">${(d.tipoPersona === 'juridica' ? ['NIT'] : ['CC', 'CE', 'TI', 'PA', 'PPT']).map((x) => option(x, x, d.docTipo)).join('')}</select></div>${inp('doc', 'Número', 'inputmode="numeric" autocomplete="off"')}</div>
      ${inp('email', `Correo electrónico${d.notif ? ' <span class="req">*</span>' : ''}`, 'type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false"', 'Aquí le llegarán el acuse de radicación y la respuesta.')}
      ${inp('tel', 'Celular', 'type="tel" inputmode="tel" autocomplete="tel"')}
      ${inp('municipio', 'Municipio y departamento', 'autocomplete="address-level2"')}
      <label class="check"><input type="checkbox" data-k="notif"${d.notif ? ' checked' : ''}><span>Autorizo que el IIAP me notifique y me responda por correo electrónico (art. 56 de la Ley 1437 de 2011).</span></label>
      <label class="check mt-2"><input type="checkbox" data-k="habeas"${d.habeas ? ' checked' : ''}><span>Acepto la política de tratamiento de datos personales del IIAP (Ley 1581 de 2012). <span class="req">*</span></span></label>${err('habeas')}`}`;
  } else if (s === 2) {
    body = `<div class="cz-q">Su solicitud</div>
      ${inp('asunto', 'Asunto <span class="req">*</span>', 'maxlength="150"', 'En una frase, ¿qué solicita?')}
      <div class="field"><label for="cz-descripcion">Describa su solicitud <span class="req">*</span></label><textarea class="textarea${er.descripcion ? ' err' : ''}" id="cz-descripcion" data-k="descripcion" maxlength="3000" rows="7">${esc(d.descripcion)}</textarea><span class="hint" id="cz-cnt">${d.descripcion.length} de 3000 caracteres</span>${err('descripcion')}</div>
      <div class="field"><label for="cz-files">Adjuntos (opcional)</label><input class="input" type="file" id="cz-files" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"><span class="hint">Hasta 5 archivos. En el demo solo se registra el nombre del archivo.</span>
        ${d.archivos.length ? `<ul class="cz-files">${d.archivos.map((a, i) => `<li><span>${ICON.doc}${esc(a.n)} <span class="muted">${a.kb} KB</span></span><button type="button" class="btn btn-text btn-sm" data-rm="${i}">Quitar</button></li>`).join('')}</ul>` : ''}</div>`;
  } else {
    const vence = addBiz(TODAY, CLASES[d.clase].dias);
    body = `<div class="cz-q">Revise y envíe</div>
      <dl class="kv cz-sum"><dt>Tipo</dt><dd>${esc(CLASES[d.clase].corto)}</dd>
        <dt>Peticionario</dt><dd>${anon ? 'Anónimo' : esc(d.nombre)}</dd>
        ${!anon && d.email ? `<dt>Correo</dt><dd class="normal">${esc(d.email)}</dd>` : ''}
        <dt>Asunto</dt><dd class="normal">${esc(d.asunto)}</dd>
        ${d.archivos.length ? `<dt>Adjuntos</dt><dd class="normal">${d.archivos.map((a) => esc(a.n)).join(', ')}</dd>` : ''}</dl>
      <div class="recuadro oro mt-4">${rotulo('Fecha máxima de respuesta')}<p><b>${cap(fmtLong(vence))}</b></p><p class="body-s">${CLASES[d.clase].dias} días hábiles contados desde el día siguiente a la radicación, sin sábados, domingos ni festivos (${esc(CLASES[d.clase].norma)}).</p></div>
      ${!anon && d.email && d.notif ? `<p class="caption mt-4">El acuse llegará a ${esc(d.email)} y al buzón «Mi correo» de este portal.</p>` : ''}
      ${er.envio ? `<div class="recuadro rojo mt-4" role="alert">${rotulo('No se pudo radicar')}<p class="body-s">${esc(er.envio)}</p></div>` : ''}`;
  }
  main.innerHTML = `<section class="cz-hero"><h1>Radique su solicitud ante el IIAP</h1><p>Peticiones, quejas, reclamos, sugerencias y denuncias. Recibirá un número de radicado al instante.</p></section>
    <ol class="cz-steps" aria-label="Pasos">${STEPS.map((t, i) => `<li class="${i === s ? 'on' : i < s ? 'ok' : ''}"${i === s ? ' aria-current="step"' : ''}>${i + 1}. ${t}</li>`).join('')}</ol>
    <form class="cz-card" id="czf" novalidate>${body}
      <div class="cz-nav">${s > 0 ? '<button type="button" class="btn btn-secondary" id="cz-back">Anterior</button>' : ''}<button class="btn ${s === 3 ? 'btn-accent' : 'btn-primary'}" id="cz-next"${cit.sending ? ' disabled aria-busy="true"' : ''}>${s === 3 ? (cit.sending ? 'Radicando…' : 'Radicar mi solicitud') : 'Continuar'}</button></div>
    </form>
    ${s === 0 ? '<p class="caption mt-4" style="text-align:center"><button type="button" class="btn btn-text btn-sm" id="cz-demo">Llenar con un ejemplo</button></p>' : ''}`;
  const form = $('#czf');
  $$('[data-k]', form).forEach((el) => {
    const k = el.dataset.k;
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      d[k] = el.type === 'checkbox' ? el.checked : el.value;
      if (er[k]) { delete er[k]; el.classList.remove('err'); const box = el.closest('.field'); const x = box ? box.querySelector('.err-msg') : (el.closest('.check') && el.closest('.check').nextElementSibling); if (x && x.classList.contains('err-msg')) x.remove(); }
      if (k === 'descripcion') $('#cz-cnt').textContent = `${el.value.length} de 3000 caracteres`;
      if (k === 'notif') { czRadicar(main); }
    });
  });
  $$('input[name=clase]', form).forEach((el) => el.onchange = () => { d.clase = el.value; cit.errors = {}; czRadicar(main); });
  $$('input[name=tp]', form).forEach((el) => el.onchange = () => { d.tipoPersona = el.value; d.docTipo = el.value === 'juridica' ? 'NIT' : 'CC'; cit.errors = {}; czRadicar(main); });
  if ($('#cz-files')) $('#cz-files').onchange = (e) => { [...e.target.files].forEach((f) => { if (d.archivos.length < 5) d.archivos.push({ n: f.name, kb: Math.max(1, Math.ceil(f.size / 1024)) }); }); czRadicar(main); };
  $$('[data-rm]', form).forEach((b) => b.onclick = () => { d.archivos.splice(Number(b.dataset.rm), 1); czRadicar(main); });
  if ($('#cz-back')) $('#cz-back').onclick = () => { cit.step--; cit.errors = {}; czRadicar(main); window.scrollTo(0, 0); };
  if ($('#cz-demo')) $('#cz-demo').onclick = () => {
    Object.assign(d, { clase: 'peticion_documentos', tipoPersona: 'natural', nombre: 'Yesenia Mosquera Palacios', docTipo: 'CC', doc: '1.077.000.000', email: d.email || 'yesenia.mosquera@correo-ejemplo.co', tel: '300 000 0000', municipio: 'Quibdó, Chocó', notif: true, habeas: true,
      asunto: 'Copia del estudio de calidad del agua del río Atrato en Quibdó', descripcion: 'Solicito copia del último estudio del Instituto sobre la calidad del agua del río Atrato en el tramo de Quibdó, y saber si hay recomendaciones para las familias que usan el agua del río.' });
    cit.step = 0; czRadicar(main); toast('Formulario llenado con un ejemplo. Puede cambiar el correo por el suyo.');
  };
  form.onsubmit = (ev) => {
    ev.preventDefault();
    const e2 = {};
    if (s === 0 && !d.clase) e2.clase = 'Elija el tipo de solicitud.';
    if (s === 1 && !anon) {
      if (!d.nombre.trim()) e2.nombre = 'Escriba su nombre.';
      if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e2.email = 'Revise el correo: no tiene un formato válido.';
      if (d.notif && !d.email.trim()) e2.email = 'Escriba un correo para recibir la respuesta, o quite la autorización de notificación.';
      if (!d.habeas) e2.habeas = 'Para radicar debe aceptar la política de datos personales.';
    }
    if (s === 2) { if (d.asunto.trim().length < 5) e2.asunto = 'Escriba el asunto.'; if (d.descripcion.trim().length < 10) e2.descripcion = 'Describa su solicitud.'; }
    cit.errors = e2;
    if (Object.keys(e2).length) { czRadicar(main); const f = $('.err', main) || $('.err-msg', main); if (f) f.focus(); return; }
    if (s < 3) { cit.step++; czRadicar(main); window.scrollTo(0, 0); return; }
    if (cit.sending) return;
    czSubmit(main).then((ok) => { if (ok) { render(); window.scrollTo(0, 0); } });
  };
}
async function czSubmit(main) {
  const d = cit.d; const anon = d.tipoPersona === 'anonimo';
  const email = anon ? '' : d.email.trim().toLowerCase();
  let r;
  if (SB.cli) {
    cit.sending = true; cit.errors = {}; czRadicar(main);
    const body = { clase: d.clase, tipoPersona: d.tipoPersona, nombre: d.nombre, docTipo: d.docTipo, doc: d.doc, email, tel: d.tel, municipio: d.municipio, notif: d.notif, habeas: d.habeas, asunto: d.asunto, descripcion: d.descripcion, archivos: d.archivos };
    let res;
    try { res = await SB.cli.functions.invoke('radicar', { body }); } catch (e) { res = { error: e }; }
    cit.sending = false;
    if (res.error || !res.data || !res.data.radicado) {
      cit.errors = { envio: await errText(res.error, 'No pudimos radicar su solicitud. Revise su conexión a internet e intente de nuevo.') };
      czRadicar(main); return false;
    }
    mergeDocs('pqrsd', [res.data.radicado]); mergeDocs('correos', res.data.correos || []);
    r = byId(res.data.radicado.id);
    if (!r) { cit.errors = { envio: 'La respuesta del servidor no es válida. Intente de nuevo.' }; czRadicar(main); return false; }
  } else {
    // Sin base de datos configurada: todo queda en este navegador.
    const fecha = nowISO();
    r = {
      id: sharedId('E', fecha), tipo: 'E', web: true, fecha, codigo: newCode(), clase: d.clase, canal: CANALES[2],
      remitente: anon ? { tipoPersona: 'anonimo', nombre: 'Anónimo', docTipo: '', doc: '', email: '', tel: '', dir: '', municipio: '', cargo: '' }
        : { tipoPersona: d.tipoPersona, nombre: d.nombre.trim(), docTipo: d.docTipo, doc: d.doc.trim(), email, tel: d.tel.trim(), dir: '', municipio: d.municipio.trim(), cargo: '' },
      asunto: d.asunto.trim(), descripcion: d.descripcion.trim(), folios: 1, anexos: d.archivos.map((a) => `${a.n} (${a.kb} KB)`),
      dependencia: '', responsable: '', estado: 'radicado', terminoDias: termOf(d.clase), prioridad: 'Normal', trd: trdOf(d.clase), historial: [],
      prorroga: null, suspension: null, reactivado: null, respuestaId: null, borrador: null, cierre: null,
      notifElectronica: !anon && d.notif && !!email,
    };
    r.vence = computeVence(r);
    r.historial.push({ f: fecha, a: 'Portal ciudadano', t: 'Radicado de entrada', n: 'Canal: formulario web PQRSD. Radicado por el ciudadano desde el portal en línea.' });
    db.radicados.push(r);
    if (r.notifElectronica) mailAcuse(r);
    mailNuevaWeb(r);
  }
  const st = czGet(); if (email) st.email = email; st.mios = [{ id: r.id, codigo: r.codigo }, ...st.mios.filter((x) => x.id !== r.id)].slice(0, 10); czSet(st);
  czq = { n: r.id, c: r.codigo };
  cit.done = r.id; save();
  return true;
}
function czDone(main, r) {
  const ac = (db.correos || []).find((m) => m.radicado === r.id && !m.interno && m.real);
  const acuseOk = !!(ac && ac.real.ok);
  main.innerHTML = `<div class="cz-card cz-done">
    <div class="cz-check" aria-hidden="true"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div>
    <h1 class="h2">Su solicitud fue radicada</h1><p class="muted">Guarde estos datos para consultar el estado.</p>
    <div class="cz-num"><span>Número de radicado</span><b>${r.id}</b></div>
    <div class="cz-num"><span>Código de verificación</span><b class="mono">${r.codigo}</b></div>
    <dl class="kv cz-sum" style="text-align:left"><dt>Tipo</dt><dd>${esc(CLASES[r.clase].corto)}</dd><dt>Recibida</dt><dd class="normal">${fmtDT(r.fecha)}</dd><dt>Responderemos a más tardar</dt><dd>${cap(fmtLong(r.vence))}</dd></dl>
    ${r.notifElectronica ? `<div class="recuadro mt-4" style="text-align:left">${rotulo('Revise su correo')}<p class="body-s">${acuseOk ? `Enviamos el acuse de radicación a <b>${esc(r.remitente.email)}</b>.` : `El acuse de radicación para <b>${esc(r.remitente.email)}</b> está en «Mi correo» de este portal.`} Cada novedad de su trámite le llegará allí.</p></div>`
      : `<div class="recuadro oro mt-4" style="text-align:left">${rotulo('Sin correo de contacto')}<p class="body-s">Consulte el estado y la respuesta en este portal con el número de radicado y el código.</p></div>`}
    <div class="cz-btns">
      ${r.notifElectronica ? `<a class="btn btn-primary" href="#ciudadano-correo">${ICON.mail}Ver el acuse en mi correo</a>` : ''}
      <a class="btn btn-secondary" href="#ciudadano-consulta">${ICON.search}Consultar el estado</a>
      <button class="btn btn-secondary" id="cz-const">${ICON.doc}Ver la constancia</button>
      <button class="btn btn-text" id="cz-otra">Radicar otra solicitud</button>
    </div></div>`;
  $('#cz-const').onclick = () => openModal({ title: 'Constancia de radicación', sub: r.id, wide: true, body: `<div class="letter-shell">${constanciaHTML(r)}</div>`, foot: '<button class="btn btn-primary" data-close>Cerrar</button>' });
  $('#cz-otra').onclick = () => { cit = newCit(); czRadicar(main); window.scrollTo(0, 0); };
}
function pubTimeline(r) {
  return r.historial.filter((h) => /Radicado de entrada|Asignado|Prórroga|requirió|reactiva|Respuesta|Trasladado/.test(h.t))
    .map((h) => ({ f: h.f, t: h.t.replace(/^Asignado a .*/, 'Asignada a la dependencia competente').replace(/^Radicado de entrada$/, 'Solicitud radicada').replace(/ con el No\. .*/, '') })).reverse();
}
function czConsulta(main) {
  const st = czGet();
  if (!czq && st.mios[0]) czq = { n: st.mios[0].id, c: st.mios[0].codigo };
  const q = czq || { n: '', c: '' };
  const r = q.n ? byId(q.n.trim().toUpperCase()) : null;
  const ok = r && r.tipo === 'E' && q.c.trim().toUpperCase() === r.codigo;
  let res = '';
  if (ok) {
    const [t, dsc] = publicStatus(r); const resp = r.respuestaId ? byId(r.respuestaId) : null;
    res = `<section class="cz-card mt-4"><div class="overline muted">Radicado ${r.id}</div><h2 class="h2 mt-2">${t}</h2><p>${dsc}</p>
      ${isOpen(r) && r.vence && !(r.suspension && !r.suspension.hasta) ? `<div class="recuadro oro">${rotulo('Fecha máxima de respuesta')}<p><b>${cap(fmtLong(r.vence))}</b></p></div>` : ''}
      ${resp ? `<button class="btn btn-primary btn-block mt-4" id="cz-resp">${ICON.doc}Ver la respuesta oficial</button>` : ''}
      <ul class="timeline mt-4">${pubTimeline(r).map((h, i) => `<li class="${i === 0 ? 'first' : ''}"><span class="dot"></span><div class="when">${fmtDT(h.f)}</div><div class="what">${esc(h.t)}</div></li>`).join('')}</ul></section>`;
  } else if (q.n) res = `<div class="recuadro rojo mt-4">${rotulo('No encontramos la solicitud')}<p class="body-s">Revise el número de radicado y el código de verificación de su constancia.</p></div>`;
  main.innerHTML = `<section class="cz-hero"><h1>Consulte su solicitud</h1><p>Con el número de radicado y el código de verificación. No necesita crear una cuenta.</p></section>
    <form class="cz-card" id="czc"><div class="field"><label for="czc-n">Número de radicado</label><input class="input" id="czc-n" value="${esc(q.n)}" placeholder="2026-E-000000" autocapitalize="characters"></div>
      <div class="field"><label for="czc-c">Código de verificación</label><input class="input mono" id="czc-c" value="${esc(q.c)}" placeholder="5 caracteres" autocapitalize="characters" style="text-transform:uppercase"></div>
      <button class="btn btn-primary btn-block">Consultar</button>
      ${st.mios.length ? `<div class="caption mt-4">Radicadas desde este celular: ${st.mios.map((x) => `<button type="button" class="linkish" data-n="${esc(x.id)}" data-c="${esc(x.codigo)}">${esc(x.id)}</button>`).join(' · ')}</div>` : ''}</form>
    ${res}`;
  const buscar = async (n, c) => {
    czq = { n, c };
    const id = n.trim().toUpperCase();
    if (SB.cli && /^\d{4}-E-\d{6}$/.test(id)) { const b = $('#czc button.btn-primary', main); if (b) { b.disabled = true; b.textContent = 'Consultando…'; } await fetchCz([{ id, codigo: c.trim().toUpperCase() }]); }
    czConsulta(main);
  };
  $('#czc').onsubmit = (e) => { e.preventDefault(); buscar($('#czc-n').value.trim(), $('#czc-c').value.trim()); };
  $$('[data-n]', main).forEach((b) => b.onclick = () => buscar(b.dataset.n, b.dataset.c));
  if ($('#cz-resp')) $('#cz-resp').onclick = () => { const s = byId(r.respuestaId); openModal({ title: `Respuesta ${s.id}`, wide: true, body: `<div class="letter-shell">${letterHTML(s)}</div>`, foot: '<button class="btn btn-primary" data-close>Cerrar</button>' }); };
}
function czCorreo(main) {
  const st = czGet();
  if (!st.email) {
    main.innerHTML = `<section class="cz-hero"><h1>Mi correo</h1><p>Aquí ve los correos que el IIAP envía al correo que usted escribió al radicar.</p></section>
      <form class="cz-card" id="czm"><div class="field"><label for="czm-e">Su correo electrónico</label><input class="input" id="czm-e" type="email" inputmode="email" autocapitalize="off" placeholder="nombre@correo.com"></div><button class="btn btn-primary btn-block">Ver mis correos</button></form>`;
    $('#czm').onsubmit = (e) => { e.preventDefault(); const v = $('#czm-e').value.trim().toLowerCase(); if (!v) return; const x = czGet(); x.email = v; czSet(x); render(); };
    return;
  }
  const list = czMails();
  const m = czMsg && list.find((x) => x.id === czMsg);
  if (m) {
    if (!st.leidos.includes(m.id)) { st.leidos.push(m.id); czSet(st); renderCit(route()); return; }
    main.innerHTML = `<div class="phone-mail"><div class="pm-head"><button class="btn btn-text btn-sm" id="pm-back">← Bandeja</button><span class="caption">${esc(st.email)}</span></div>
      <div class="pm-read"><div class="pm-from"><span class="mail-av">IIAP</span><div><b>Ventanilla Única IIAP</b><div class="caption">para mí · ${fmtDT(m.f)}</div></div></div>${mailBodyHTML(m)}</div></div>`;
    $('#pm-back').onclick = () => { czMsg = null; czCorreo(main); window.scrollTo(0, 0); };
    bindAtts(main);
    return;
  }
  main.innerHTML = `<div class="phone-mail">
    <div class="pm-head"><div><div class="pm-title">Recibidos</div><div class="caption">${esc(st.email)}</div></div><button class="btn btn-text btn-sm" id="pm-change">Cambiar</button></div>
    ${list.length ? list.map((x) => `<button class="pm-row${st.leidos.includes(x.id) ? '' : ' unread'}" data-m="${x.id}"><span class="mail-av">IIAP</span><span style="min-width:0"><span class="from">Ventanilla Única IIAP</span><span class="sub">${esc(x.asunto)}</span><span class="snip">${esc(x.cuerpo.replace(/\s+/g, ' ').slice(0, 110))}</span></span><span class="t">${hhmm(x.f)}${x.adjuntos.length ? `<br>${ICON.doc}` : ''}</span></button>`).join('')
      : '<div class="pm-empty">Aún no hay correos del IIAP para esta dirección. Al radicar, el acuse llega aquí en segundos.</div>'}
  </div>
  <p class="caption mt-4">Es la vista del buzón del ciudadano dentro del demo. Cuando el envío real está activo, los mismos correos llegan también a su correo de verdad.</p>`;
  $$('[data-m]', main).forEach((b) => b.onclick = () => { czMsg = b.dataset.m; czCorreo(main); window.scrollTo(0, 0); });
  $('#pm-change').onclick = () => { const x = czGet(); x.email = ''; czSet(x); czMsg = null; czCorreo(main); };
}

// ======================================================================
// Recorrido guiado
// ======================================================================
let tourIdx = -1;
const TOUR = () => [
  { r: '#/inicio', s: 'bienvenida', t: 'Bienvenida a la Ventanilla Única', p: ['Este demo muestra cómo funcionaría el sistema de correspondencia del IIAP. Todo lo que entra —por ventanilla, correo electrónico o formulario web— queda radicado, asignado y con su término legal calculado.', 'Puede cambiar de perfil arriba a la derecha: Jurídica, Ventanilla Única o Dirección General.'] },
  { r: '#/inicio', s: 'envivo', t: 'Radicación en vivo desde el celular', p: ['Escanee el código con el celular y radique como cualquier ciudadano, con su propio correo. La solicitud llega a esta pantalla al instante, con número y término.', 'El acuse llega al correo del ciudadano, y cada actuación posterior también.'] },
  { r: '#/inicio', s: 'kpis', t: 'El tablero en un vistazo', p: ['Cinco indicadores en tiempo real: entradas del mes, solicitudes en trámite, las que vencen en 5 días hábiles o menos, las vencidas y el porcentaje de cumplimiento.', 'Cada tarjeta abre la bandeja ya filtrada.'] },
  { r: '#/inicio', s: 'atencion', t: 'Lo que requiere su atención', p: ['Para Jurídica: tutelas, entes de control, proyectos en revisión y los asuntos asignados a la Oficina, ordenados por vencimiento. Un clic abre el expediente.'] },
  { r: '#/radicar?nuevo=1', s: 'pasos', t: 'Radicar en cuatro pasos', p: ['Remitente, documento, clasificación y revisión. El formulario valida los datos, registra la autorización de notificación electrónica (art. 56 CPACA) y la política de datos personales (Ley 1581 de 2012).', 'Use «Llenar con un ejemplo» para probarlo.'] },
  { r: '#/radicar', s: 'termino', prep: () => { if (!wiz || wiz.done) wiz = newWiz(); wiz.step = 1; if (!wiz.d.clase) wiz.d.clase = 'peticion_documentos'; }, t: 'El término se calcula solo', p: ['Al elegir el tipo documental, el sistema calcula la fecha de vencimiento en días hábiles, desde el día siguiente a la radicación, y descuenta sábados, domingos y festivos de Colombia.', 'Para tutelas y entes de control se registra el término que fija el oficio.'] },
  { r: '#/bandeja?f=abiertos', s: 'tabs', t: 'Bandeja con semáforo', p: ['Verde: a tiempo. Amarillo: vence en 5 días hábiles o menos. Naranja: vence hoy. Rojo: vencido. Azul: término suspendido por requerimiento al peticionario.', 'Se filtra por tipo, dependencia o texto, y se exporta a CSV.'] },
  { r: () => `#/exp/${db.ref.tutela}`, s: 'flujo', t: 'El expediente electrónico', p: ['Cada radicado avanza por siete etapas: radicado, asignado, en trámite, revisión jurídica, firma, respondido y archivado. La revisión jurídica es una etapa obligatoria antes de la firma.'] },
  { r: () => `#/exp/${db.ref.tutela}`, s: 'termcard', t: 'Término y actuaciones legales', p: ['La tarjeta muestra los días hábiles que quedan y las acciones de la etapa. Desde aquí Jurídica aplica la prórroga (parágrafo del art. 14), requiere información (art. 17) o traslada por competencia (art. 21).', 'Cada actuación genera su oficio con número de salida y queda en la trazabilidad.'] },
  { r: () => `#/exp/${db.ref.tutela}`, s: 'traza', t: 'Trazabilidad completa', p: ['Quién hizo qué y cuándo, en orden. Es la prueba del trámite ante un juez o un ente de control.'] },
  { r: () => `#/salida?resp=${db.ref.vencida}`, s: 'composer', t: 'La respuesta se redacta aquí', p: ['A diferencia de Orfeo, no hay que descargar plantillas de Word ni combinar campos: el oficio se escribe sobre plantillas jurídicas con el membrete del IIAP y se ve en vivo.', 'Los textos entre [corchetes] quedan resaltados hasta que se completen. Al firmar, el sistema asigna el número de salida.'] },
  { r: () => `#/exp/${db.ref.revision}`, s: 'termcard', t: 'Visto bueno y firma', p: ['Este proyecto espera revisión jurídica. Jurídica da el visto bueno o lo devuelve con observaciones; luego Dirección General firma con un clic y la respuesta se notifica.', 'Pruébelo: «Dar visto bueno jurídico», cambie al perfil Dirección General y firme.'] },
  { r: '#/correos', s: 'correos', t: 'Los correos se conectan solos', p: ['Acuse al ciudadano al radicar, aviso interno al responsable al asignar, aviso a Dirección para firma y la respuesta oficial con el oficio adjunto.', 'Todo queda unido al expediente y se puede revisar aquí.'] },
  { r: '#/dependencias', s: 'mapa', t: 'Dependencias por proceso', p: ['El mapa de procesos del IIAP —estratégicos, misionales y de apoyo— con cada dependencia y su carga de radicados. Abajo, el marco normativo tomado del Plan de Control de Requisitos Legales.'] },
  { r: '#/terminos', s: 'guia', t: 'Guía y calculadora de términos', p: ['La tabla resume los términos de la Ley 1755 de 2015 y normas especiales. La calculadora da el vencimiento para cualquier fecha, con los festivos descontados.'] },
  { r: '#/reportes', s: 'rep-kpi', t: 'Informe de PQRSD', p: ['Recibidas, respondidas a tiempo y fuera de término, vencidas y tiempo promedio de respuesta, por tipo, dependencia y canal. Listo para el informe de Control Interno y la publicación de transparencia.'] },
  { r: () => `#/consulta?n=${db.ref.prorroga}&c=${byId(db.ref.prorroga).codigo}`, s: 'estado', t: 'Portal ciudadano', p: ['El peticionario consulta el estado con su número de radicado y código de verificación, sin crear cuenta, al estilo de las agencias federales de Estados Unidos. Ve la fecha máxima de respuesta y descarga la respuesta oficial.'] },
  { r: '#/inicio', s: 'bienvenida', t: 'Fin del recorrido', p: ['Ahora pruebe el ciclo completo: radique un derecho de petición, asígnelo a Jurídica, proyecte la respuesta, dé el visto bueno y fírmela como Dirección General.', 'El botón «Restablecer demo», en el pie de página, vuelve a los datos de ejemplo.'] },
];
function startTour() { tourIdx = 0; tourGo(); }
function tourGo() {
  const steps = TOUR(); const st = steps[tourIdx];
  if (!st) return endTour();
  if (st.prep) st.prep();
  const h = typeof st.r === 'function' ? st.r() : st.r;
  if (location.hash !== h) location.hash = h; else render();
}
function endTour() { tourIdx = -1; const t = $('.tour'); if (t) t.remove(); $$('.tour-focus').forEach((e) => e.classList.remove('tour-focus')); }
function applyTour() {
  $$('.tour-focus').forEach((e) => e.classList.remove('tour-focus'));
  let card = $('.tour');
  if (tourIdx < 0) { if (card) card.remove(); return; }
  const steps = TOUR(); const st = steps[tourIdx];
  const target = $(`[data-tour="${st.s}"]`);
  if (target) { target.classList.add('tour-focus'); setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }
  if (!card) { card = document.createElement('div'); card.className = 'tour'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Recorrido guiado'); document.body.appendChild(card); }
  card.innerHTML = `<div class="tour-top"><span class="overline">Recorrido guiado</span><span class="body-s">para Jurídica</span><button aria-label="Cerrar recorrido" id="t-x">${ICON.x}</button></div>
    <div class="tour-progress"><span style="width:${((tourIdx + 1) / steps.length) * 100}%"></span></div>
    <div class="tour-body"><h3>${esc(st.t)}</h3>${st.p.map((x) => `<p>${esc(x)}</p>`).join('')}</div>
    <div class="tour-foot"><span class="n">${tourIdx + 1} de ${steps.length}</span>${tourIdx > 0 ? '<button class="btn btn-text btn-sm" id="t-prev">Anterior</button>' : ''}<button class="btn btn-primary btn-sm" id="t-next">${tourIdx === steps.length - 1 ? 'Terminar' : 'Siguiente'}</button></div>`;
  card.classList.toggle('left', !!target && (() => { const rc = target.getBoundingClientRect(); return rc.left + rc.width / 2 > window.innerWidth / 2 && rc.width < window.innerWidth * 0.6; })());
  $('#t-x').onclick = endTour;
  $('#t-next').onclick = () => { tourIdx++; tourGo(); };
  if ($('#t-prev')) $('#t-prev').onclick = () => { tourIdx--; tourGo(); };
}

// ======================================================================
// Arranque
// ======================================================================
db = load();
shell();
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); startPoll(); });
render();
{ let seen = false; try { seen = !!localStorage.getItem(KEY + '-seen'); localStorage.setItem(KEY + '-seen', '1'); } catch (e) { /* ignorar */ } if (!seen && !route().view.startsWith('ciudadano')) setTimeout(startTour, 600); }
window.addEventListener('storage', (e) => {
  if (e.key !== KEY || !e.newValue || SB.staff) return;
  let x; try { x = JSON.parse(e.newValue); } catch (er) { return; }
  if (!x || !x.radicados) return;
  const ids = new Set(db.radicados.map((r) => r.id)); const mids = new Set((db.correos || []).map((m) => m.id));
  const nr = x.radicados.filter((r) => !ids.has(r.id)); const nm = (x.correos || []).filter((m) => !mids.has(m.id));
  const u = db.user; db = x; db.user = u;
  announce(nr, nm); safeRender();
});
initSB();
})();
