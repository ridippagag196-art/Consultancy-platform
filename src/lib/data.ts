/**
 * Demo data for RAiOSH Engineering & Consultancy.
 *
 * Everything in [BRACKETS] is a placeholder that the owner still has to fill in.
 * Rates below are PLACEHOLDER numbers so the live quote can calculate; replace
 * them with real rates (or move them to Postgres, see db/schema.sql).
 */

export type Unit = "acres" | "hectares" | "km";

export type Service = {
  id: string;
  code: string;
  name: string;
  desc: string;
  unit: Unit; // default unit for the quote
  rate: number; // ₹ per unit – PLACEHOLDER
  mobilisation: number; // ₹ – PLACEHOLDER
};

export const SERVICES: Service[] = [
  { id: "land", code: "LS-01", name: "Land survey", desc: "Boundary, plot and layout surveys with total station and DGPS.", unit: "acres", rate: 1000, mobilisation: 5000 },
  { id: "topo", code: "TP-02", name: "Topographic survey", desc: "Spot levels, contours and features for design and earthwork.", unit: "acres", rate: 1000, mobilisation: 5000 },
  { id: "cadastral", code: "CD-03", name: "Cadastral survey", desc: "Parcel boundaries matched to revenue records and FMB sketches.", unit: "acres", rate: 1000, mobilisation: 5000 },
  { id: "gis", code: "GI-04", name: "GIS mapping", desc: "Digitising, geo-referencing and attribute databases, delivered as SHP or KMZ.", unit: "hectares", rate: 1000, mobilisation: 5000 },
  { id: "ert", code: "ER-05", name: "ERT survey", desc: "Electrical resistivity tomography for groundwater, soil and earthing studies.", unit: "km", rate: 1000, mobilisation: 5000 },
  { id: "dgps", code: "DG-06", name: "DGPS control", desc: "Static and RTK control points for project-wide accuracy.", unit: "acres", rate: 1000, mobilisation: 5000 },
  { id: "uav", code: "UV-07", name: "Drone / UAV survey", desc: "Orthophotos, DEMs and volume calculations for large sites.", unit: "hectares", rate: 1000, mobilisation: 5000 },
  { id: "pipeline", code: "PR-08", name: "Pipeline route survey", desc: "Reconnaissance, route alignment, crossings and chainage reports.", unit: "km", rate: 1000, mobilisation: 5000 },
];

export const GST_RATE = 0.18; // PLACEHOLDER – confirm with the owner's accountant
export const RATES_ARE_PLACEHOLDERS = true;

export const UNIT_LABEL: Record<Unit, string> = { acres: "acre", hectares: "hectare", km: "km" };

export const ACRES_PER_HECTARE = 2.47105;

/** Convert an area between acres and hectares (km is linear and never converted). */
export function convertArea(value: number, from: Unit, to: Unit) {
  if (from === to || from === "km" || to === "km") return value;
  return from === "hectares" ? value * ACRES_PER_HECTARE : value / ACRES_PER_HECTARE;
}

/** Units a service can be quoted in: linear services in km, area services in acres or hectares. */
export function unitsFor(service: Service): Unit[] {
  return service.unit === "km" ? ["km"] : ["acres", "hectares"];
}

/** Live quote = quantity × rate + mobilisation + GST. Rate is stored per service.unit. */
export function quote(service: Service, qty: number, unit: Unit) {
  // Express the stored rate per the unit the client chose (e.g. ₹/acre → ₹/hectare).
  const rate = service.unit === "km" ? service.rate : service.rate * convertArea(1, unit, service.unit);
  const fieldwork = Math.max(0, qty || 0) * rate;
  const subtotal = fieldwork + service.mobilisation;
  const gst = subtotal * GST_RATE;
  return { rate, fieldwork, mobilisation: service.mobilisation, gst, total: subtotal + gst };
}

