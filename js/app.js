// Amapola — interfaz.
import * as C from './cycle.js';
import * as G from './google.js';
import * as Store from './store.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => C.todayStr();
const PREVIEW = (() => { try { return window.top !== window.self; } catch { return true; } })();

// ---------- Textos y fechas en español ----------
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const parts = s => { const [y, m, d] = s.split('-').map(Number); return { y, m: m - 1, d, w: new Date(y, m - 1, d).getDay() }; };
const fShort = s => { const p = parts(s); return `${DIAS_C[p.w]} ${p.d} ${MESES_C[p.m]}`; };
const fLong = s => { const p = parts(s); return `${DIAS[p.w]} ${p.d} de ${MESES[p.m]}`; };
const fDM = s => { const p = parts(s); return `${p.d} ${MESES_C[p.m]}`; };
const fRange = (a, b) => {
  const x = parts(a), y = parts(b);
  if (a === b) return fDM(a);
  return x.m === y.m && x.y === y.y ? `${x.d}–${y.d} ${MESES_C[y.m]}` : `${fDM(a)} – ${fDM(b)}`;
};
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

const SYMPTOMS = ['Cólicos', 'Dolor de cabeza', 'Hinchazón', 'Senos sensibles', 'Acné', 'Cansancio', 'Dolor de espalda', 'Náuseas', 'Antojos', 'Manchado', 'Flujo', 'Insomnio', 'Diarrea', 'Estreñimiento', 'Mareo'];
const MOODS = ['Alegría', 'Calma', 'Energía', 'Sensibilidad', 'Tristeza', 'Ansiedad', 'Irritabilidad', 'Estrés', 'Sin ganas'];
const FLOWS = [['ligero', 'Ligero'], ['medio', 'Medio'], ['abundante', 'Abundante']];
const METHODS = [['condon', 'Condón'], ['pastilla', 'Pastilla'], ['diu', 'DIU'], ['implante', 'Implante'], ['inyeccion', 'Inyección'], ['otro', 'Otro']];
const methodName = k => (METHODS.find(m => m[0] === k) || [, ''])[1];

