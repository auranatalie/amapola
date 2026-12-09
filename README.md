# Amapola

Amapola es una app para llevar el registro del ciclo menstrual. No tiene anuncios y no hay que crear cuenta.

- Marcas cuándo te llega y cuándo se te acaba, y lo puedes corregir cuando quieras: en el calendario con **Editar periodos**, en Historial, o día por día.
- Predice tu próximo periodo con el promedio de *tus* ciclos (los últimos 6) y te da un rango de fechas.
- Muestra la ovulación y la ventana fértil estimadas (en morado en el calendario).
- Cada día puedes anotar el flujo, las relaciones sexuales (con o sin protección y qué método; en el calendario se ven como un corazón rojo o azul pastel), los síntomas (y agregar los tuyos), el ánimo, el peso y un diario.
- Tiene un historial con la duración de cada ciclo y cada periodo, tus síntomas más frecuentes y una gráfica de peso.
- Te recuerda unos días antes de tu periodo y, si quieres, antes de tu ventana fértil.
- Puedes descargar un respaldo y abrirlo después. Opcionalmente, guarda una copia en Google Drive.

> Las predicciones son estimaciones por calendario. No sirven como método anticonceptivo ni reemplazan una consulta médica.

## Cómo está hecha

Es una app web instalable (PWA) en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

| Archivo | Qué hace |
|---|---|
| `index.html`, `styles.css` | La página y el diseño |
| `js/cycle.js` | Cálculos del ciclo y predicciones (probados en `tests/`) |
| `js/store.js` | Guardado en el celular y respaldos |
| `js/google.js` | Copia en Google Drive |
| `js/app.js` | Pantallas y botones |
| `sw.js` | Funciona sin internet y manda recordatorios en segundo plano |
| `config.js` | El ID de Google (opcional) |

Tus datos se guardan en el navegador del celular (`localStorage`). No hay ningún servidor de Amapola.

## Probarla en el computador

```bash
npm start      # abre http://localhost:8080
npm test       # pruebas de los cálculos
```

## Instalarla en el celular (gratis)

Hay que publicarla en una dirección `https`. La forma más fácil es **GitHub Pages**:

1. Crea una cuenta en github.com, luego un repositorio (por ejemplo `amapola`) y sube estos archivos.
2. En el repositorio, ve a **Settings → Pages** y en *Branch* elige `main` y la carpeta `/ (root)`.
3. Al minuto queda en `https://TU-USUARIO.github.io/amapola/`.
4. Ábrela en Chrome en tu Android, toca el menú **⋮** y luego **Agregar a la pantalla principal** (o **Instalar app**).

## Conectar Google Drive

Es opcional y gratis. Se hace una sola vez:

1. Entra a <https://console.cloud.google.com/> y crea un proyecto llamado *Amapola*.
2. En **APIs y servicios → Biblioteca**, activa **Google Drive API**.
3. En **Google Auth Platform** (pantalla de consentimiento de OAuth), elige el tipo *Externo* y ponle nombre y correo de soporte. En **Público**, agrega tu correo como usuario de prueba.
4. En **Acceso a los datos**, agrega el permiso `.../auth/drive.file`: Amapola solo ve los archivos que ella misma crea.
5. En **Clientes**, crea un *ID de cliente de OAuth* de tipo **Aplicación web**. En *Orígenes de JavaScript autorizados*, pon tu dirección, por ejemplo `https://TU-USUARIO.github.io` (y `http://localhost:8080` para probar en el computador).
6. Copia el ID (termina en `.apps.googleusercontent.com`) y pégalo en `config.js`, en `GOOGLE_CLIENT_ID`.

Después, en **Ajustes → Conectar con Google**, Amapola crea una carpeta **Amapola** en tu Drive con el archivo `amapola-datos.json` y la mantiene al día. Si conectas Google en otro celular, ahí recuperas tus datos.

La sesión de Google dura una hora. Si se vence, toca **Sincronizar** arriba a la derecha.

## Publicarla en Play Store (más adelante)

- Cuenta de desarrollador de Google Play: un solo pago de 25 dólares.
- Si la cuenta es personal, Google exige una prueba cerrada con al menos 12 personas durante 14 días antes de publicar.
- Una app de salud necesita una política de privacidad publicada, el formulario de *Seguridad de los datos* y la declaración de apps de salud. Como los datos no salen del celular ni de tu propio Google, el formulario es sencillo.
- Para empaquetarla hay dos caminos: **TWA** (con PWABuilder o Bubblewrap; reutiliza esta misma web) o **Capacitor** (permite notificaciones programadas nativas, que son más confiables que las de la web).
- Mientras la pantalla de inicio de sesión de Google esté en "modo de prueba", solo pueden conectar Drive hasta 100 personas que agregues por correo. Para abrirla a todo el mundo hay que publicarla en Google Cloud; con el permiso `drive.file` el trámite es sencillo (nombre, logo, política de privacidad y tu dominio).
- Cada persona que la use guarda sus datos en su propio celular (y en su propio Drive, si lo conecta). Nadie más, ni tú, puede ver los datos de otra persona.
