/**
 * DEMO PIN code lookup. A small offline table, no external service.
 *
 * - Cities AmazeCloset serves in the demo (CITIES in constants.ts) are
 *   matched by their main 3-digit PIN prefix and return city + state, and
 *   count as "serviced" for delivery estimates.
 * - Other PIN codes return the state only where the prefix maps to one
 *   state without doubt; otherwise nothing is filled in.
 *
 * The backend should replace this with India Post / a courier serviceability
 * API (see docs/MARKETPLACE.md).
 */

export interface PinLookup {
  status: "INVALID" | "CITY" | "STATE_ONLY" | "UNKNOWN";
  city?: string;
  state?: string;
  /** True only for demo service cities, where delivery estimates are shown */
  serviced: boolean;
  message: string;
}

/** Main 3-digit prefixes of the demo service cities */
const CITY_PREFIXES: Record<string, { city: string; state: string }> = {
  "400": { city: "Mumbai", state: "Maharashtra" },
  "110": { city: "New Delhi", state: "Delhi" },
  "560": { city: "Bengaluru", state: "Karnataka" },
  "500": { city: "Hyderabad", state: "Telangana" },
  "302": { city: "Jaipur", state: "Rajasthan" },
  "682": { city: "Kochi", state: "Kerala" },
  "600": { city: "Chennai", state: "Tamil Nadu" },
  "411": { city: "Pune", state: "Maharashtra" },
  "700": { city: "Kolkata", state: "West Bengal" },
  "380": { city: "Ahmedabad", state: "Gujarat" },
};

/** 3-digit exceptions inside a 2-digit state range */
const STATE_BY_3: Record<string, string> = {
  "403": "Goa",
  "605": "Puducherry",
  "737": "Sikkim",
  "744": "Andaman and Nicobar Islands",
};

/** 2-digit prefixes that map to a single state */
const STATE_BY_2: Record<string, string> = {
  "11": "Delhi",
  "12": "Haryana",
  "13": "Haryana",
  "14": "Punjab",
  "15": "Punjab",
  "17": "Himachal Pradesh",
  "30": "Rajasthan",
  "31": "Rajasthan",
  "32": "Rajasthan",
  "33": "Rajasthan",
  "34": "Rajasthan",
  "36": "Gujarat",
  "37": "Gujarat",
  "38": "Gujarat",
  "39": "Gujarat",
  "40": "Maharashtra",
  "41": "Maharashtra",
  "42": "Maharashtra",
  "43": "Maharashtra",
  "44": "Maharashtra",
  "45": "Madhya Pradesh",
  "46": "Madhya Pradesh",
  "47": "Madhya Pradesh",
  "48": "Madhya Pradesh",
  "49": "Chhattisgarh",
  "56": "Karnataka",
  "57": "Karnataka",
  "58": "Karnataka",
  "59": "Karnataka",
  "60": "Tamil Nadu",
  "61": "Tamil Nadu",
  "62": "Tamil Nadu",
  "63": "Tamil Nadu",
  "64": "Tamil Nadu",
  "67": "Kerala",
  "68": "Kerala",
  "69": "Kerala",
  "70": "West Bengal",
  "71": "West Bengal",
  "72": "West Bengal",
  "73": "West Bengal",
  "74": "West Bengal",
  "75": "Odisha",
  "76": "Odisha",
  "77": "Odisha",
  "78": "Assam",
};

export function lookupPincode(raw: string): PinLookup {
  const pin = raw.replace(/\s/g, "");
  if (!/^[1-9]\d{5}$/.test(pin)) {
    return { status: "INVALID", serviced: false, message: "PIN codes have 6 digits and do not start with 0." };
  }
  const p3 = pin.slice(0, 3);
  const city = CITY_PREFIXES[p3];
  if (city) {
    return { status: "CITY", ...city, serviced: true, message: `${city.city}, ${city.state}` };
  }
  const state = STATE_BY_3[p3] ?? STATE_BY_2[pin.slice(0, 2)];
  if (state) {
    return { status: "STATE_ONLY", state, serviced: false, message: `${state}. Please enter your city.` };
  }
  return { status: "UNKNOWN", serviced: false, message: "We couldn't match this PIN code. Please enter your city and state." };
}