// ---------- Íconos ----------
const svg = (p, cls = '') => `<svg viewBox="0 0 24 24" class="ic ${cls}" aria-hidden="true">${p}</svg>`;
const I = {
  hoy: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" class="f"/>'),
  cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  hist: svg('<path d="M5 19.5V12M12 19.5V5M19 19.5v-6"/>'),
  ajustes: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'),
  prev: svg('<path d="M15 5l-7 7 7 7"/>'),
  next: svg('<path d="M9 5l7 7-7 7"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  heart: svg('<path class="f" d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>'),
  cloud: svg('<path d="M7 18.5h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.4 9.2 4.7 4.7 0 0 0 7 18.5z"/>'),
  bell: svg('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>'),
};
const POPPY = `<svg viewBox="-100 -100 200 200" class="poppy" aria-hidden="true"><path d="M40.2,-29.2 C46.8,-33.7 47.0,-30.4 50.0,-30.5 C53.0,-30.5 55.7,-30.0 58.3,-29.3 C60.9,-28.7 63.1,-27.6 65.4,-26.5 C67.7,-25.4 70.0,-24.1 72.3,-22.7 C74.6,-21.3 77.0,-19.7 79.2,-18.0 C81.4,-16.2 83.7,-14.3 85.5,-12.3 C87.2,-10.2 88.8,-7.9 89.8,-5.5 C90.7,-3.2 91.1,-0.6 91.1,1.8 C91.1,4.2 90.4,6.7 89.7,9.1 C89.1,11.4 88.0,13.7 87.2,16.0 C86.5,18.3 85.7,20.5 85.2,22.9 C84.6,25.2 84.4,27.6 84.0,30.0 C83.6,32.4 83.4,35.0 82.8,37.4 C82.1,39.8 81.3,42.2 80.0,44.3 C78.7,46.3 76.9,48.2 74.9,49.8 C72.9,51.3 70.4,52.5 68.0,53.6 C65.6,54.6 62.9,55.4 60.5,56.2 C58.1,57.0 55.8,57.8 53.6,58.6 C51.4,59.4 49.5,60.3 47.4,61.0 C45.3,61.7 43.3,62.5 41.0,62.7 C38.8,63.0 36.5,63.1 34.1,62.6 C31.6,62.1 29.0,61.1 26.5,59.7 C24.0,58.3 21.4,56.4 19.0,54.3 C16.7,52.3 14.4,49.8 12.4,47.4 C10.4,45.0 8.2,46.0 7.0,39.7 C5.8,33.4 4.4,16.8 5.0,9.6 C5.5,2.4 4.4,3.0 10.2,-3.4 C16.1,-9.9 33.5,-24.7 40.2,-29.2Z" fill="#d0261b" /><path d="M-35.1,33.9 C-40.9,39.2 -41.7,36.0 -44.7,36.5 C-47.7,36.9 -50.5,36.7 -53.1,36.4 C-55.8,36.1 -58.2,35.3 -60.7,34.5 C-63.2,33.7 -65.6,32.6 -68.2,31.5 C-70.7,30.3 -73.3,29.1 -75.8,27.6 C-78.3,26.1 -80.9,24.4 -83.0,22.6 C-85.1,20.7 -87.0,18.5 -88.3,16.2 C-89.6,13.9 -90.3,11.4 -90.7,8.9 C-91.0,6.4 -90.7,3.8 -90.4,1.3 C-90.1,-1.3 -89.4,-3.7 -88.9,-6.2 C-88.5,-8.7 -88.1,-11.1 -87.8,-13.6 C-87.6,-16.1 -87.6,-18.6 -87.5,-21.2 C-87.4,-23.7 -87.6,-26.5 -87.2,-29.0 C-86.8,-31.6 -86.3,-34.2 -85.3,-36.5 C-84.2,-38.9 -82.6,-41.1 -80.7,-42.9 C-78.9,-44.8 -76.5,-46.4 -74.2,-47.8 C-71.9,-49.2 -69.3,-50.4 -66.9,-51.5 C-64.6,-52.7 -62.3,-53.8 -60.2,-54.9 C-58.0,-56.0 -56.0,-57.3 -53.9,-58.2 C-51.8,-59.2 -49.8,-60.3 -47.5,-60.8 C-45.3,-61.4 -42.8,-61.8 -40.3,-61.5 C-37.7,-61.3 -34.9,-60.6 -32.1,-59.5 C-29.4,-58.3 -26.5,-56.6 -23.9,-54.8 C-21.3,-52.9 -18.7,-50.6 -16.5,-48.3 C-14.2,-46.0 -12.0,-47.4 -10.2,-40.9 C-8.4,-34.4 -5.9,-16.9 -5.8,-9.3 C-5.7,-1.6 -4.9,-2.4 -9.8,4.8 C-14.7,12.0 -29.3,28.6 -35.1,33.9Z" fill="#d0261b" /><path d="M-24.2,-38.7 C-27.9,-45.0 -25.0,-45.4 -24.9,-48.4 C-24.7,-51.4 -24.1,-54.1 -23.3,-56.6 C-22.6,-59.2 -21.5,-61.5 -20.2,-63.8 C-19.0,-66.2 -17.6,-68.5 -16.1,-70.9 C-14.6,-73.2 -12.9,-75.7 -11.0,-78.1 C-9.1,-80.4 -7.0,-82.8 -4.7,-84.7 C-2.5,-86.5 0.0,-88.2 2.5,-89.3 C5.0,-90.3 7.6,-90.8 10.2,-90.9 C12.7,-91.0 15.3,-90.3 17.8,-89.8 C20.3,-89.2 22.6,-88.3 25.1,-87.6 C27.6,-86.9 30.0,-86.2 32.5,-85.7 C35.1,-85.1 37.8,-84.9 40.5,-84.5 C43.2,-84.0 46.1,-83.8 48.7,-83.1 C51.4,-82.3 54.2,-81.5 56.5,-80.1 C58.8,-78.7 60.9,-76.8 62.6,-74.7 C64.4,-72.5 65.7,-69.9 66.9,-67.4 C68.2,-64.9 69.0,-62.1 70.0,-59.6 C71.0,-57.0 71.8,-54.5 72.7,-52.1 C73.7,-49.6 74.7,-47.4 75.5,-45.0 C76.2,-42.6 77.1,-40.2 77.3,-37.7 C77.5,-35.2 77.6,-32.5 76.9,-29.8 C76.2,-27.1 75.0,-24.3 73.4,-21.6 C71.7,-18.9 69.4,-16.2 67.0,-13.7 C64.5,-11.3 61.6,-9.0 58.7,-7.0 C55.7,-5.0 57.3,-2.2 49.3,-1.7 C41.3,-1.2 19.4,-2.3 10.7,-3.9 C2.0,-5.5 3.1,-5.3 -2.8,-11.1 C-8.6,-16.9 -20.5,-32.5 -24.2,-38.7Z" fill="#d0261b" /><path d="M29.1,34.6 C33.5,40.2 30.7,41.1 30.9,44.1 C31.1,47.0 30.8,49.7 30.3,52.4 C29.8,55.0 29.0,57.3 28.0,59.8 C27.1,62.3 26.0,64.7 24.7,67.2 C23.4,69.7 22.0,72.4 20.4,74.9 C18.7,77.4 16.9,80.1 14.8,82.1 C12.8,84.2 10.5,86.2 8.1,87.5 C5.7,88.8 3.1,89.5 0.5,89.9 C-2.1,90.2 -4.7,89.9 -7.3,89.6 C-9.8,89.3 -12.3,88.5 -14.9,88.1 C-17.4,87.6 -19.9,87.1 -22.6,86.9 C-25.2,86.6 -27.9,86.6 -30.6,86.4 C-33.4,86.3 -36.3,86.3 -39.1,85.8 C-41.8,85.3 -44.7,84.7 -47.1,83.5 C-49.6,82.3 -51.9,80.6 -53.8,78.6 C-55.8,76.6 -57.3,74.1 -58.8,71.7 C-60.3,69.3 -61.4,66.6 -62.6,64.1 C-63.8,61.6 -64.9,59.2 -66.0,56.8 C-67.2,54.5 -68.4,52.3 -69.4,50.0 C-70.4,47.7 -71.4,45.4 -71.9,42.9 C-72.4,40.4 -72.6,37.7 -72.2,35.0 C-71.8,32.3 -70.9,29.3 -69.5,26.5 C-68.1,23.7 -66.1,20.8 -63.8,18.2 C-61.6,15.6 -59.0,13.1 -56.3,10.9 C-53.5,8.7 -55.2,6.0 -47.5,5.0 C-39.8,4.0 -18.7,3.7 -10.1,4.6 C-1.5,5.5 -2.5,5.4 4.1,10.4 C10.6,15.4 24.6,29.0 29.1,34.6Z" fill="#d0261b" /><path d="M8.6,-26.4 C10.0,-30.5 11.1,-29.3 12.4,-30.4 C13.7,-31.5 15.0,-32.2 16.2,-32.8 C17.5,-33.5 18.8,-33.8 20.2,-34.2 C21.5,-34.7 22.9,-35.0 24.4,-35.3 C25.9,-35.6 27.5,-36.0 29.1,-36.2 C30.7,-36.4 32.4,-36.6 34.0,-36.5 C35.5,-36.4 37.1,-36.2 38.4,-35.6 C39.7,-35.1 40.7,-34.3 41.6,-33.3 C42.5,-32.4 43.0,-31.2 43.6,-30.0 C44.1,-28.9 44.5,-27.6 45.0,-26.4 C45.5,-25.2 46.1,-24.1 46.8,-23.1 C47.5,-22.0 48.4,-21.0 49.3,-20.0 C50.2,-19.0 51.3,-18.0 52.1,-16.8 C52.9,-15.7 53.7,-14.5 54.0,-13.2 C54.4,-12.0 54.4,-10.5 54.2,-9.2 C54.0,-7.8 53.4,-6.4 52.9,-5.0 C52.3,-3.7 51.5,-2.4 50.9,-1.1 C50.3,0.1 49.7,1.3 49.2,2.5 C48.7,3.6 48.4,4.8 47.9,5.9 C47.4,7.0 47.1,8.2 46.4,9.2 C45.7,10.2 44.8,11.2 43.7,12.0 C42.5,12.8 41.0,13.5 39.4,14.0 C37.8,14.4 35.8,14.7 33.9,14.9 C32.0,15.0 30.0,15.0 28.0,14.8 C26.1,14.6 25.9,16.1 22.3,13.9 C18.7,11.8 9.3,5.1 6.2,1.8 C3.1,-1.4 3.2,-0.7 3.6,-5.4 C4.0,-10.1 7.1,-22.2 8.6,-26.4Z" fill="#a11b12" /><path d="M26.0,6.0 C30.2,7.1 29.1,8.3 30.2,9.5 C31.3,10.6 32.1,11.9 32.8,13.1 C33.4,14.3 33.8,15.6 34.3,16.9 C34.8,18.2 35.1,19.5 35.5,21.0 C35.9,22.5 36.3,24.0 36.6,25.6 C36.9,27.2 37.2,29.0 37.1,30.5 C37.1,32.1 36.9,33.7 36.5,35.0 C36.0,36.3 35.2,37.4 34.2,38.3 C33.3,39.2 32.1,39.8 30.9,40.5 C29.8,41.1 28.5,41.5 27.3,42.1 C26.2,42.7 25.1,43.3 24.0,44.0 C23.0,44.8 22.0,45.8 21.0,46.7 C20.0,47.7 19.0,48.8 17.9,49.6 C16.7,50.5 15.5,51.3 14.2,51.7 C12.9,52.1 11.5,52.2 10.1,52.1 C8.7,51.9 7.3,51.3 5.9,50.8 C4.5,50.3 3.2,49.5 1.9,48.9 C0.6,48.3 -0.6,47.8 -1.8,47.3 C-3.0,46.8 -4.2,46.6 -5.3,46.1 C-6.5,45.7 -7.6,45.4 -8.7,44.7 C-9.7,44.0 -10.8,43.2 -11.6,42.1 C-12.4,41.0 -13.1,39.5 -13.6,37.9 C-14.2,36.3 -14.5,34.4 -14.6,32.5 C-14.8,30.7 -14.7,28.7 -14.6,26.8 C-14.5,24.9 -15.9,24.7 -13.8,21.2 C-11.6,17.7 -5.0,9.0 -1.8,6.0 C1.4,3.0 0.8,3.1 5.4,3.1 C10.1,3.1 21.9,4.9 26.0,6.0Z" fill="#a11b12" /><path d="M-7.8,27.1 C-9.1,31.4 -10.3,30.2 -11.5,31.4 C-12.8,32.5 -14.1,33.3 -15.4,34.0 C-16.7,34.7 -17.9,35.1 -19.3,35.6 C-20.7,36.1 -22.1,36.4 -23.6,36.8 C-25.1,37.2 -26.7,37.6 -28.3,37.9 C-29.9,38.1 -31.7,38.4 -33.3,38.4 C-34.9,38.3 -36.5,38.1 -37.8,37.6 C-39.1,37.1 -40.2,36.3 -41.1,35.4 C-42.1,34.5 -42.7,33.3 -43.3,32.1 C-43.9,30.9 -44.3,29.6 -44.9,28.5 C-45.5,27.3 -46.1,26.2 -46.8,25.2 C-47.6,24.1 -48.6,23.2 -49.5,22.1 C-50.4,21.1 -51.6,20.1 -52.4,19.0 C-53.3,17.9 -54.1,16.7 -54.5,15.4 C-54.9,14.1 -55.0,12.7 -54.9,11.3 C-54.7,9.9 -54.2,8.4 -53.6,7.0 C-53.1,5.6 -52.4,4.3 -51.8,3.0 C-51.2,1.7 -50.6,0.4 -50.2,-0.8 C-49.7,-2.0 -49.4,-3.2 -49.0,-4.3 C-48.5,-5.5 -48.2,-6.6 -47.5,-7.7 C-46.8,-8.8 -46.0,-9.8 -44.9,-10.7 C-43.7,-11.5 -42.2,-12.3 -40.6,-12.8 C-38.9,-13.4 -37.0,-13.7 -35.0,-13.9 C-33.1,-14.1 -31.0,-14.2 -29.1,-14.1 C-27.1,-14.0 -27.0,-15.5 -23.2,-13.4 C-19.4,-11.3 -9.7,-4.8 -6.4,-1.6 C-3.1,1.5 -3.2,0.8 -3.5,5.6 C-3.7,10.4 -6.4,22.8 -7.8,27.1Z" fill="#a11b12" /><path d="M-25.6,-5.5 C-29.7,-6.4 -28.7,-7.6 -29.8,-8.7 C-30.9,-9.8 -31.7,-11.0 -32.4,-12.2 C-33.1,-13.4 -33.5,-14.6 -34.0,-15.8 C-34.5,-17.1 -34.9,-18.4 -35.3,-19.8 C-35.7,-21.2 -36.2,-22.7 -36.5,-24.2 C-36.8,-25.8 -37.2,-27.5 -37.2,-29.0 C-37.2,-30.5 -37.1,-32.0 -36.7,-33.3 C-36.3,-34.6 -35.5,-35.7 -34.7,-36.6 C-33.8,-37.5 -32.6,-38.1 -31.5,-38.8 C-30.4,-39.4 -29.2,-39.8 -28.1,-40.4 C-27.0,-41.0 -25.9,-41.6 -24.9,-42.4 C-24.0,-43.2 -23.1,-44.1 -22.1,-45.1 C-21.2,-46.0 -20.3,-47.2 -19.3,-48.0 C-18.2,-48.9 -17.1,-49.8 -15.8,-50.2 C-14.6,-50.6 -13.2,-50.8 -11.9,-50.7 C-10.5,-50.6 -9.1,-50.0 -7.7,-49.6 C-6.4,-49.1 -5.1,-48.4 -3.8,-47.8 C-2.6,-47.3 -1.4,-46.8 -0.2,-46.4 C1.0,-46.0 2.1,-45.8 3.2,-45.4 C4.4,-45.1 5.5,-44.8 6.5,-44.2 C7.6,-43.6 8.6,-42.9 9.4,-41.8 C10.3,-40.7 11.0,-39.3 11.6,-37.8 C12.1,-36.3 12.5,-34.4 12.7,-32.6 C13.0,-30.8 13.0,-28.8 13.0,-27.0 C12.9,-25.1 14.3,-25.0 12.4,-21.5 C10.5,-18.0 4.4,-9.0 1.5,-5.9 C-1.5,-2.8 -0.9,-3.0 -5.4,-2.9 C-9.9,-2.8 -21.6,-4.5 -25.6,-5.5Z" fill="#a11b12" /><circle r="22" fill="#141010"/><g stroke="#141010" stroke-width="2" stroke-linecap="round" fill="#141010"><line x1="18.0" y1="-0.9" x2="33.9" y2="-1.7"/><circle cx="33.9" cy="-1.7" r="1.98"/><line x1="17.8" y1="2.8" x2="32.2" y2="5.1"/><circle cx="32.2" cy="5.1" r="2.24"/><line x1="16.9" y1="6.2" x2="30.7" y2="11.3"/><circle cx="30.7" cy="11.3" r="2.47"/><line x1="15.3" y1="9.5" x2="27.4" y2="17.1"/><circle cx="27.4" cy="17.1" r="2.35"/><line x1="12.9" y1="12.5" x2="20.9" y2="20.3"/><circle cx="20.9" cy="20.3" r="2.07"/><line x1="10.5" y1="14.6" x2="19.0" y2="26.2"/><circle cx="19.0" cy="26.2" r="1.74"/><line x1="7.7" y1="16.3" x2="13.2" y2="27.8"/><circle cx="13.2" cy="27.8" r="2.65"/><line x1="4.4" y1="17.5" x2="6.9" y2="27.5"/><circle cx="6.9" cy="27.5" r="2.22"/><line x1="0.9" y1="18.0" x2="1.6" y2="32.3"/><circle cx="1.6" cy="32.3" r="2.36"/><line x1="-1.8" y1="17.9" x2="-3.4" y2="33.7"/><circle cx="-3.4" cy="33.7" r="2.63"/><line x1="-4.7" y1="17.4" x2="-7.8" y2="28.8"/><circle cx="-7.8" cy="28.8" r="2.56"/><line x1="-7.8" y1="16.2" x2="-12.3" y2="25.8"/><circle cx="-12.3" cy="25.8" r="1.99"/><line x1="-10.7" y1="14.4" x2="-17.6" y2="23.7"/><circle cx="-17.6" cy="23.7" r="2.66"/><line x1="-13.4" y1="12.1" x2="-24.2" y2="21.8"/><circle cx="-24.2" cy="21.8" r="2.60"/><line x1="-14.9" y1="10.1" x2="-24.3" y2="16.6"/><circle cx="-24.3" cy="16.6" r="2.27"/><line x1="-16.8" y1="6.5" x2="-28.4" y2="11.0"/><circle cx="-28.4" cy="11.0" r="1.88"/><line x1="-17.8" y1="2.6" x2="-27.6" y2="4.0"/><circle cx="-27.6" cy="4.0" r="2.06"/><line x1="-18.0" y1="0.3" x2="-32.1" y2="0.5"/><circle cx="-32.1" cy="0.5" r="2.65"/><line x1="-17.7" y1="-3.3" x2="-28.2" y2="-5.3"/><circle cx="-28.2" cy="-5.3" r="2.11"/><line x1="-16.9" y1="-6.1" x2="-28.3" y2="-10.2"/><circle cx="-28.3" cy="-10.2" r="2.13"/><line x1="-15.5" y1="-9.2" x2="-26.8" y2="-16.0"/><circle cx="-26.8" cy="-16.0" r="2.32"/><line x1="-13.6" y1="-11.8" x2="-25.6" y2="-22.1"/><circle cx="-25.6" cy="-22.1" r="2.16"/><line x1="-10.3" y1="-14.7" x2="-18.3" y2="-26.2"/><circle cx="-18.3" cy="-26.2" r="2.35"/><line x1="-8.0" y1="-16.1" x2="-13.8" y2="-27.8"/><circle cx="-13.8" cy="-27.8" r="2.40"/><line x1="-4.2" y1="-17.5" x2="-7.0" y2="-29.5"/><circle cx="-7.0" cy="-29.5" r="2.42"/><line x1="-2.1" y1="-17.9" x2="-3.7" y2="-31.4"/><circle cx="-3.7" cy="-31.4" r="2.05"/><line x1="1.4" y1="-17.9" x2="2.3" y2="-30.2"/><circle cx="2.3" cy="-30.2" r="2.51"/><line x1="5.6" y1="-17.1" x2="8.8" y2="-26.9"/><circle cx="8.8" cy="-26.9" r="2.54"/><line x1="7.3" y1="-16.4" x2="12.4" y2="-27.7"/><circle cx="12.4" cy="-27.7" r="1.84"/><line x1="10.2" y1="-14.8" x2="19.6" y2="-28.4"/><circle cx="19.6" cy="-28.4" r="1.91"/><line x1="13.5" y1="-11.9" x2="21.3" y2="-18.9"/><circle cx="21.3" cy="-18.9" r="2.16"/><line x1="15.4" y1="-9.3" x2="24.3" y2="-14.8"/><circle cx="24.3" cy="-14.8" r="2.65"/><line x1="17.0" y1="-5.9" x2="31.9" y2="-11.0"/><circle cx="31.9" cy="-11.0" r="2.61"/><line x1="17.8" y1="-2.6" x2="32.5" y2="-4.7"/><circle cx="32.5" cy="-4.7" r="1.97"/></g></svg>`;

// ---------- Estado ----------
let { data, persistent } = Store.load();
let A = null;
let view = ['hoy', 'calendario', 'historial', 'ajustes'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'hoy';
let calMonth = null;
let editMode = false;
let sync = { s: 'idle', msg: '' };
let lastDay = today();

const recompute = () => { A = C.analyze(data.periods, data.settings, today()); };

function save({ silent = false } = {}) {
  data.updatedAt = Date.now();
  data.google.dirty = true;
  if (!Store.save(data)) persistent = false;
  recompute();
  updateReminders();
  if (!silent) scheduleSync();
}

// ---------- Render principal ----------
const root = document.getElementById('app');

function render() {
  recompute();
  document.body.dataset.view = view;
  if (!data.onboarded) { root.innerHTML = onboardingHTML(); return; }
  const views = { hoy: hoyHTML, calendario: calHTML, historial: histHTML, ajustes: ajustesHTML };
  root.innerHTML = `${headerHTML()}<main class="main" id="main">${views[view]()}</main>${tabsHTML()}`;
}

function headerHTML() {
  return `<header class="top">
    <div class="brand">${POPPY}<span>Amapola</span></div>
    ${syncChipHTML()}
  </header>${PREVIEW ? '<p class="preview">Vista previa: lo que registres aquí es solo de prueba.</p>' : ''}`;
}

function syncChipHTML() {
  if (!data.google.connected || !G.available()) return '<span id="syncchip"></span>';
  const t = { idle: 'Sincronizar', auth: 'Sincronizar', syncing: 'Sincronizando…', ok: 'Al día', error: 'Reintentar' }[sync.s];
  return `<button id="syncchip" class="sync ${sync.s}" data-act="sync" ${sync.s === 'syncing' ? 'disabled' : ''}>${I.cloud}<span>${t}</span></button>`;
}
const refreshSyncChip = () => { const el = $('#syncchip'); if (el) el.outerHTML = syncChipHTML(); };

function tabsHTML() {
  const tabs = [['hoy', 'Hoy', I.hoy], ['calendario', 'Calendario', I.cal], ['historial', 'Historial', I.hist], ['ajustes', 'Ajustes', I.ajustes]];
  return `<nav class="tabs" aria-label="Secciones">${tabs.map(([k, l, ic]) =>
    `<button data-act="tab" data-v="${k}" ${view === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></button>`).join('')}</nav>`;
}

// ---------- Bienvenida ----------
function onboardingHTML() {
  const t = today();
  return `<section class="onb">
    ${PREVIEW ? '<p class="preview flat">Vista previa: lo que registres aquí es solo de prueba.</p>' : ''}
    <div class="onb-logo">${POPPY}</div>
    <h1>Hola, soy Amapola</h1>
    <p class="lead">Tu ciclo y tu diario, sin anuncios. Todo se guarda en tu celular y lo puedes cambiar cuando quieras.</p>
    <form id="onb" class="form" novalidate>
      <label><span class="lbl">¿Cuándo empezó tu último periodo?</span><input type="date" id="o-s" max="${t}" required></label>
      <label><span class="lbl">¿Cuándo terminó?</span><input type="date" id="o-e" max="${t}"></label>
      <label class="check"><input type="checkbox" id="o-on"> <span>Todavía lo tengo</span></label>
      <label><span class="lbl">¿Cada cuántos días te llega, más o menos?</span><input type="number" id="o-c" value="28" min="18" max="60" inputmode="numeric"></label>
      <p class="hint">Si no sabes, deja 28. Amapola aprende de lo que registres. Después puedes agregar periodos anteriores en Historial.</p>
      <p class="err" id="o-err" role="alert"></p>
      <button class="btn block" type="submit">Empezar</button>
    </form>
    <label class="link center">¿Tienes un respaldo? Ábrelo aquí<input type="file" accept="application/json,.json" data-import hidden></label>
  </section>`;
}

function submitOnboarding(e) {
  e.preventDefault();
  const s = $('#o-s').value, en = $('#o-e').value, on = $('#o-on').checked;
  const c = Math.round(Number($('#o-c').value) || 28);
  const err = $('#o-err');
  if (!C.isDate(s) || s > today()) return (err.textContent = 'Elige la fecha en que empezó tu último periodo.');
  if (!on && (!C.isDate(en) || en < s || en > today())) return (err.textContent = 'Elige cuándo terminó (o marca “Todavía lo tengo”).');
  if (!on && C.diffDays(en, s) > 15) return (err.textContent = 'Revisa las fechas: ese periodo dura más de 15 días.');
  data.periods = C.normalize([{ start: s, end: on ? null : en }]);
  data.settings.cycleLength = Math.min(60, Math.max(18, c));
  data.onboarded = true;
  save();
  render();
}

// ---------- Hoy ----------
function ringSVG() {
  const n = Math.max(A.avgCycle, A.cycleDay);
  const R = 120, c = 150;
  const r = Math.min(9, ((Math.PI * R) / n) * 0.7);
  const t = today();
  let dots = '', todayDot = '';
  for (let i = 0; i < n; i++) {
    const d = C.addDays(A.lastStart, i);
    const m = C.dayMarks(A, d);
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = (c + R * Math.cos(a)).toFixed(1), y = (c + R * Math.sin(a)).toFixed(1);
    const cls = m.period ? 'r-per' : m.predPeriod ? 'r-pred' : m.ov ? 'r-ov' : m.fertile ? 'r-fert' : 'r-base';
    dots += `<circle class="${cls}" style="--i:${i}" cx="${x}" cy="${y}" r="${r.toFixed(1)}"/>`;
    if (d === t) todayDot = `<circle class="r-today" cx="${x}" cy="${y}" r="${(r + 5).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 300 300" class="ring" aria-hidden="true">${dots}${todayDot}</svg>`;
}

function ringCenter() {
  if (A.inPeriod) return `<b>Día ${A.periodDay}</b><span>de tu periodo</span>`;
  if (A.late) return `<b>+${A.late}</b><span>${A.late === 1 ? 'día de retraso' : 'días de retraso'}</span>`;
  return `<b>Día ${A.cycleDay}</b><span>de tu ciclo</span>`;
}

function statusText() {
  if (A.inPeriod && A.ongoing) return `Tienes el periodo. Suele durarte unos ${A.avgPeriod} días.`;
  if (A.inPeriod) return 'Hoy está marcado como día de periodo.';
  if (A.late) return 'Unos días de retraso pueden ser normales. Marca el día en que te llegue y Amapola se ajusta.';
  if (A.daysUntil === 0) return 'Tu periodo podría llegar hoy.';
  if (A.daysUntil === 1) return 'Tu periodo podría llegar mañana.';
  return `Faltan ${A.daysUntil} días para tu próximo periodo.`;
}

const fertWord = m => (m.fertile ? `Fertilidad estimada hoy: ${m.fertile}` : 'Fertilidad estimada hoy: baja');

function confidenceText() {
  if (!A.basedOn) return 'Por ahora uso un ciclo de ' + A.avgCycle + ' días. Agrega tus periodos anteriores en Historial para que la predicción se ajuste a ti.';
  if (A.basedOn < 3) return `Basado en ${plural(A.basedOn, 'ciclo', 'ciclos')}. Mejora con cada periodo que registres.`;
  return `Basado en tus últimos ${A.basedOn} ciclos.`;
}

function reminderBanner() {
  const t = today();
  const due = C.reminders(A, data.settings, t).filter(r => r.date <= t && t <= r.until);
  return due.map(r => { const x = reminderText(r); return `<div class="banner">${I.bell}<div><b>${esc(x.title)}</b><span>${esc(x.body)}</span></div></div>`; }).join('');
}

function hoyHTML() {
  if (A.empty) {
    return `<section class="hero empty"><div class="onb-logo sm">${POPPY}</div>
      <h1>Sin periodos registrados</h1><p class="lead">Marca cuándo te llegó para ver tus predicciones.</p>
      <div class="actions"><button class="btn red" data-act="start-today">Me llegó hoy</button><button class="btn" data-act="start-other">Otro día</button></div></section>`;
  }
  const t = today();
  const m = C.dayMarks(A, t);
  const e = data.days[t] || {};
  const tooLong = A.ongoing && A.inPeriod && A.periodDay > Math.max(A.avgPeriod + 3, 8);
  const main = A.ongoing && A.inPeriod
    ? `<button class="btn red" data-act="end-today">Se me acabó hoy</button>`
    : `<button class="btn red" data-act="start-today">Me llegó hoy</button>`;
  const other = A.ongoing && A.inPeriod
    ? `<button class="link" data-act="end-other">Se acabó otro día</button>`
    : `<button class="link" data-act="start-other">Me llegó otro día</button>`;
  const f = A.fertile;
  const fertileLabel = f && f.fertileStart <= t ? 'Ventana fértil (ahora)' : 'Próxima ventana fértil';
  const summary = daySummary(e);
  return `
  ${reminderBanner()}
  <section class="hero">
    <div class="ring-wrap">${ringSVG()}<div class="ring-center">${ringCenter()}</div></div>
    <p class="status">${esc(statusText())}</p>
    ${!A.inPeriod ? `<p class="pill ${m.fertile ? 'fert' : ''}">${fertWord(m)}</p>` : ''}
    ${tooLong ? `<div class="ask"><p>Llevas ${A.periodDay} días con el periodo marcado. ¿Ya se te acabó?</p><button class="btn ghost sm" data-act="end-other">Sí, elegir el día</button></div>` : ''}
    <div class="actions">${main}<button class="btn" data-act="open-day" data-date="${t}">Registrar hoy</button></div>
    ${other}
  </section>
  <section class="card preds">
    ${A.late
      ? `<div class="pr"><i class="sw per"></i><div><span class="k">Próximo periodo</span><b>En cualquier momento</b><span class="s">Lo esperaba el ${fDM(C.addDays(A.lastStart, A.avgCycle))}</span></div></div>`
      : `<div class="pr"><i class="sw per"></i><div><span class="k">Próximo periodo</span><b>${cap(fLong(A.nextStart))}</b><span class="s">Entre el ${fDM(A.nextLow)} y el ${fDM(A.nextHigh)}</span></div></div>`}
    ${f ? `<div class="pr"><i class="sw fert"></i><div><span class="k">${fertileLabel}</span><b>${fRange(f.fertileStart, f.fertileEnd)}</b><span class="s">Estimada por calendario</span></div></div>
    <div class="pr"><i class="sw ov"></i><div><span class="k">Ovulación estimada</span><b>${cap(fLong(f.ovulation))}</b><span class="s">Puede variar unos días</span></div></div>` : ''}
    <p class="note">${esc(confidenceText())}</p>
  </section>
  <section class="card today-card">
    <div class="row"><h2>Hoy</h2><button class="link" data-act="open-day" data-date="${t}">${summary ? 'Editar' : 'Agregar'}</button></div>
    ${summary || '<p class="muted">Aún no registras nada hoy: síntomas, ánimo, relaciones, peso o una nota.</p>'}
  </section>
  <p class="fine">Las predicciones son estimaciones y no sirven como método anticonceptivo.</p>`;
}

function daySummary(e) {
  const items = [];
  if (e.flow) items.push(`Flujo ${e.flow}`);
  for (const s of e.sex || []) items.push(s.p ? `Relación con protección${s.m ? ` (${methodName(s.m).toLowerCase()})` : ''}` : 'Relación sin protección');
  items.push(...(e.symptoms || []), ...(e.moods || []));
  if (e.weight != null) items.push(`${String(e.weight).replace('.', ',')} kg`);
  if (!items.length && !e.note) return '';
  return `${items.length ? `<div class="tags">${items.map(i => `<span>${esc(i)}</span>`).join('')}</div>` : ''}${e.note ? `<p class="quote">${esc(e.note)}</p>` : ''}`;
}

// ---------- Calendario ----------
function calHTML() {
  if (!calMonth) { const p = parts(today()); calMonth = [p.y, p.m]; }
  const [y, mo] = calMonth;
  const first = new Date(y, mo, 1).getDay();
  const n = new Date(y, mo + 1, 0).getDate();
  const ws = Number(data.settings.weekStart);
  const lead = (first - ws + 7) % 7;
  const heads = ws === 1 ? ['L', 'M', 'M', 'J', 'V', 'S', 'D'] : ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  let cells = '<span class="d empty"></span>'.repeat(lead);
  for (let d = 1; d <= n; d++) cells += dayCell(`${y}-${pad(mo + 1)}-${pad(d)}`);
  return `
  <section class="cal">
    <div class="cal-head">
      <button class="icon-btn" data-act="cal-move" data-d="-1" aria-label="Mes anterior">${I.prev}</button>
      <h1>${cap(MESES[mo])} <span>${y}</span></h1>
      <button class="icon-btn" data-act="cal-move" data-d="1" aria-label="Mes siguiente">${I.next}</button>
    </div>
    ${editMode
      ? `<div class="editbar"><p>Toca los días en que tuviste el periodo. Toca otra vez para quitarlos.</p><button class="btn sm" data-act="cal-edit">Listo</button></div>`
      : `<div class="cal-tools"><button class="btn ghost sm" data-act="cal-today">Hoy</button><button class="btn red sm" data-act="cal-edit">Editar periodos</button></div>`}
    <div class="grid heads" aria-hidden="true">${heads.map(h => `<span>${h}</span>`).join('')}</div>
    <div class="grid days ${editMode ? 'editing' : ''}" id="calgrid">${cells}</div>
    <ul class="legend">
      <li><i class="sw per"></i>Periodo</li><li><i class="sw pred"></i>Periodo previsto</li>
      <li><i class="sw fert"></i>Días fértiles</li><li><i class="sw ov"></i>Ovulación</li>
      <li><span class="h pro">${I.heart}</span>Con protección</li><li><span class="h unp">${I.heart}</span>Sin protección</li>
      <li><i class="dot"></i>Notas o síntomas</li>
    </ul>
    ${!editMode ? '<p class="fine">Toca un día para ver o registrar lo que pasó.</p>' : ''}
  </section>`;
}

function dayCell(ds) {
  const m = C.dayMarks(A, ds);
  const e = data.days[ds];
  const t = today();
  const cls = ['d'];
  if (m.period) cls.push('per'); else if (m.predPeriod) cls.push('pred'); else if (m.ov) cls.push('ov'); else if (m.fertile) cls.push('fert');
  if (ds === t) cls.push('today');
  if (ds > t) cls.push('fut');
  const sex = e && e.sex ? [...new Set(e.sex.map(s => (s.p ? 'pro' : 'unp')))].sort() : [];
  const has = e && ((e.symptoms && e.symptoms.length) || (e.moods && e.moods.length) || e.note || e.weight != null);
  const label = [fLong(ds), m.period && 'periodo', m.predPeriod && 'periodo previsto', m.ov && 'ovulación estimada', !m.ov && m.fertile && 'día fértil', sex.includes('pro') && 'relación con protección', sex.includes('unp') && 'relación sin protección', has && 'con registro'].filter(Boolean).join(', ');
  const dis = editMode && ds > t ? ' disabled' : '';
  const act = editMode ? 'cal-toggle' : 'open-day';
  return `<button class="${cls.join(' ')}" data-act="${act}" data-date="${ds}" aria-label="${esc(label)}"${editMode ? ` aria-pressed="${!!m.period}"` : ''}${dis}><span class="n">${Number(ds.slice(8))}</span><span class="mk">${sex.map(k => `<span class="h ${k}">${I.heart}</span>`).join('')}${has ? '<i class="dot"></i>' : ''}</span></button>`;
}

// ---------- Historial ----------
function histHTML() {
  if (A.empty) {
    return `<section class="sect"><h1>Historial</h1><p class="muted">Aún no hay periodos. Agrega los que recuerdes: con 3 o más, las predicciones se ajustan a ti.</p>
      <button class="btn red" data-act="period-edit" data-i="-1">${I.plus} Agregar periodo</button></section>`;
  }
  const ps = A.periods;
  const reg = A.sd == null ? 'Con 3 o más periodos te digo qué tan regulares son tus ciclos.'
    : A.sd <= 2 ? 'Tus ciclos son bastante regulares.'
    : A.sd <= 4 ? 'Tus ciclos varían un poco de mes a mes.'
    : 'Tus ciclos varían bastante; por eso la predicción muestra un rango.';
  const maxLen = Math.max(35, ...A.cycles.map(c => c.len), A.cycleDay);
  let rows = '';
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i];
    const end = C.effEnd(p, today());
    const len = C.diffDays(end, p.start) + 1;
    const cyc = i < ps.length - 1 ? C.diffDays(ps[i + 1].start, p.start) : null;
    const total = cyc || Math.max(A.cycleDay, len);
    rows += `<li class="prow">
      <div class="ptop"><div><b>${fRange(p.start, end)}</b> <span class="muted">${parts(p.start).y}</span></div><button class="link sm" data-act="period-edit" data-i="${i}">Editar</button></div>
      <div class="pbar" style="--w:${Math.min(100, (total / maxLen) * 100).toFixed(1)}%;--p:${Math.min(100, (len / total) * 100).toFixed(1)}%"><span></span></div>
      <p class="pmeta">${p.end ? plural(len, 'día', 'días') + ' de periodo' : 'Periodo en curso'} · ${cyc ? `ciclo de ${cyc} días` : `ciclo actual, día ${A.cycleDay}`}</p>
    </li>`;
  }
  return `
  <section class="sect">
    <h1>Historial</h1>
    <div class="stats">
      <div><span class="k">Ciclo promedio</span><b>${A.avgCycle} <small>días</small></b><span class="s">${A.basedOn ? `de ${plural(A.basedOn, 'ciclo', 'ciclos')}` : 'valor inicial'}</span></div>
      <div><span class="k">Periodo promedio</span><b>${A.avgPeriod} <small>días</small></b><span class="s">${A.minCycle && A.minCycle !== A.maxCycle ? `ciclos de ${A.minCycle} a ${A.maxCycle} días` : 'según tus registros'}</span></div>
    </div>
    <p class="reg">${esc(reg)}</p>
    <div class="row"><h2>Tus periodos</h2><button class="btn red sm" data-act="period-edit" data-i="-1">${I.plus} Agregar</button></div>
    <ul class="plist">${rows}</ul>
  </section>
  ${symptomStats()}
  ${weightChart()}`;
}

function symptomStats() {
  const count = {};
  for (const e of Object.values(data.days)) for (const s of e.symptoms || []) count[s] = (count[s] || 0) + 1;
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!top.length) return '';
  const max = top[0][1];
  return `<section class="sect"><h2>Síntomas más frecuentes</h2><ul class="bars">${top.map(([s, n]) =>
    `<li><span class="bl">${esc(s)}</span><span class="bt"><span style="width:${((n / max) * 100).toFixed(0)}%"></span></span><span class="bn">${n}</span></li>`).join('')}</ul></section>`;
}

function weightChart() {
  const pts = Object.entries(data.days).filter(([, e]) => typeof e.weight === 'number').sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-30);
  if (!pts.length) return '';
  const last = pts[pts.length - 1];
  const ws = pts.map(p => p[1].weight);
  const lo = Math.min(...ws), hi = Math.max(...ws);
  let chart = '';
  if (pts.length >= 2) {
    const x0 = C.toNum(pts[0][0]), x1 = C.toNum(last[0]) || x0 + 1;
    const span = Math.max(1, x1 - x0), rng = Math.max(1, hi - lo);
    const xy = pts.map(([d, e]) => [((C.toNum(d) - x0) / span) * 100, 90 - ((e.weight - lo) / rng) * 80]);
    chart = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="wline" aria-hidden="true"><polyline points="${xy.map(p => p.map(v => v.toFixed(2)).join(',')).join(' ')}"/></svg>
      <div class="wl"><span>${fDM(pts[0][0])}</span><span>${fDM(last[0])}</span></div>`;
  }
  const kg = v => String(v).replace('.', ',');
  return `<section class="sect"><h2>Peso</h2><p class="wnow"><b>${kg(last[1].weight)} kg</b> <span class="muted">el ${fDM(last[0])}${pts.length >= 2 ? ` · entre ${kg(lo)} y ${kg(hi)} kg` : ''}</span></p>${chart}</section>`;
}

// ---------- Ajustes ----------
const sw = (k, label, sub = '') => `<div class="sw-row"><div><b>${label}</b>${sub ? `<span class="muted small">${sub}</span>` : ''}</div>
  <button class="switch" role="switch" aria-checked="${!!data.settings[k]}" aria-label="${esc(label)}" data-act="set-toggle" data-k="${k}"><span></span></button></div>`;

function ajustesHTML() {
  const st = data.settings;
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const g = data.google;
  let google;
  if (!G.available()) {
    google = `<p class="muted">${PREVIEW ? 'No disponible en la vista previa.' : 'Se activa cuando la app tenga su configuración de Google (ver README).'} Cuando esté lista, guardará una copia de tus datos en una carpeta «Amapola» de tu Drive.</p>`;
  } else if (!g.connected) {
    google = `<p class="muted">Guarda una copia de tus datos en una carpeta «Amapola» de tu Drive. Si cambias de celular, conectas Google y recuperas todo. Amapola solo puede ver los archivos que ella misma crea.</p>
      <button class="btn" data-act="g-connect">Conectar con Google</button>`;
  } else {
    google = `<p class="muted">Conectado${g.email ? ` como <b>${esc(g.email)}</b>` : ''}. ${g.lastSync ? `Última copia: ${new Date(g.lastSync).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}.` : ''}</p>
      ${sync.s === 'error' ? `<p class="err">${esc(sync.msg)}</p>` : ''}
      <button class="btn" data-act="sync">Sincronizar ahora</button>
      <button class="link danger" data-act="g-disconnect">Desconectar Google</button>`;
  }
  return `
  <section class="sect"><h1>Ajustes</h1></section>
  <section class="card">
    <h2>Recordatorios</h2>
    ${sw('remindPeriod', 'Antes de mi periodo')}
    <label class="field"><span>¿Cuántos días antes?</span><select data-set="remindDays">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${st.remindDays === n ? 'selected' : ''}>${plural(n, 'día', 'días')}</option>`).join('')}</select></label>
    ${sw('remindFertile', 'Un día antes de mi ventana fértil')}
    ${perm === 'default' ? '<button class="btn ghost" data-act="notif">Permitir notificaciones</button>' : ''}
    ${perm === 'denied' ? '<p class="muted small">Las notificaciones están bloqueadas para Amapola en tu navegador. Los avisos se verán dentro de la app.</p>' : ''}
    <p class="muted small">Amapola te avisa al abrirla y, si la instalas en tu pantalla de inicio y permites notificaciones, también en segundo plano cuando Android lo permite.</p>
  </section>
  <section class="card"><h2>Copia en Google Drive</h2>${google}</section>
  <section class="card">
    <h2>Predicción</h2>
    <label class="field"><span>Duración del ciclo si aún no hay datos</span><input type="number" min="18" max="60" inputmode="numeric" data-set="cycleLength" value="${st.cycleLength}"></label>
    <label class="field"><span>Duración del periodo si aún no hay datos</span><input type="number" min="1" max="12" inputmode="numeric" data-set="periodLength" value="${st.periodLength}"></label>
    <label class="field"><span>Días entre ovulación y periodo</span><input type="number" min="9" max="17" inputmode="numeric" data-set="luteal" value="${st.luteal}"></label>
    <p class="muted small">Normalmente son 14. Cámbialo solo si lo sabes por pruebas de ovulación o por tu médico.</p>
    <label class="field"><span>La semana empieza el</span><select data-set="weekStart"><option value="1" ${st.weekStart == 1 ? 'selected' : ''}>lunes</option><option value="0" ${st.weekStart == 0 ? 'selected' : ''}>domingo</option></select></label>
  </section>
  <section class="card">
    <h2>Tus datos</h2>
    <p class="muted">${persistent ? 'Todo se guarda en este celular.' : 'Este navegador no deja guardar datos: haz un respaldo antes de cerrar.'} Haz un respaldo de vez en cuando por si cambias de celular.</p>
    <div class="btns"><button class="btn ghost" data-act="export">Descargar respaldo</button><button class="btn ghost" data-act="copy">Copiar respaldo</button>
    <label class="btn ghost">Abrir respaldo<input type="file" accept="application/json,.json" data-import hidden></label></div>
    <button class="link danger" data-act="wipe">Borrar todos mis datos</button>
  </section>
  <section class="about">${POPPY}<p><b>Amapola 0.1</b><br>Sin anuncios y sin cuentas obligatorias. Las predicciones son estimaciones: no sirven como método anticonceptivo ni reemplazan una consulta médica.</p></section>`;
}

// ---------- Hojas (diálogos) ----------
const dlg = document.getElementById('dlg');
let dh = {};
function openDialog(html, handlers = {}, cls = 'sheet') {
  dlg.className = cls;
  dlg.innerHTML = html;
  dh = handlers;
  if (!dlg.open) dlg.showModal();
}
const closeDialog = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('click', e => {
  if (e.target === dlg) return closeDialog();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const f = dh[el.dataset.act] || (el.dataset.act === 'close' ? closeDialog : null);
  if (f) { e.preventDefault(); f(el, e); }
});
dlg.addEventListener('close', () => { const h = dh.onclose; dh = {}; if (h) h(); });
dlg.addEventListener('submit', e => { e.preventDefault(); if (dh.ok) dh.ok(); });

function askDate({ title, value, min, max, note = '' }) {
  return new Promise(res => {
    let done = false;
    openDialog(`<form class="dlg-in" novalidate><h2>${esc(title)}</h2>${note ? `<p class="muted">${esc(note)}</p>` : ''}
      <input type="date" id="ad" value="${value || ''}" ${min ? `min="${min}"` : ''} max="${max}">
      <p class="err" id="ade" role="alert"></p>
      <div class="btns end"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>`, {
      ok: () => {
        const v = $('#ad').value;
        if (!C.isDate(v) || (min && v < min) || v > max) { $('#ade').textContent = 'Elige una fecha válida.'; return; }
        done = true; res(v); closeDialog();
      },
      onclose: () => { if (!done) res(null); },
    }, 'modal');
  });
}

function confirmBox({ title, body, ok = 'Aceptar', danger = false }) {
  return new Promise(res => {
    let done = false;
    openDialog(`<div class="dlg-in"><h2>${esc(title)}</h2><p class="muted">${esc(body)}</p>
      <div class="btns end"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn ${danger ? 'danger-btn' : ''}" data-act="yes">${esc(ok)}</button></div></div>`, {
      yes: () => { done = true; res(true); closeDialog(); },
      onclose: () => { if (!done) res(false); },
    }, 'modal');
  });
}

function choose({ title, body, options }) {
  return new Promise(res => {
    let done = null;
    openDialog(`<div class="dlg-in"><h2>${esc(title)}</h2><p class="muted">${esc(body)}</p>
      <div class="stack-btns">${options.map(([k, l, d]) => `<button class="opt" data-act="pick" data-k="${k}"><b>${esc(l)}</b><span>${esc(d)}</span></button>`).join('')}</div>
      <button class="link" data-act="close">Ahora no</button></div>`, {
      pick: el => { done = el.dataset.k; closeDialog(); },
      onclose: () => res(done),
    }, 'modal');
  });
}

// ----- Registro de un día -----
let dayDate = null;
let addingSym = false;
const entry = d => data.days[d] || {};

function setEntry(d, patch) {
  const e = { ...(data.days[d] || {}), ...patch, u: Date.now() };
  for (const k of Object.keys(e)) {
    const v = e[k];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) delete e[k];
  }
  if (Object.keys(e).some(k => k !== 'u')) data.days[d] = e; else delete data.days[d];
  save();
}
const toggleIn = (arr = [], v) => (arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);

