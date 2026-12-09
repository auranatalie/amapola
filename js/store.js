// Amapola — dónde y cómo se guardan los datos (en este celular, con localStorage).

const KEY = 'amapola:v1';

export const SETTINGS = {
  cycleLength: 28,
  periodLength: 5,
  luteal: 14,
  weekStart: 1,
  remindPeriod: true,
  remindDays: 2,
  remindFertile: false,
  customSymptoms: [],
};

export function defaults() {
  return {
    version: 1,
    onboarded: false,
    periods: [],
    days: {},
    settings: { ...SETTINGS, customSymptoms: [] },
    google: {
      connected: false, email: '', folderId: null, fileId: null, remoteModified: null,
      lastSync: null, dirty: false,
    },
    notified: {},
    updatedAt: 0,
  };
}

function migrate(d) {
  const base = defaults();
  if (!d || typeof d !== 'object') return base;
  return {
    ...base,
    ...d,
    periods: Array.isArray(d.periods) ? d.periods : [],
    days: d.days && typeof d.days === 'object' ? d.days : {},
    settings: { ...base.settings, ...(d.settings || {}) },
    google: { ...base.google, ...(d.google || {}) },
    notified: d.notified && typeof d.notified === 'object' ? d.notified : {},
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return { data: raw ? migrate(JSON.parse(raw)) : defaults(), persistent: true };
  } catch {
    return { data: defaults(), persistent: false };
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// Lo que va al respaldo (archivo o Drive): tus registros y ajustes, nada de la conexión.
export function toBackup(data) {
  return {
    app: 'amapola',
    version: 1,
    exportedAt: new Date().toISOString(),
    updatedAt: data.updatedAt,
    periods: data.periods,
    days: data.days,
    settings: data.settings,
  };
}

export function fromBackup(obj, current) {
  if (!obj || obj.app !== 'amapola' || !Array.isArray(obj.periods) || !obj.days || typeof obj.days !== 'object') {
    throw new Error('Este archivo no parece un respaldo de Amapola.');
  }
  return migrate({
    ...current,
    onboarded: true,
    periods: obj.periods,
    days: obj.days,
    settings: { ...current.settings, ...(obj.settings || {}) },
    updatedAt: obj.updatedAt || Date.now(),
  });
}

// Une dos respaldos: todos los periodos (luego se normalizan) y, por día, el registro más reciente.
export function merge(a, b) {
  const days = { ...b.days };
  for (const [k, v] of Object.entries(a.days)) {
    if (!days[k] || (v.u || 0) >= (days[k].u || 0)) days[k] = v;
  }
  return { periods: [...a.periods, ...b.periods], days };
}
