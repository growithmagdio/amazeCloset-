/**
 * DEMO lookbook storage — lookbooks, wardrobe pieces and styling requests
 * kept in this browser (localStorage).
 *
 * NOT FOR PRODUCTION. Data stays on one device and browser, is lost if the
 * customer clears site data, and is limited to a few megabytes. The backend
 * team replaces these functions with the lookbook API; each one names the
 * endpoint it stands in for (see docs/MARKETPLACE.md, "Lookbook").
 */
import { Lookbook, LookRequest, WardrobeItem } from "../types";

export const LOOKBOOKS_KEY = "ac_lookbooks";
export const WARDROBE_KEY = "ac_wardrobe";
export const LOOK_REQUESTS_KEY = "ac_look_requests";

export interface LookbookState {
  lookbooks: Lookbook[];
  wardrobe: WardrobeItem[];
  requests: LookRequest[];
}

export const EMPTY_STATE: LookbookState = { lookbooks: [], wardrobe: [], requests: [] };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Stands in for GET /api/lookbooks, /api/wardrobe, /api/look-requests */
export function loadState(): LookbookState {
  return {
    lookbooks: read<Lookbook[]>(LOOKBOOKS_KEY, []),
    wardrobe: read<WardrobeItem[]>(WARDROBE_KEY, []),
    requests: read<LookRequest[]>(LOOK_REQUESTS_KEY, []),
  };
}

/**
 * Stands in for the individual POST / PATCH / DELETE calls.
 * Throws when the browser's storage is full so the caller can say so.
 */
export function saveState(state: LookbookState) {
  localStorage.setItem(LOOKBOOKS_KEY, JSON.stringify(state.lookbooks));
  localStorage.setItem(WARDROBE_KEY, JSON.stringify(state.wardrobe));
  localStorage.setItem(LOOK_REQUESTS_KEY, JSON.stringify(state.requests));
}

function randomDigits(n: number) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return String(a[0] % 10 ** n).padStart(n, "0");
}
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${randomDigits(4)}`;
export const newRequestRef = () => `ACS-${randomDigits(6)}`;

/**
 * Shrinks a photo in the browser before it is kept (max 640 px, JPEG).
 * The demo never uploads it; the backend stores it in object storage.
 */
export function resizePhoto(file: File, max = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("This browser cannot read the photo."));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This photo could not be read."));
    };
    img.src = url;
  });
}
