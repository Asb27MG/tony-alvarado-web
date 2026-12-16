# Publicación de Tony Alvarado

La dirección configurada es https://tony-alvarado-web-ty5y.vercel.app/. Si cambia el dominio principal, define SITE_URL en Vercel antes de compilar.

1. Actualiza los archivos del repositorio conectado al proyecto existente en Vercel. Conserva la carpeta .git de tu equipo. Incluye la carpeta scripts.
2. Usa npm run build y el directorio de salida dist. El proceso genera el HTML con el contenido completo, robots.txt y sitemap.xml.
3. En Google Search Console añade una propiedad de prefijo de URL con la dirección completa. Si eliges etiqueta HTML, guarda solo el valor de content en la variable GOOGLE_SITE_VERIFICATION del proyecto en Vercel y vuelve a desplegar. También puedes poner el archivo HTML de verificación en public antes de publicar.
4. Comprueba que la dirección pública muestre Prensa y que /sitemap.xml contenga la dirección principal. Verifica la propiedad, envía sitemap.xml e inspecciona la página de inicio para solicitar indexación si todavía no figura en Google.

Para probar en Windows usa npm ci y npm run dev. Con npm run build y npm run preview puedes probar el resultado de producción. El formulario ofrece Resend y WhatsApp. Consulta RESEND.md antes de publicar.