function predWords(m) {
  const w = [];
  if (m.predPeriod) w.push('periodo previsto');
  if (m.ov) w.push('ovulación estimada');
  else if (m.fertile) w.push(`día fértil estimado (fertilidad ${m.fertile})`);
  return w.length ? cap(w.join(' · ')) : '';
}

function dayHTML(d) {
  const e = entry(d), m = C.dayMarks(A, d), t = today();
  const cycleDay = !A.empty && d >= A.periods[0].start ? (() => {
    const s = [...A.periods].reverse().find(p => p.start <= d);
    return s ? C.diffDays(d, s.start) + 1 : null;
  })() : null;
  const info = [cycleDay ? `Día ${cycleDay} del ciclo` : '', m.period ? 'Periodo' : predWords(m)].filter(Boolean).join(' · ');
  let h = `<div class="dlg-in"><header class="dh"><div><h2>${cap(fLong(d))}</h2>${info ? `<p class="muted">${esc(info)}</p>` : ''}</div>
    <button class="icon-btn" data-act="close" aria-label="Cerrar">${I.close}</button></header>`;
  if (d > t) {
    return h + `<p class="soft">Este día todavía no llega.${predWords(m) ? ` ${esc(predWords(m))}.` : ''}</p><button class="btn block" data-act="close">Listo</button></div>`;
  }
  const inP = !!m.period;
  h += `<section class="sec">${sw2('period', 'Periodo', inP, inP ? 'Este día tuviste el periodo' : 'Actívalo si este día tuviste el periodo')}
    ${inP ? `<p class="lbl">Flujo</p><div class="chips">${FLOWS.map(([k, l]) => chip(l, e.flow === k, 'flow', k)).join('')}</div>` : ''}</section>`;
  const sex = e.sex || [];
  h += `<section class="sec"><h3>Relaciones sexuales</h3>
    ${sex.map((s, i) => `<div class="sexi ${s.p ? 'pro' : 'unp'}"><div class="sext"><span class="h ${s.p ? 'pro' : 'unp'}">${I.heart}</span><b>${s.p ? 'Con protección' : 'Sin protección'}</b>
      <button class="icon-btn sm" data-act="sex-del" data-i="${i}" aria-label="Quitar esta relación">${I.close}</button></div>
      ${s.p ? `<div class="chips sm">${METHODS.map(([k, l]) => `<button class="chip${s.m === k ? ' on' : ''}" aria-pressed="${s.m === k}" data-act="sex-m" data-i="${i}" data-v="${k}">${l}</button>`).join('')}</div>` : ''}</div>`).join('')}
    <div class="btns"><button class="btn ghost sm" data-act="sex-add" data-p="1"><span class="h pro">${I.heart}</span> Con protección</button><button class="btn ghost sm" data-act="sex-add" data-p="0"><span class="h unp">${I.heart}</span> Sin protección</button></div>
    ${sex.some(s => !s.p) && m.fertile ? `<p class="soft">Este día estaba dentro de tu ventana fértil estimada.${C.diffDays(t, d) <= 4 ? ' Si te preocupa un embarazo, la pastilla de emergencia funciona mejor mientras antes se tome (idealmente en las primeras 72 horas).' : ''}</p>` : ''}
  </section>`;
  const syms = [...SYMPTOMS, ...data.settings.customSymptoms];
  h += `<section class="sec"><h3>Síntomas</h3><div class="chips">${syms.map(s => chip(s, (e.symptoms || []).includes(s), 'sym', s)).join('')}
    ${addingSym ? `<span class="addsym"><input id="newsym" maxlength="30" placeholder="Nuevo síntoma" enterkeyhint="done"><button class="btn sm" data-act="sym-save">Agregar</button></span>` : `<button class="chip add" data-act="sym-new">${I.plus} Otro</button>`}</div></section>`;
  h += `<section class="sec"><h3>Ánimo</h3><div class="chips">${MOODS.map(s => chip(s, (e.moods || []).includes(s), 'mood', s)).join('')}</div></section>`;
  h += `<section class="sec"><label class="field"><span>Peso (kg)</span><input type="text" inputmode="decimal" id="d-w" value="${e.weight != null ? String(e.weight).replace('.', ',') : ''}" placeholder="Ej. 58,5"></label></section>`;
  h += `<section class="sec"><label><span class="lbl">Diario</span><textarea id="d-n" rows="4" placeholder="${d === t ? '¿Cómo te sentiste hoy?' : '¿Cómo te sentiste este día?'}">${esc(e.note || '')}</textarea></label></section>`;
  return h + `<button class="btn block" data-act="close">Listo</button></div>`;
}
const chip = (l, on, act, v) => `<button class="chip${on ? ' on' : ''}" aria-pressed="${on}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`;
const sw2 = (act, label, on, sub) => `<div class="sw-row"><div><b>${label}</b><span class="muted small">${sub}</span></div><button class="switch" role="switch" aria-checked="${on}" aria-label="${label}" data-act="${act}"><span></span></button></div>`;

