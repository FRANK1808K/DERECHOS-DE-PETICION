// Radicación en línea del portal ciudadano. Es pública (el ciudadano no tiene cuenta):
// valida los datos, limita la cantidad de envíos, asigna el consecutivo y manda el acuse.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { CLASES, CORS, correoAcuse, correoReparto, enviarResend, json, nuevoCodigo, vencimiento } from '../_shared/negocio.ts';

const txt = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any;
  try { b = await req.json(); } catch (_) { return json({ error: 'La solicitud no es válida.' }, 400); }

  const clase = txt(b.clase, 40);
  if (!CLASES[clase]) return json({ error: 'Elija un tipo de solicitud válido.' }, 400);
  const tipoPersona = ['natural', 'juridica', 'anonimo'].includes(b.tipoPersona) ? b.tipoPersona : 'natural';
  const anon = tipoPersona === 'anonimo';
  const nombre = txt(b.nombre, 120);
  const email = anon ? '' : txt(b.email, 160).toLowerCase();
  const notif = !anon && b.notif === true && !!email;
  const asunto = txt(b.asunto, 150);
  const descripcion = txt(b.descripcion, 3000);
  if (!anon && nombre.length < 3) return json({ error: 'Escriba su nombre.' }, 400);
  if (!anon && b.habeas !== true) return json({ error: 'Debe aceptar la política de datos personales.' }, 400);
  if (email && !EMAIL.test(email)) return json({ error: 'El correo no tiene un formato válido.' }, 400);
  if (asunto.length < 5 || descripcion.length < 10) return json({ error: 'Escriba el asunto y la descripción de su solicitud.' }, 400);
  const archivos = Array.isArray(b.archivos) ? b.archivos.slice(0, 5).map((a: { n?: unknown; kb?: unknown }) => `${txt(a?.n, 80)} (${Math.max(1, Math.min(99999, Number(a?.kb) || 1))} KB)`) : [];

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  // Límite contra abuso: 10 radicaciones por conexión y 3 por correo en una hora.
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'desconocida';
  const hace = new Date(Date.now() - 3600000).toISOString();
  const { count: porIp } = await sb.from('limites').select('id', { count: 'exact', head: true }).eq('ip', ip).gte('f', hace);
  if ((porIp ?? 0) >= 10) return json({ error: 'Se alcanzó el límite de solicitudes desde esta conexión. Intente de nuevo en una hora.' }, 429);
  if (email) {
    const { count: porCorreo } = await sb.from('limites').select('id', { count: 'exact', head: true }).eq('email', email).gte('f', hace);
    if ((porCorreo ?? 0) >= 3) return json({ error: 'Ya se radicaron varias solicitudes con este correo en la última hora. Intente más tarde.' }, 429);
  }
  await sb.from('limites').insert({ ip, email: email || null });

  const { data: id, error: eId } = await sb.rpc('siguiente_radicado');
  if (eId || !id) return json({ error: 'No se pudo asignar el número de radicado. Intente de nuevo.' }, 500);

  const fecha = new Date().toISOString();
  const c = CLASES[clase];
  const r = {
    id, tipo: 'E', web: true, fecha, codigo: nuevoCodigo(), clase, canal: 'Formulario web PQRSD',
    remitente: anon ? { tipoPersona: 'anonimo', nombre: 'Anónimo', docTipo: '', doc: '', email: '', tel: '', dir: '', municipio: '', cargo: '' }
      : { tipoPersona, nombre, docTipo: txt(b.docTipo, 6) || 'CC', doc: txt(b.doc, 30), email, tel: txt(b.tel, 30), dir: '', municipio: txt(b.municipio, 80), cargo: '' },
    asunto, descripcion, folios: 1, anexos: archivos,
    dependencia: '', responsable: '', estado: 'radicado', terminoDias: c.dias, prioridad: 'Normal',
    trd: { serie: 'Derechos de petición (PQRSD)', subserie: c.subserie }, historial: [
      { f: fecha, a: 'Portal ciudadano', t: 'Radicado de entrada', n: 'Canal: formulario web PQRSD. Radicado por el ciudadano desde el portal en línea.' },
    ],
    prorroga: null, suspension: null, reactivado: null, respuestaId: null, borrador: null, cierre: null,
    notifElectronica: notif, vence: vencimiento(fecha, c.dias),
  };
  const { error: eIns } = await sb.from('pqrsd').insert({ id, data: r });
  if (eIns) return json({ error: 'No se pudo guardar la solicitud. Intente de nuevo.' }, 500);

  const correos = [correoReparto(r)];
  if (notif) {
    const acuse = correoAcuse(r);
    // deno-lint-ignore no-explicit-any
    (acuse as any).real = await enviarResend(acuse);
    correos.unshift(acuse);
  }
  await sb.from('correos').insert(correos.map((m) => ({ id: m.id, radicado: id, data: m })));
  return json({ radicado: r, correos });
});