export const inr = (n: number) =>
  "₹ " + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const DELIVERABLE_FORMATS = [
  { id: "PDF", label: "PDF report" },
  { id: "DWG", label: "AutoCAD DWG" },
  { id: "KMZ", label: "Google Earth KMZ" },
  { id: "SHP", label: "GIS Shapefile" },
] as const;

export const STEPS = [
  { n: "01", t: "Enquire", d: "Pick a service, pin the site and enter the area." },
  { n: "02", t: "Get a quote", d: "See an indicative estimate, then approve the final quote." },
  { n: "03", t: "Field survey", d: "Our crew visits the site; you follow progress live." },
  { n: "04", t: "Deliverables", d: "View results on the map and download PDF, DWG, KMZ or SHP." },
];

export const CLIENT_TYPES = [
  { t: "Govt / PSU & pipeline projects", d: "Route surveys, chainage reports and DGPS control for public works." },
  { t: "Real estate & developers", d: "Topographic and layout surveys ready for design and approvals." },
  { t: "Landowners & individuals", d: "Boundary and cadastral surveys matched to revenue records." },
  { t: "EPC & infrastructure contractors", d: "Control networks, ERT studies and progress volumes." },
];

export const CONTACT = {
  phone: "[PHONE]",
  email: "[EMAIL]",
  address: "[OFFICE ADDRESS], Eluru, Andhra Pradesh",
};

/* ---------------- Project tracking ---------------- */

export const STAGES = ["Enquiry", "Quote approved", "Field survey", "Processing", "QC check", "Delivered"] as const;
export type Stage = (typeof STAGES)[number];

export const DEMO_PROJECT = {
  id: "[PRJ-ID]",
  service: "Topographic survey",
  site: "[SITE NAME]",
  district: "Eluru district",
  area: "12 acres",
  formats: ["PDF", "DWG", "KMZ"],
  stageIndex: 2,
  stageNotes: ["Received [DATE]", "[DATE]", "In progress", "CAD & GIS", "Senior review", "Files ready"],
  team: {
    initials: "SR",
    lead: "[SURVEYOR NAME]",
    role: "Lead surveyor",
    phone: "[PHONE]",
    instruments: "DGPS, total station",
    visit: "[DATE]",
    points: "[n]",
  },
  log: [
    { when: "[DATE] 10:40", what: "Control points CP-01 to CP-03 established with DGPS." },
    { when: "[DATE] 09:15", what: "Field crew reached site; base station set up." },
    { when: "[DATE] 17:30", what: "Site visit scheduled and crew assigned." },
    { when: "[DATE] 12:05", what: "Quote approved and advance payment received." },
    { when: "[DATE] 11:20", what: "Enquiry submitted for topographic survey, 12 acres." },
  ],
};

/* ---------------- Deliverables ---------------- */

export const DELIVERABLE_FILES = [
  { name: "Topographic survey report", format: "PDF", version: "v2", updated: "[DATE]" },
  { name: "Contour & feature drawing", format: "DWG", version: "v2", updated: "[DATE]" },
  { name: "Site boundary & points", format: "KMZ", version: "v2", updated: "[DATE]" },
  { name: "GIS layers", format: "SHP", version: "v1", updated: "[DATE]" },
  { name: "Survey points (E, N, RL)", format: "CSV", version: "v1", updated: "[DATE]" },
];

/* Demo geometry near Eluru, AP (lat, lng). Illustrative only. */
const C = { lat: 16.7107, lng: 81.0952 };
const off = (dLat: number, dLng: number): [number, number] => [C.lat + dLat, C.lng + dLng];

export const MAP_CENTER: [number, number] = [C.lat, C.lng];

