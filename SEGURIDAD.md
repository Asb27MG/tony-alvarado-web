# Contacto y seguridad

Esta versión parte de la integración con Gmail y conserva la prueba local opcional con CONTACT_TEST_TO. La dirección en Vercel sigue siendo arpatony@gmail.com. No incluyas .env.local en Git.

## Publicación

Copia el contenido en el proyecto conservando .git y .env.local. Incluye shared/contact.js, shared/contact.d.ts, api/contacto.js, src, tests y vercel.json al publicar en la rama de producción. Si tienes un vercel.json personalizado, combina sus reglas antes de subirlo. Mantén GMAIL_USER y GMAIL_APP_PASSWORD solo en las variables privadas del servidor.

Para comprobarlo localmente ejecuta npm ci, node --test tests/contacto.test.mjs y npm run build. Inicia con npm run dev. Las cabeceras de vercel.json se aplican en Vercel. Después del despliegue comprueba la portada, la reproducción de YouTube, la navegación móvil y los dos botones de contacto.

## Alcance

- El navegador filtra los datos. El servidor repite las comprobaciones por separado y rechaza campos inesperados. WhatsApp abre un mensaje editable por el visitante.
- Nombre admite letras, tildes y espacios. Ciudad y país también admite una coma. Teléfono es opcional y acepta entre 7 y 15 cifras. Los números pegados conservan sus dígitos. La validación de correo comprueba la sintaxis, no demuestra la existencia ni la titularidad del buzón.
- El correo se prepara con campos de texto escapados y un destinatario fijado por el servidor. Los detalles admiten texto y números con un máximo de 2500 caracteres.
- La política de contenido restringe scripts externos y marcos. Mantiene YouTube y los estilos de React. La cuenta de GitHub, la de Vercel y la de Gmail deben tener verificación en dos pasos y acceso limitado.
- El límite de envíos se aplica por instancia y puede reiniciarse. Para limitar envíos en todas las instancias configura una regla de frecuencia en el firewall de Vercel para POST /api/contacto. No se configuró una regla externa ni un CAPTCHA.