function refreshDay() {
  const old = dlg.querySelector('.dlg-in');
  const top = old ? old.scrollTop : 0;
  dlg.innerHTML = dayHTML(dayDate);
  const n = dlg.querySelector('.dlg-in');
  if (n) n.scrollTop = top;
}

function openDay(d) {
  dayDate = d;
  addingSym = false;
  recompute();
  openDialog(dayHTML(d), {
    period: () => {
      const on = !C.dayMarks(A, dayDate).period;
      data.periods = C.setPeriodDay(data.periods, dayDate, on, today());
      if (!on && entry(dayDate).flow) setEntry(dayDate, { flow: null }); else save();
      refreshDay();
    },
    flow: el => { setEntry(dayDate, { flow: entry(dayDate).flow === el.dataset.v ? null : el.dataset.v }); refreshDay(); },
    'sex-add': el => { const p = el.dataset.p === '1'; setEntry(dayDate, { sex: [...(entry(dayDate).sex || []), p ? { p, m: 'condon' } : { p }] }); refreshDay(); },
    'sex-del': el => { const s = [...(entry(dayDate).sex || [])]; s.splice(Number(el.dataset.i), 1); setEntry(dayDate, { sex: s }); refreshDay(); },
    'sex-m': el => { const s = (entry(dayDate).sex || []).map((x, i) => (i === Number(el.dataset.i) ? { ...x, m: el.dataset.v } : x)); setEntry(dayDate, { sex: s }); refreshDay(); },
    sym: el => { setEntry(dayDate, { symptoms: toggleIn(entry(dayDate).symptoms, el.dataset.v) }); refreshDay(); },
    mood: el => { setEntry(dayDate, { moods: toggleIn(entry(dayDate).moods, el.dataset.v) }); refreshDay(); },
    'sym-new': () => { addingSym = true; refreshDay(); const i = $('#newsym'); if (i) i.focus(); },
    'sym-save': () => {
      const v = ($('#newsym').value || '').trim();
      addingSym = false;
      if (v) {
        const all = [...SYMPTOMS, ...data.settings.customSymptoms];
        const name = all.find(x => x.toLowerCase() === v.toLowerCase()) || cap(v);
        if (!all.includes(name)) data.settings.customSymptoms.push(name);
        setEntry(dayDate, { symptoms: [...new Set([...(entry(dayDate).symptoms || []), name])] });
      }
      refreshDay();
    },
    onclose: () => { flushNote(); render(); },
  });
}

