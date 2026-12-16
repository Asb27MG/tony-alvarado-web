# Contacto de Tony Alvarado

## Prueba en Windows sin dominio propio

1. En https://resend.com/api-keys crea una clave con permiso de envío. No la envíes por chat ni la guardes en Git.
2. En la carpeta con package.json, abre PowerShell y ejecuta los comandos siguientes.

~~~powershell
npm install
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
notepad .env.local
~~~

3. En el Bloc de notas, escribe la clave después de RESEND_API_KEY=. Deja RESEND_FROM=onboarding@resend.dev y RESEND_CONFIRMATION=false. En CONTACT_TO coloca el correo exacto con el que se creó la cuenta de Resend. Si no es arpatony@gmail.com, la prueba llegará a tu propia cuenta. Guarda y cierra.
4. Ejecuta npm run dev. Si ya estaba abierto, reinícialo. Abre la dirección que muestra Vite, ve a Contacto y envía una consulta con datos de prueba. Usa un email de visitante distinto para comprobar Responder. Revisa la bandeja de entrada, spam y https://resend.com/emails. La aceptación por la API no garantiza la entrega.
5. Para ejecutar las pruebas simuladas sin enviar correos usa node --test tests/contacto.test.mjs.

## Publicación

Usa el proyecto completo con api/contacto.js en la raíz. Subir solo dist no habilita el envío. En el proyecto de Vercel configura las cuatro variables de .env.example en Settings → Environment Variables. No uses prefijos VITE_ para las claves. Despliega nuevamente. El comando es npm run build y la carpeta de salida es dist.

Para producción verifica un dominio en https://resend.com/domains y configura los registros DNS que indique Resend. En RESEND_FROM coloca una dirección de ese dominio sin nombre ni signos de ángulo. En CONTACT_TO usa arpatony@gmail.com. La dirección de la página puede seguir en Vercel.

RESEND_CONFIRMATION=true habilita un segundo correo de confirmación al visitante solo con remitente propio. Déjalo desactivado hasta contar con protección adicional frente a envíos automatizados. El formulario tiene validación, un campo trampa y un máximo local de cinco solicitudes por diez minutos por IP. Este límite se reinicia por instancia. Para tráfico público configura también un límite compartido en el firewall para POST /api/contacto.

El visitante puede elegir WhatsApp. El envío por correo no abre WhatsApp ni comparte la clave con el navegador. Si falla el correo, conserva los textos para volver a intentar.
