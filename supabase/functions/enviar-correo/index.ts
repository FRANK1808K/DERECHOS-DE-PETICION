// Envío real de un correo que la Ventanilla Única ya guardó (aviso, prórroga, requerimiento,
// traslado o respuesta). Solo para funcionarios autorizados, y solo al correo del peticionario.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { CORS, enviarResend, json } from '../_shared/negocio.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const auth = req.headers.get('Authorization') || '';
  const url = Deno.env.get('SUPABASE_URL')!;

  // ¿Quien llama es funcionario? Se pregunta con su propia sesión.
  const comoUsuario = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: esFunc } = await comoUsuario.rpc('es_funcionario');
  if (esFunc !== true) return json({ error: 'Solo los funcionarios autorizados pueden enviar correos.' }, 403);

  let id = '';
  try { id = String((await req.json()).id || ''); } catch (_) { /* sin cuerpo */ }
  if (!/^M[a-z0-9]+$/.test(id)) return json({ error: 'Correo no válido.' }, 400);

  const sb = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: fila } = await sb.from('correos').select('data, radicado').eq('id', id).maybeSingle();
  if (!fila) return json({ error: 'El correo no existe.' }, 404);
  const m = fila.data;
  if (m.interno) return json({ ok: true, omitido: 'Los avisos internos no se envían por fuera.' });
  if (m.real && m.real.ok) return json({ ok: true, real: m.real });

  // Solo al correo que el peticionario dejó al radicar.
  const { data: ent } = await sb.from('pqrsd').select('data').eq('id', fila.radicado).maybeSingle();
  const destino = ent?.data?.remitente?.email;
  if (!destino || String(m.para).toLowerCase() !== String(destino).toLowerCase()) {
    return json({ error: 'El destinatario no coincide con el correo del peticionario.' }, 400);
  }
  if (!ent.data.notifElectronica) return json({ error: 'El peticionario no autorizó la notificación electrónica.' }, 400);

  m.real = await enviarResend(m);
  await sb.from('correos').update({ data: m }).eq('id', id);
  return json({ ok: m.real.ok, real: m.real });
});
