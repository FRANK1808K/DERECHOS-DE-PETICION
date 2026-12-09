# Ventanilla Única IIAP · demo

Prototipo navegable del sistema de correspondencia, radicación y derechos de petición del Instituto de Investigaciones Ambientales del Pacífico – IIAP, hecho para presentarlo a la Secretaría General (gestión jurídica).

Es una página web estática publicada en GitHub Pages. Los datos de ejemplo se guardan en el navegador (`localStorage`) y se regeneran cada día para que los vencimientos siempre se vean reales; lo que se radica desde el portal ciudadano va a una base de datos en Supabase (ver «Dónde vive»). **Todos los nombres, documentos y radicados son ficticios.** Las dependencias, los responsables y la TRD son de ejemplo.

## Cómo abrirlo

En línea: https://frank1808k.github.io/derechos-de-peticion/ (portal ciudadano: `#ciudadano`).

En el computador, sírvalo localmente:

```bash
python3 -m http.server 8000
```

y entre a `http://localhost:8000`.

## Qué muestra

| Módulo | Qué hace |
| --- | --- |
| Tablero | Indicadores en tiempo real (entradas del mes, en trámite, por vencer, vencidos, cumplimiento) y la lista de pendientes según el perfil. |
| Radicar entrada | Asistente en 4 pasos (remitente, documento, clasificación, revisión). Valida datos, registra la autorización de notificación electrónica (art. 56 CPACA) y la política de datos (Ley 1581 de 2012), asigna número consecutivo, calcula el término y genera el rótulo con código de barras. |
| Bandeja | Semáforo de términos, filtros por estado, tipo y dependencia, búsqueda y exportación a CSV. |
| Expediente | Siete etapas (radicado → asignado → en trámite → revisión jurídica → firma → respondido → archivado), término restante, documentos, trazabilidad y actuaciones legales: prórroga (par. art. 14), requerimiento (art. 17), traslado por competencia (art. 21). |
| Radicar salida | Redacción del oficio sobre plantillas jurídicas en el formato oficial de salida del IIAP (encabezado y pie del membrete, Arial, recuadro de radicado con código de barras) y vista previa en vivo; el número de salida se asigna al firmar. |
| Constancia de radicación | Se genera al radicar una entrada, con los datos del radicado, el término de respuesta y el código de consulta. Se imprime desde el asistente o desde el expediente. |
| Dependencias | Mapa de procesos (estratégicos, misionales y de apoyo) con las dependencias del Plan de Control de Requisitos Legales, sus radicados abiertos, por vencer y vencidos, y el marco normativo de la correspondencia y las PQRSD. |
| Términos legales | Guía de términos (Ley 1755 de 2015 y normas especiales) y calculadora de vencimientos con los festivos de Colombia. |
| Reportes | Informe de PQRSD por tipo, dependencia y canal (Ley 1474 de 2011, art. 76; Ley 1712 de 2014). |
| Portal ciudadano (celular) | Se abre con el código QR del tablero o con `#ciudadano`. El ciudadano radica en cuatro pasos (tipo, datos, solicitud, envío), recibe número y código al instante, consulta el estado y ve en «Mi correo» los mensajes que el Instituto le envía. |
| Correos | Cada actuación envía un correo automático: acuse al ciudadano al radicar, aviso interno al responsable al asignar, aviso a Dirección para firma y la respuesta oficial con el oficio adjunto. Todos quedan unidos al expediente. |
| Consulta (funcionarios) | La misma consulta del portal, vista desde la Ventanilla, con radicados de ejemplo. |

Arriba a la derecha se cambia el perfil: **Secretaría General · Jurídica**, **Archivo y Correspondencia** o **Dirección General (firma)**. El botón **Recorrido** explica cada módulo en 18 pasos.

## Términos que calcula

| Tipo | Días hábiles | Fundamento |
| --- | --- | --- |
| Petición general, queja, reclamo, sugerencia, denuncia | 15 | Ley 1755 de 2015, art. 14 |
| Documentos e información | 10 | Ley 1755 de 2015, art. 14 num. 1 |
| Consulta | 30 | Ley 1755 de 2015, art. 14 num. 2 |
| Entre autoridades | 10 | Ley 1755 de 2015, art. 30 |
| Congresistas | 5 | Ley 5 de 1992, art. 258 |
| Entes de control y despachos judiciales | El que fije el oficio | — |

