export const get = (k, d = []) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert("Storage full. Use a smaller image."); return false; } };
export const label = (k) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
export const isImg = (v) => typeof v === "string" && v.startsWith("data:image");
export const HIDE = /password|^id$|^_/i;
