// Amapola — conexión con Google Drive (copia de seguridad).
// Usa Google Identity Services en el navegador: no hay servidor propio, los datos van
// directo de tu celular a tu cuenta de Google.

import { GOOGLE_CLIENT_ID, GOOGLE_SCOPE } from '../config.js';

const DRIVE = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER = 'Amapola';
const FILE = 'amapola-datos.json';

let token = null;
let tokenExp = 0;
let gis = null;

export class NeedAuth extends Error {
  constructor() { super('Hace falta volver a conectar con Google'); this.name = 'NeedAuth'; }
}

export const available = () => Boolean(GOOGLE_CLIENT_ID);
export const hasToken = () => Boolean(token) && Date.now() < tokenExp - 60000;
export const forget = () => { token = null; tokenExp = 0; };

function loadGis() {
  if (!gis) {
    gis = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = resolve;
      s.onerror = () => { gis = null; reject(new Error('No se pudo cargar Google. Revisa tu conexión.')); };
      document.head.appendChild(s);
    });
  }
  return gis;
}

// Abre la ventana de Google. Hay que llamarla desde un toque del usuario.
export async function signIn({ hint = '', prompt } = {}) {
  await loadGis();
  const oauth = window.google.accounts.oauth2;
  return new Promise((resolve, reject) => {
    const client = oauth.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_SCOPE,
      include_granted_scopes: true,
      ...(hint ? { hint } : {}),
      ...(prompt != null ? { prompt } : {}),
      callback: r => {
        if (r.error) return reject(new Error(r.error_description || 'Google no dio permiso'));
        token = r.access_token;
        tokenExp = Date.now() + (Number(r.expires_in) || 3600) * 1000;
        resolve({ drive: oauth.hasGrantedAllScopes(r, GOOGLE_SCOPE) });
      },
      error_callback: e =>
        reject(new Error(e && e.type === 'popup_closed' ? 'Se cerró la ventana de Google' : 'No se pudo conectar con Google')),
    });
    client.requestAccessToken();
  });
}

async function api(url, opts = {}) {
  if (!hasToken()) throw new NeedAuth();
  const r = await fetch(url, { ...opts, headers: { Authorization: `Bearer ${token}`, ...(opts.headers || {}) } });
  if (r.status === 401) { forget(); throw new NeedAuth(); }
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    throw new Error(`Google respondió ${r.status}. ${t.slice(0, 160)}`);
  }
  if (r.status === 204) return null;
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}

const json = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const q = s => encodeURIComponent(s);

export async function whoAmI() {
  const r = await api(`${DRIVE}/about?fields=user(emailAddress,displayName)`);
  return r.user;
}

// ---------- Drive ----------

export async function findOrCreateFolder() {
  const r = await api(`${DRIVE}/files?spaces=drive&fields=files(id)&q=${q(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`)}`);
  if (r.files.length) return r.files[0].id;
  const c = await api(`${DRIVE}/files?fields=id`, json({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }));
  return c.id;
}

export async function findBackup(folderId) {
  const r = await api(`${DRIVE}/files?orderBy=modifiedTime desc&fields=files(id,modifiedTime)&q=${q(`name='${FILE}' and '${folderId}' in parents and trashed=false`)}`);
  return r.files[0] || null;
}

export const getMeta = id => api(`${DRIVE}/files/${id}?fields=id,modifiedTime,trashed`);
export const download = id => api(`${DRIVE}/files/${id}?alt=media`);

export async function upload(folderId, fileId, obj) {
  const body = JSON.stringify(obj);
  if (fileId) {
    return api(`${UPLOAD}/files/${fileId}?uploadType=media&fields=id,modifiedTime`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body,
    });
  }
  const b = `amapola${Math.random().toString(36).slice(2)}`;
  const meta = { name: FILE, parents: [folderId], mimeType: 'application/json' };
  const multipart =
    `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`;
  return api(`${UPLOAD}/files?uploadType=multipart&fields=id,modifiedTime`, {
    method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body: multipart,
  });
}
