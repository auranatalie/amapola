# Amapola

Qué es: app web instalable (PWA) para registrar el ciclo menstrual. Sin anuncios,
sin servidor; los datos quedan en el celular (`localStorage`). Opcional: copia de
seguridad en Google Drive (`drive.file`). Sin Google Calendar.

Dónde vive: GitHub `auranatalie/amapola` (público, se sirve con GitHub Pages en
`https://auranatalie.github.io/amapola/`); copia local en `C:\Repos\auranatalie\amapola`.

Reglas:
- El repo es público: nunca datos reales del ciclo ni nada personal. Las fechas
  de prueba son inventadas.
- Sin dependencias ni compilación. Pruebas: `npm test` (`tests/`).
- El ID de cliente de Google va en `config.js` (es público por diseño); ningún
  secreto va a git.

Pendiente:
1. Instalar en el celular (Chrome → ⋮ → Instalar app).
2. Configurar Google Drive (README, "Conectar Google Drive") y probarlo.
3. Más adelante, Play Store: Capacitor, cuenta de desarrollador (25 USD), prueba
   cerrada 12 personas × 14 días, política de privacidad, declaración de app de salud.