let noteTimer = null;
function flushNote() {
  clearTimeout(noteTimer);
  noteTimer = null;
  const n = $('#d-n');
  if (n && dayDate && (entry(dayDate).note || '') !== n.value) setEntry(dayDate, { note: n.value });
}
dlg.addEventListener('input', e => {
  if (e.target.id === 'd-n') { clearTimeout(noteTimer); noteTimer = setTimeout(flushNote, 500); }
});
dlg.addEventListener('change', e => {
  if (e.target.id === 'd-w') {
    const raw = e.target.value.trim().replace(',', '.');
    const v = raw === '' ? null : Math.round(Number(raw) * 10) / 10;
    if (raw !== '' && !(v >= 20 && v <= 300)) { toast('Escribe el peso en kilos, por ejemplo 58,5'); return; }
    setEntry(dayDate, { weight: v });
  }
});
dlg.addEventListener('keydown', e => {
  if (e.target.id === 'newsym' && e.key === 'Enter') { e.preventDefault(); dh['sym-save'] && dh['sym-save'](); }
});

// ----- Editar un periodo -----
function openPeriodEditor(i) {
  const ps = C.normalize(data.periods);
  const isNew = i < 0;
  const p = isNew ? { start: '', end: '' } : ps[i];
  const canOngoing = isNew ? true : i === ps.length - 1;
  const t = today();
  let confirmDel = false;
  const html = () => confirmDel
    ? `<div class="dlg-in"><h2>¿Borrar este periodo?</h2><p class="muted">${fRange(p.start, C.effEnd(p, t))}. Tus notas y síntomas de esos días se conservan.</p>
        <div class="btns end"><button class="btn ghost" data-act="no">Cancelar</button><button class="btn danger-btn" data-act="del-yes">Borrar</button></div></div>`
    : `<form class="dlg-in" novalidate><h2>${isNew ? 'Agregar periodo' : 'Editar periodo'}</h2>
        <label class="field"><span>Empezó</span><input type="date" id="pe-s" max="${t}" value="${p.start}"></label>
        <label class="field"><span>Terminó</span><input type="date" id="pe-e" max="${t}" value="${p.end || ''}" ${p.start && !p.end && !isNew ? 'disabled' : ''}></label>
        ${canOngoing ? `<label class="check"><input type="checkbox" id="pe-o" ${!isNew && !p.end ? 'checked' : ''}> <span>Todavía lo tengo</span></label>` : ''}
        <p class="err" id="pe-err" role="alert"></p>
        <div class="btns end">${!isNew ? '<button type="button" class="btn ghost danger" data-act="del">Borrar</button>' : ''}<button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>`;
  const handlers = {
    ok: () => {
      const s = $('#pe-s').value, on = $('#pe-o') ? $('#pe-o').checked : false, e = on ? null : $('#pe-e').value;
      const err = m => ($('#pe-err').textContent = m);
      if (!C.isDate(s) || s > t) return err('Elige una fecha de inicio válida.');
      if (!on && (!C.isDate(e) || e < s || e > t)) return err('Elige una fecha de fin igual o posterior al inicio.');
      if (!on && C.diffDays(e, s) > 15) return err('Ese periodo dura más de 15 días. Revisa las fechas.');
      const others = ps.filter((_, k) => k !== i);
      const endN = on ? t : e;
      const clash = others.find(o => !(C.effEnd(o, t) < s || o.start > endN));
      if (clash) return err(`Se cruza con el periodo del ${fRange(clash.start, C.effEnd(clash, t))}.`);
      if (on && others.some(o => o.start > s)) return err('Solo el periodo más reciente puede estar en curso.');
      data.periods = C.normalize([...others, { start: s, end: e }]);
      save(); closeDialog();
    },
    del: () => { confirmDel = true; dlg.innerHTML = html(); },
    no: () => { confirmDel = false; dlg.innerHTML = html(); },
    'del-yes': () => { data.periods = ps.filter((_, k) => k !== i); save(); closeDialog(); },
    onclose: () => render(),
  };
  openDialog(html(), handlers, 'modal');
}
dlg.addEventListener('change', e => {
  if (e.target.id === 'pe-o') { const end = $('#pe-e'); if (end) end.disabled = e.target.checked; }
});

