# Consultas de Tony Alvarado

La web envía cada consulta a arpatony@gmail.com mediante Gmail SMTP. El visitante recibe una confirmación en pantalla. Tony puede pulsar Responder para escribir al visitante. WhatsApp sigue disponible.

## Remitente

Usa preferiblemente una cuenta de Gmail dedicada a esta página. No necesitas la contraseña de Tony para que reciba las solicitudes.

1. En la cuenta remitente activa la verificación en dos pasos en https://myaccount.google.com/security.
2. En https://myaccount.google.com/apppasswords crea una contraseña de aplicación con el nombre Web de Tony. Si la opción no aparece, revisa https://support.google.com/accounts/answer/185833?hl=es.
3. Guarda GMAIL_USER con el correo completo de esa cuenta y GMAIL_APP_PASSWORD con los 16 caracteres generados. No uses la clave habitual de Gmail. No compartas esta contraseña, ni la publiques en Git, ni le agregues el prefijo VITE_.

## Windows

Abre PowerShell en la carpeta del proyecto.

~~~powershell
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
notepad .env.local
~~~

Completa las dos variables, guarda y ejecuta npm run dev. Reinicia el servidor si estaba abierto. Para probar sin enviar correos reales ejecuta node --test tests/contacto.test.mjs.

## Vercel

En el proyecto existente, abre Settings → Environment Variables. Agrega ambas variables en Production. Publica el código completo, incluyendo api/contacto.js, package.json y package-lock.json. Si modificas las variables después de publicar, vuelve a desplegar. No subas .env.local ni solo dist.

Prueba desde la dirección pública con una consulta identificada como prueba y con tu propio correo en el formulario. Comprueba la recepción en Gmail y que Responder muestre la dirección correcta. La aceptación SMTP no garantiza que el mensaje llegue a la bandeja principal. Si hay un rechazo, revisa la actividad de seguridad de la cuenta remitente y los registros de la función. Gmail puede bloquear conexiones desde servidores externos.

La limitación de cinco intentos por IP cada diez minutos y la prevención de duplicados operan por instancia. Para reforzar el control de tráfico configura una regla compartida en Vercel para POST /api/contacto.