Los términos corren desde el día hábil siguiente a la radicación y descuentan sábados, domingos y festivos (Ley 51 de 1983 y Semana Santa, calculados para cualquier año). **Jurídica debe validar estos términos y sus notas antes de usar el sistema en producción.**

## Dónde vive

El demo ya no depende de Claude. Funciona con tres servicios:

| Pieza | Servicio | Qué hace |
| --- | --- | --- |
| Sitio web | **GitHub Pages**, en `https://frank1808k.github.io/derechos-de-peticion/` | Sirve `index.html`, `app.js`, `app.css`, `config.js`, `assets/`, `fonts/` y `vendor/`. El flujo `.github/workflows/pages.yml` lo publica en cada *push* a la rama `frankclaudecode/friendly-shannon-o6lv84`. |
| Base de datos | **Supabase**, proyecto `rhvwscuooikhruwwtdec` | Guarda lo que se radica en línea (tablas `pqrsd` y `correos`) y lo envía al instante a las pantallas de los funcionarios (Realtime). |
| Correo | **Resend**, desde las funciones del servidor | Envía de verdad el acuse y las respuestas al correo que escribió el ciudadano. |

Cómo se reparten los permisos:

- **El ciudadano no tiene cuenta.** Radica por la función `radicar`, que valida los datos, limita los envíos (10 por conexión y 3 por correo en una hora), asigna el consecutivo `2026-E-500001…`, calcula el término con los festivos y manda el acuse. Consulta su trámite con la función `consulta_ciudadano`, que solo responde si el número de radicado y el código de verificación coinciden. No puede leer las tablas.
- **Los funcionarios inician sesión** (botón «Iniciar sesión» en la tarjeta del Tablero). Solo ven y modifican las radicaciones en línea si su correo está en la tabla `funcionarios`.
- **Los correos reales** salen solo al correo que el peticionario escribió al radicar, y solo si autorizó la notificación electrónica. Los avisos internos (reparto, asignación, firma) se quedan en el sistema: las direcciones `@iiap.org.co` del demo son inventadas.
- Los datos de ejemplo (tutelas, entes de control, etc.) siguen siendo locales de cada navegador.

`config.js` tiene la dirección del proyecto y su clave *publishable*, que es pública por diseño: lo que se puede leer o escribir lo deciden las reglas de seguridad (RLS) de la base de datos. Si se borra `config.js`, el demo funciona como antes, solo en el navegador.

### Configuración que se hace una sola vez

1. **GitHub Pages:** en el repositorio, *Settings › Pages › Build and deployment › Source*: **GitHub Actions**. El siguiente *push* publica el sitio.
2. **Funcionarios:** en Supabase, *Authentication › Users › Add user* (correo y contraseña, marcando «Auto confirm»). Luego, en *Table Editor › funcionarios*, agregue una fila con ese mismo correo. Conviene desactivar el registro libre en *Authentication › Sign In / Providers › Allow new users to sign up*, y activar la protección contra contraseñas filtradas.
3. **Correo real con Resend:** cree la cuenta en resend.com y una *API key*. En Supabase, *Edge Functions › Secrets*, agregue `RESEND_API_KEY` con ese valor. Mientras no verifique un dominio, Resend solo entrega al correo del dueño de la cuenta y el remitente es `onboarding@resend.dev`. Para enviar a cualquier ciudadano, verifique un dominio (por ejemplo `iiap.org.co`, con los registros DNS que indica Resend) y agregue el secreto `MAIL_FROM`, por ejemplo `Ventanilla Única IIAP <ventanillaunica@iiap.org.co>`. Sin la clave, todo funciona igual y el correo queda solo en el sistema.

### Código del servidor

- `supabase/functions/radicar/`: radicación pública del portal ciudadano.
- `supabase/functions/enviar-correo/`: envío real de un correo ya guardado; solo para funcionarios.
- `supabase/functions/_shared/negocio.ts`: tipos de solicitud, términos, festivos de Colombia, textos de los correos y envío por Resend.

## Demostración en vivo con el celular