// ---------- Acciones ----------
async function startOn(date) {
  data.periods = C.startPeriod(data.periods, date, today());
  save(); render();
  toast(date === today() ? 'Listo, marqué que hoy te llegó.' : `Listo, te llegó el ${fDM(date)}.`);
}
async function endOn(date) {
  data.periods = C.endPeriod(data.periods, date, today());
  save(); render();
  toast(`Listo, tu periodo terminó el ${fDM(date)}.`);
}

const actions = {
  tab: el => { view = el.dataset.v; editMode = false; history.replaceState(null, '', `#${view}`); render(); window.scrollTo(0, 0); },
  'start-today': () => startOn(today()),
  'start-other': async () => {
    const last = A.empty ? null : A.periods[A.periods.length - 1];
    const min = last ? C.addDays(C.effEnd(last, today()), 1) : undefined;
    const d = await askDate({ title: '¿Qué día te llegó?', value: today(), min: min && min <= today() ? min : undefined, max: today() });
    if (d) startOn(d);
  },
  'end-today': () => endOn(today()),
  'end-other': async () => {
    const d = await askDate({ title: '¿Qué día se te acabó?', value: C.addDays(A.lastStart, A.avgPeriod - 1) <= today() ? C.addDays(A.lastStart, A.avgPeriod - 1) : today(), min: A.lastStart, max: today() });
    if (d) endOn(d);
  },
  'open-day': el => openDay(el.dataset.date),
  'cal-move': el => { const [y, m] = calMonth; const d = new Date(y, m + Number(el.dataset.d), 1); calMonth = [d.getFullYear(), d.getMonth()]; render(); },
  'cal-today': () => { calMonth = null; render(); },
  'cal-edit': () => { editMode = !editMode; render(); },
  'cal-toggle': el => {
    const d = el.dataset.date;
    const on = !C.dayMarks(A, d).period;
    data.periods = C.setPeriodDay(data.periods, d, on, today());
    save(); render();
  },
  'period-edit': el => openPeriodEditor(Number(el.dataset.i)),
  'set-toggle': async el => {
    const k = el.dataset.k;
    data.settings[k] = !data.settings[k];
    save(); render();
    if ((k === 'remindPeriod' || k === 'remindFertile') && data.settings[k] && 'Notification' in window && Notification.permission === 'default') askNotif();
  },
  notif: () => askNotif(),
  export: () => {
    const text = JSON.stringify(Store.toBackup(data));
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = `amapola-respaldo-${today()}.json`;
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('Respaldo descargado');
    } catch { toast('No se pudo descargar. Usa “Copiar respaldo”.'); }
  },
  copy: () => {
    navigator.clipboard.writeText(JSON.stringify(Store.toBackup(data)))
      .then(() => toast('Respaldo copiado. Pégalo en una nota o un correo para guardarlo.'))
      .catch(() => toast('No se pudo copiar.'));
  },
  wipe: async () => {
    const ok = await confirmBox({ title: '¿Borrar todos tus datos?', body: 'Se borran tus periodos, notas y ajustes de este celular. No se puede deshacer. La copia en Google Drive, si tienes, no se borra.', ok: 'Borrar todo', danger: true });
    if (!ok) return;
    data = Store.defaults(); G.forget(); Store.save(data); view = 'hoy'; render();
  },
  sync: () => syncNow({ interactive: true }),
  'g-connect': () => connectGoogle(),
  'g-disconnect': async () => {
    if (!(await confirmBox({ title: '¿Desconectar Google?', body: 'Tus datos se quedan en este celular y la copia en Drive no se borra.', ok: 'Desconectar' }))) return;
    G.forget();
    data.google = { ...Store.defaults().google };
    Store.save(data); render();
  },
};