export const GEO = {
  boundary: [off(-0.0016, -0.0022), off(-0.0014, 0.0021), off(0.0017, 0.0024), off(0.0019, -0.0019)],
  contours: [0, 1, 2, 3, 4, 5].map((i) =>
    Array.from({ length: 9 }, (_, k) => off(-0.0014 + i * 0.0006 + Math.sin(k / 1.6) * 0.00012, -0.0021 + k * 0.00054)),
  ),
  points: [
    { id: "CP-01", p: off(-0.0012, -0.0016), e: "312480.25", n: "1848932.10", rl: "[x]" },
    { id: "CP-02", p: off(-0.001, 0.0016), e: "[E]", n: "[N]", rl: "[x]" },
    { id: "CP-03", p: off(0.0014, 0.0018), e: "[E]", n: "[N]", rl: "[x]" },
    { id: "CP-04", p: off(0.0015, -0.0014), e: "[E]", n: "[N]", rl: "[x]" },
  ],
  ert: [
    [off(-0.0013, -0.0005), off(0.0016, -0.0003)],
    [off(-0.0012, 0.0009), off(0.0016, 0.0011)],
  ],
  parcels: [
    { label: "Sy.No 124", poly: [off(-0.0016, -0.0022), off(-0.0015, 0.0), off(0.0018, 0.0002), off(0.0019, -0.0019)] },
    { label: "Sy.No 125", poly: [off(-0.0015, 0.0), off(-0.0014, 0.0021), off(0.0, 0.0022), off(0.0002, 0.0001)] },
    { label: "Sy.No 131", poly: [off(0.0002, 0.0001), off(0.0, 0.0022), off(0.0017, 0.0024), off(0.0018, 0.0002)] },
  ],
};

export const LAYERS = [
  { id: "boundary", name: "Site boundary", color: "#D9AE4E" },
  { id: "contours", name: "Contours", color: "#1A4B66" },
  { id: "points", name: "Survey points", color: "#0F2E40" },
  { id: "ert", name: "ERT profile lines", color: "#0E7490" },
  { id: "parcels", name: "Cadastral parcels", color: "#7A5C14" },
] as const;
export type LayerId = (typeof LAYERS)[number]["id"];

/* ---------------- Admin ---------------- */

export type JobStatus = "New" | "In field" | "QC" | "Delivered";

export type Job = {
  id: string;
  client: string;
  clientType: string;
  service: string;
  site: string;
  status: JobStatus;
  crew: string | null;
};

export const JOBS: Job[] = [
  { id: "[ID-1]", client: "[CLIENT]", clientType: "Govt / PSU", service: "Pipeline route survey", site: "[KM] km · [DISTRICT]", status: "In field", crew: "Crew A" },
  { id: "[ID-2]", client: "[CLIENT]", clientType: "Developer", service: "Topographic survey", site: "12 ac · [VILLAGE]", status: "In field", crew: "Crew B" },
  { id: "[ID-3]", client: "[CLIENT]", clientType: "Landowner", service: "Cadastral survey", site: "[AREA] ac · [VILLAGE]", status: "New", crew: null },
  { id: "[ID-4]", client: "[CLIENT]", clientType: "EPC contractor", service: "ERT survey", site: "[n] lines · [SITE]", status: "QC", crew: "Crew C" },
  { id: "[ID-5]", client: "[CLIENT]", clientType: "Developer", service: "GIS mapping", site: "[AREA] ha · [SITE]", status: "Delivered", crew: "Crew A" },
];

export const CREWS = [
  { id: "Crew A", lead: "[SURVEYOR]", kit: "DGPS base + rover" },
  { id: "Crew B", lead: "[SURVEYOR]", kit: "Total station" },
  { id: "Crew C", lead: "[SURVEYOR]", kit: "ERT resistivity meter" },
  { id: "Drone team", lead: "[PILOT]", kit: "UAV + GCP kit" },
];

export const INVOICES = [
  { id: "[INV-1]", job: "[ID-5]", client: "[CLIENT]", amount: "₹ [AMOUNT]", status: "Due" },
  { id: "[INV-2]", job: "[ID-2]", client: "[CLIENT]", amount: "₹ [AMOUNT]", status: "Advance paid" },
  { id: "[INV-3]", job: "[ID-1]", client: "[CLIENT]", amount: "₹ [AMOUNT]", status: "Paid" },
];