1. En el computador o el proyector, abra el sitio, entre al **Tablero** e inicie sesión de funcionario. La tarjeta muestra «En vivo: conectado».
2. Escanee el código QR de la tarjeta «Radique desde su celular». El celular no necesita cuenta.
3. En el celular, radique una solicitud con su propio correo. A los pocos segundos, el computador muestra el aviso «Nueva PQRSD en línea» y el radicado entra a la bandeja con su término calculado.
4. El acuse llega al correo real del ciudadano (si Resend está configurado) y también al buzón **Mi correo** del portal, con el número, el código y la fecha límite.
5. En el computador, asigne, proyecte la respuesta, dé el visto bueno y fírmela como Dirección General. La respuesta sale al correo del ciudadano con el oficio, llega a **Mi correo** del celular y el estado cambia en **Consultar**.
6. Para repetir la demostración, use **Borrar radicaciones en línea** en el pie de página (con la sesión iniciada, borra también la base de datos).

Lo que se escribe en el portal queda en la base de datos de prueba y lo ven los funcionarios autorizados, así que conviene usar datos de prueba o datos propios con consentimiento.

## Guion sugerido para la presentación (10 minutos)

1. **Tablero** (perfil Jurídica): mostrar el semáforo y la tutela que vence mañana.
2. **Radicar entrada**: «Llenar con un ejemplo», avanzar los pasos y señalar cómo se calcula el vencimiento con los festivos. Radicar e imprimir el rótulo.
3. **Expediente** del nuevo radicado: «Iniciar trámite» → «Proyectar respuesta». Completar el texto entre corchetes y «Enviar a revisión jurídica».
4. **Visto bueno**: «Dar visto bueno jurídico». Cambiar al perfil **Dirección General** y «Firmar y radicar respuesta». Mostrar el oficio con número de salida e imprimirlo: sale en hoja carta con el membrete oficial en cada página.
5. **Actuaciones legales** en otro radicado: prórroga, requerimiento del art. 17 (término suspendido) y traslado por competencia.
6. **Correos**: el recorrido de los correos automáticos de un radicado.
7. **Dependencias**: el mapa de procesos y la carga de cada dependencia; un clic abre su bandeja.
8. **Portal ciudadano** con uno de los radicados de ejemplo.
9. **Reportes**: el informe de PQRSD listo para Control Interno.

«Restablecer demo», en el pie de página, vuelve a los datos de ejemplo.

## Archivos

- `index.html`, `app.css`, `app.js`: la aplicación.
- `config.js`: conexión pública a Supabase y dirección del sitio.
- `vendor/supabase.js`: cliente de Supabase (supabase-js 2), copiado para no depender de otro servidor.
- `supabase/functions/`: funciones del servidor (radicación pública y envío de correos).
- `.github/workflows/pages.yml`: publicación en GitHub Pages.
- `assets/`: encabezado y pie del membrete oficial (`membrete-encabezado.jpg`, `membrete-pie.jpg`), logo horizontal con NIT, emblema de la hoja, ondas del encabezado, punto de rótulo, greca y el código QR del portal ciudadano (`qr-ciudadano.png`, apunta a `https://frank1808k.github.io/derechos-de-peticion/#ciudadano`).
- `fonts/`: URW Gothic, la alternativa libre de Century Gothic que usa el sistema de diseño.

## Origen del formato y de las dependencias

- El formato de salida, el encabezado y el pie se tomaron del documento modelo del IIAP. **No se usó la imagen de la firma manuscrita ni los datos personales del documento modelo**: el demo firma con un sello de firma electrónica y solo muestra el cargo.
- Las dependencias, los procesos y la normativa salen del *Plan de Control de Requisitos Legales (MGC)*. Los códigos de dependencia (100, 110, 310…) son una propuesta para numerar radicados y armar la TRD; deben validarse con Calidad y Planeación. El proceso 2 no aparece en la matriz.

## Para pasar a producción

Este demo prueba el flujo y la experiencia. Un sistema real necesitará, entre otros: autenticación institucional con roles por dependencia (hoy hay inicio de sesión y una lista de funcionarios), pasar también los radicados internos a la base de datos con respaldo, almacenamiento de los PDF escaneados, firma electrónica o digital certificada, un dominio verificado para el correo, la estructura orgánica y la TRD aprobadas del IIAP, protección antirrobots en el formulario público, y los requisitos del Archivo General de la Nación para el Sistema de Gestión de Documentos Electrónicos de Archivo (SGDEA).
