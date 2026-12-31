import { CustomFit, Measurements } from "@/lib/types";

/** Any product-like value with a size chart (catalogue products and lookbook pieces) */
export type SizeChartRow = { size: string; chest?: string; waist?: string; hip?: string; length?: string };
export type WithSizes = { sizes: SizeChartRow[] };

/** The measurement fields a customer can give with the "Custom" size option */
export const FIT_FIELDS: { key: keyof Measurements; label: string; required?: boolean; chart?: "chest" | "waist" | "hip" | "length" }[] = [
  { key: "bustOrChest", label: "Bust / Chest", required: true, chart: "chest" },
  { key: "waist", label: "Waist", required: true, chart: "waist" },
  { key: "hip", label: "Hip", chart: "hip" },
  { key: "shoulder", label: "Shoulder" },
  { key: "sleeveLength", label: "Sleeve length" },
  { key: "garmentLength", label: "Garment length", chart: "length" },
];

const num = (v?: string) => {
  const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : undefined;
};

/** Custom sizing is offered on garments that publish a size chart (not jewellery, bags or shoes) */
export function hasSizeChart(product: WithSizes): boolean {
  return product.sizes.some((s) => num(s.chest) !== undefined || num(s.waist) !== undefined);
}

/**
 * The stocked size the atelier will alter from: the size whose chart is closest
 * to the customer's measurements. Ties go to the larger size, which leaves
 * room to take in.
 */
export function baseSizeFor(product: WithSizes, m: Measurements): string {
  let best = product.sizes[0]?.size ?? "M";
  let bestScore = Infinity;
  product.sizes.forEach((s, idx) => {
    let score = 0;
    let used = 0;
    for (const f of FIT_FIELDS) {
      if (!f.chart) continue;
      const want = num(m[f.key]);
      const have = num(s[f.chart]);
      if (want === undefined || have === undefined) continue;
      score += Math.abs(want - have);
      used += 1;
    }
    if (!used) return;
    // a slight bias to the larger size on ties (later in the list)
    const biased = score - idx * 0.001;
    if (biased < bestScore) {
      bestScore = biased;
      best = s.size;
    }
  });
  return best;
}

/** Missing or impossible values, as a message; empty when the form is fine */
export function fitProblem(m: Measurements): string {
  for (const f of FIT_FIELDS) {
    const raw = String(m[f.key] ?? "").trim();
    if (!raw) {
      if (f.required) return `Please add your ${f.label.toLowerCase()} in inches.`;
      continue;
    }
    const n = num(raw);
    if (n === undefined || n < 5 || n > 80) return `${f.label} should be in inches, for example 34.`;
  }
  return "";
}

export function makeFit(product: WithSizes, m: Measurements): CustomFit {
  const clean: Measurements = {};
  for (const f of FIT_FIELDS) {
    const v = String(m[f.key] ?? "").trim();
    if (v) clean[f.key] = String(num(v));
  }
  const notes = (m.notes ?? "").trim().slice(0, 300);
  return { ...clean, ...(notes ? { notes } : {}), baseSize: baseSizeFor(product, clean) };
}

/** "Bust 36" · Waist 30" · Hip 38"" */
export function fitSummary(fit: Measurements): string {
  return FIT_FIELDS.filter((f) => fit[f.key])
    .map((f) => `${f.label.split(" / ")[0]} ${fit[f.key]}"`)
    .join(" · ");
}
