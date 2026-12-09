// Configuración de Google (opcional).
// Mientras GOOGLE_CLIENT_ID esté vacío, Amapola funciona igual, solo que sin copia en Drive.
// Cómo conseguir el ID: mira la sección "Conectar Google Drive" del README.md.

export const GOOGLE_CLIENT_ID = '';

// Solo los archivos que crea Amapola (no puede ver el resto de tu Drive).
export const GOOGLE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
