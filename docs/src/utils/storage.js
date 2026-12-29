/**
 * Web storage that never throws. Private mode, a full quota or blocked
 * storage all mean the same thing here: this page view only.
 */
const open = (area) => {
  try {
    return globalThis[area];
  } catch {
    return undefined;
  }
};

export function readText(key) {
  try {
    return open("localStorage").getItem(key);
  } catch {
    return null;
  }
}

export function writeText(key, text) {
  try {
    open("localStorage").setItem(key, text);
  } catch {
    // A draft is a convenience: without storage it lasts as long as the page.
  }
}

export function readJSON(key, fallback = null, area = "localStorage") {
  try {
    return JSON.parse(open(area).getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value, area = "localStorage") {
  try {
    open(area).setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function forget(key, area = "localStorage") {
  try {
    open(area).removeItem(key);
  } catch {
    // Nothing was stored, so there is nothing to forget.
  }
}