root.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !root.contains(el)) return;
  const f = actions[el.dataset.act];
  if (f) { e.preventDefault(); f(el, e); }
});
root.addEventListener('submit', e => { if (e.target.id === 'onb') submitOnboarding(e); });
root.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('[data-import]')) return importFile(el);
  if (el.id === 'o-on') { $('#o-e').disabled = el.checked; return; }
  const k = el.dataset.set;
  if (!k) return;
  const lim = { cycleLength: [18, 60], periodLength: [1, 12], luteal: [9, 17], remindDays: [1, 5], weekStart: [0, 1] }[k];
  let v = Math.round(Number(el.value));
  if (!Number.isFinite(v)) v = Store.SETTINGS[k];
  v = Math.min(lim[1], Math.max(lim[0], v));
  el.value = v;
  data.settings[k] = v;
  save();
  toast('Guardado');
});

// Deslizar el calendario con el dedo.
let touchX = null;
root.addEventListener('touchstart', e => { if (e.target.closest('#calgrid')) touchX = e.touches[0].clientX; }, { passive: true });
root.addEventListener('touchend', e => {
  if (touchX == null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) > 60) actions['cal-move']({ dataset: { d: dx < 0 ? '1' : '-1' } });
}, { passive: true });

async function importFile(input) {
  const f = input.files && input.files[0];
  input.value = '';
  if (!f) return;
  try {
    const obj = JSON.parse(await f.text());
    const next = Store.fromBackup(obj, data);
    const has = data.periods.length || Object.keys(data.days).length;
    if (has && !(await confirmBox({ title: '¿Reemplazar tus datos?', body: `El respaldo tiene ${plural(obj.periods.length, 'periodo', 'periodos')}. Lo que tienes ahora en este celular se reemplaza.`, ok: 'Reemplazar' }))) return;
    next.google = data.google;
    data = next;
    save(); render(); toast('Respaldo cargado');
  } catch (err) {
    toast(err.message.startsWith('Este archivo') ? err.message : 'No pude leer ese archivo.');
  }
}

