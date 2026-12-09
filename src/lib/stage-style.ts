import type { Stage } from "./data";

export const STAGE_STYLE: Record<Stage, string> = {
  Enquiry: "bg-gold-50 text-gold-ink",
  "Quote approved": "bg-[#FEF3C7] text-[#92400E]",
  "Field survey": "bg-teal-50 text-teal",
  Processing: "bg-[#E0F2FE] text-[#075985]",
  "QC check": "bg-[#EDE9FE] text-[#5B21B6]",
  Delivered: "bg-navy text-white",
};