// ---------- Toast ----------
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ---------- Recordatorios ----------
function reminderText(r) {
  const n = C.diffDays(r.target, today());
  if (r.kind === 'period') {
    const when = n <= 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`;
    return { title: `Tu periodo podría llegar ${when}`, body: `Fecha probable: ${fLong(r.target)}. Ten tus cosas a la mano.` };
  }
  return { title: n <= 0 ? 'Estás en tu ventana fértil' : 'Mañana empieza tu ventana fértil', body: `Estimada del ${fRange(r.target, r.end)}. Es un cálculo por calendario, no un método anticonceptivo.` };
}

async function askNotif() {
  if (!('Notification' in window)) return toast('Este navegador no permite notificaciones.');
  try {
    const p = await Notification.requestPermission();
    toast(p === 'granted' ? 'Listo, te avisaré.' : 'Sin permiso no puedo mandarte notificaciones; los avisos se verán en la app.');
    if (p === 'granted') { registerPeriodic(); checkReminders(); }
  } catch { /* nada */ }
  render();
}

const stateUrl = () => new URL('state/reminders.json', location.href).href;

async function readShown() {
  try {
    const c = await caches.open('amapola-state');
    const r = await c.match(stateUrl());
    if (r) { const st = await r.json(); Object.assign(data.notified, st.shown || {}); }
  } catch { /* sin caché */ }
}

async function updateReminders() {
  if (A.empty || !('caches' in window)) return;
  // Texto general (sin "mañana" o "en 2 días") porque el aviso en segundo plano puede salir otro día.
  const list = C.reminders(A, data.settings, today()).map(r => (r.kind === 'period'
    ? { ...r, title: 'Tu periodo podría llegar pronto', body: `Fecha probable: ${fLong(r.target)}.` }
    : { ...r, title: 'Se acerca tu ventana fértil', body: `Estimada del ${fRange(r.target, r.end)}.` }));
  try {
    const c = await caches.open('amapola-state');
    await c.put(stateUrl(), new Response(JSON.stringify({ list, shown: data.notified }), { headers: { 'Content-Type': 'application/json' } }));
  } catch { /* sin caché */ }
}

async function checkReminders() {
  if (A.empty) return;
  const t = today();
  const due = C.reminders(A, data.settings, t).filter(r => r.date <= t && t <= r.until && !data.notified[r.id]);
  if (!due.length) return;
  const can = 'Notification' in window && Notification.permission === 'granted' && 'serviceWorker' in navigator;
  for (const r of due) {
    if (can) {
      try {
        const reg = await navigator.serviceWorker.ready;
        const x = reminderText(r);
        await reg.showNotification(x.title, { body: x.body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: r.id });
        data.notified[r.id] = Date.now();
      } catch { /* se queda el aviso dentro de la app */ }
    }
  }
  Store.save(data);
  updateReminders();
}

async function registerPeriodic() {
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!('periodicSync' in reg)) return;
    const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
    if (st.state === 'granted') await reg.periodicSync.register('amapola-recordatorios', { minInterval: 12 * 3600 * 1000 });
  } catch { /* no disponible */ }
}

// ---------- Google Drive ----------
let syncTimer = null;
function scheduleSync() {
  if (!data.google.connected || !G.available()) return;
  if (!G.hasToken()) { sync = { s: 'auth', msg: '' }; refreshSyncChip(); return; }
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow({ interactive: false }), 2500);
}

async function connectGoogle() {
  try {
    const granted = await G.signIn({ prompt: 'consent' });
    if (!granted.drive) { toast('Sin permiso de Drive no puedo guardar tu copia.'); return; }
    const user = await G.whoAmI().catch(() => null);
    data.google.connected = true;
    data.google.email = (user && user.emailAddress) || '';
    Store.save(data);
    await syncNow({ interactive: true });
    toast('Google conectado');
  } catch (e) {
    toast(e.message);
  }
  render();
}

let syncing = false;
async function syncNow({ interactive }) {
  if (!G.available() || !data.google.connected || syncing) return;
  syncing = true;
  try {
    if (!G.hasToken()) {
      if (!interactive) { sync = { s: 'auth', msg: '' }; return; }
      await G.signIn({ hint: data.google.email, prompt: '' });
    }
    sync = { s: 'syncing', msg: '' }; refreshSyncChip();
    await syncDrive();
    sync = { s: 'ok', msg: '' };
  } catch (e) {
    sync = e instanceof G.NeedAuth ? { s: 'auth', msg: '' } : { s: 'error', msg: e.message };
    if (interactive && sync.s === 'error') toast('No se pudo sincronizar. Intenta de nuevo.');
  } finally {
    syncing = false;
    refreshSyncChip();
    if (view === 'ajustes' && !dlg.open) render();
  }
}

async function syncDrive() {
  const g = data.google;
  if (!g.folderId) g.folderId = await G.findOrCreateFolder();
  let meta = null;
  if (g.fileId) {
    meta = await G.getMeta(g.fileId).catch(e => { if (e instanceof G.NeedAuth) throw e; return null; });
    if (meta && meta.trashed) meta = null;
  }
  if (!meta) { meta = await G.findBackup(g.folderId); g.fileId = meta ? meta.id : null; }
  const push = async () => {
    const r = await G.upload(g.folderId, g.fileId, Store.toBackup(data));
    g.fileId = r.id; g.remoteModified = r.modifiedTime; g.dirty = false;
  };
  if (!meta) await push();
  else if (meta.modifiedTime === g.remoteModified) { if (g.dirty) await push(); }
  else {
    const remote = await G.download(g.fileId);
    const localEmpty = !data.periods.length && !Object.keys(data.days).length;
    let choice = 'remote';
    if (g.dirty && !localEmpty) {
      choice = await choose({
        title: 'Hay datos distintos',
        body: 'Tu copia en Drive y este celular tienen cambios diferentes. ¿Qué hago?',
        options: [['merge', 'Unir ambos', 'Junta periodos y registros de los dos lados.'], ['remote', 'Usar lo de Drive', 'Este celular queda igual a tu copia.'], ['local', 'Usar lo de este celular', 'Tu copia en Drive se reemplaza.']],
      });
      if (!choice) return;
    }
    if (choice === 'remote') {
      const keep = { google: data.google, notified: data.notified };
      data = { ...Store.fromBackup(remote, data), ...keep };
      data.google.remoteModified = meta.modifiedTime; data.google.dirty = false;
    } else {
      if (choice === 'merge') {
        const m = Store.merge(Store.toBackup(data), remote);
        data.periods = C.normalize(m.periods); data.days = m.days;
      }
      await push();
    }
    recompute(); updateReminders(); render();
  }
  data.google.lastSync = Date.now();
  Store.save(data);
}

// ---------- Arranque ----------
window.addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  if (['hoy', 'calendario', 'historial', 'ajustes'].includes(v) && v !== view) { view = v; editMode = false; render(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (today() !== lastDay) { lastDay = today(); if (!dlg.open) render(); checkReminders(); }
});

if ('serviceWorker' in navigator && !PREVIEW) {
  navigator.serviceWorker.register('sw.js').then(() => registerPeriodic()).catch(() => {});
}

recompute();
render();
readShown().then(() => { updateReminders(); checkReminders(); });
if (data.google.connected && G.available()) { sync = { s: 'auth', msg: '' }; refreshSyncChip(); }

// Botón «Instalar Amapola»: aparece cuando el navegador permite instalarla.
let installEvt = null;
const installBtn = document.createElement('button');
installBtn.className = 'install-btn';
installBtn.type = 'button';
installBtn.textContent = 'Instalar Amapola';
installBtn.hidden = true;
document.body.append(installBtn);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; installBtn.hidden = false; });
installBtn.addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice;
  installEvt = null; installBtn.hidden = true;
});
window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
