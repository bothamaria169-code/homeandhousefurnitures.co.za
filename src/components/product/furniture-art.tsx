import type { CategorySlug } from "@/lib/types";

/** Simple drawings shown when a photo cannot load, so no card is ever blank. */
const tints: Record<CategorySlug, [bg: string, main: string, shade: string]> = {
  sofas: ["#EAF1EC", "#4C8068", "#2F5D50"], beds: ["#EEF0F6", "#8794B8", "#4F5D86"], chairs: ["#FFF3DC", "#E0A63A", "#94651A"],
  tables: ["#F6ECE2", "#B98453", "#7A5230"], storage: ["#F2EDE6", "#C49A6C", "#85613C"], lighting: ["#FFF6DC", "#F2BE4A", "#7D6330"],
  decor: ["#FAE9E3", "#D4785A", "#97472E"], outdoor: ["#E7F3E6", "#77A66B", "#456F3B"], kids: ["#E6F2F8", "#63A9C9", "#2F6F8E"],
  office: ["#ECEDEF", "#6E7683", "#3E4550"], industrial: ["#EEF0F1", "#E08A2E", "#4A525C"],
};
const shapes: Record<CategorySlug, (m: string, s: string) => JSX.Element> = {
  sofas: (m, s) => <><path d="M50 96q0-20 20-20h60q20 0 20 20v24H50z" fill={s} /><rect x="34" y="98" width="24" height="38" rx="11" fill={m} /><rect x="142" y="98" width="24" height="38" rx="11" fill={m} /><rect x="56" y="112" width="43" height="24" rx="6" fill={m} /><rect x="101" y="112" width="43" height="24" rx="6" fill={m} /><path d="M50 136v12M150 136v12" stroke="#5B3A22" strokeWidth="5" strokeLinecap="round" /></>,
  beds: (m, s) => <><rect x="40" y="62" width="120" height="60" rx="12" fill={s} /><rect x="54" y="88" width="42" height="22" rx="8" fill="#fff" /><rect x="104" y="88" width="42" height="22" rx="8" fill="#fff" /><rect x="34" y="104" width="132" height="34" rx="9" fill={m} /><path d="M44 138v10M156 138v10" stroke="#5B3A22" strokeWidth="5" strokeLinecap="round" /></>,
  chairs: (m, s) => <><path d="M66 74q0-20 34-20t34 20v38H66z" fill={s} /><rect x="58" y="104" width="84" height="22" rx="10" fill={m} /><path d="M70 126l-8 26M130 126l8 26" stroke="#5B3A22" strokeWidth="6" strokeLinecap="round" /></>,
  tables: (m, s) => <><ellipse cx="100" cy="90" rx="66" ry="13" fill={m} /><path d="M34 90q0 7 66 18 66-11 66-18v5q0 14-66 14T34 95z" fill={s} /><path d="M62 104l-8 44M138 104l8 44M100 109v38" stroke={s} strokeWidth="6" strokeLinecap="round" /></>,
  storage: (m, s) => <><rect x="52" y="46" width="96" height="102" rx="5" fill={m} /><path d="M60 54h80v24H60zM60 84h80v24H60zM60 114h80v26H60z" fill={s} /><path d="M66 60h8v18h-8zM76 64h7v14h-7zM112 94h18v14h-18zM68 122h30v18H68z" fill="#fff" opacity=".8" /></>,
  lighting: (m, s) => <><path d="M76 50h48l16 40H60z" fill={m} /><path d="M60 90l-16 58h112l-16-58z" fill={m} opacity=".22" /><path d="M100 90v54" stroke={s} strokeWidth="5" /><rect x="76" y="143" width="48" height="8" rx="4" fill={s} /></>,
  decor: (m, s) => <><path d="M82 92q-18 12-18 32 0 24 36 24t36-24q0-20-18-32z" fill={m} /><rect x="80" y="84" width="40" height="10" rx="5" fill={s} /><path d="M100 84V50M92 84L78 56M108 84l14-28" stroke="#6E8B5B" strokeWidth="4" strokeLinecap="round" /><circle cx="100" cy="46" r="8" fill={s} /><circle cx="76" cy="52" r="7" fill={s} /><circle cx="124" cy="52" r="7" fill={s} /></>,
  outdoor: (m, s) => <><path d="M42 82q58-54 116 0z" fill={m} /><path d="M100 54v94" stroke={s} strokeWidth="5" /><rect x="72" y="116" width="56" height="7" rx="3" fill={s} /><path d="M46 112v36M46 128h20v20M154 112v36M154 128h-20v20" fill="none" stroke={s} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></>,
  kids: (m, s) => <><path d="M100 40l58 36H42z" fill={s} /><path d="M52 76v74M148 76v74" stroke={s} strokeWidth="7" strokeLinecap="round" /><rect x="52" y="92" width="96" height="13" rx="4" fill={m} /><rect x="52" y="128" width="96" height="13" rx="4" fill={m} /><path d="M116 92v50M132 92v50M116 104h16M116 118h16" stroke="#fff" strokeWidth="4" /></>,
  office: (m, s) => <><rect x="36" y="100" width="128" height="9" rx="4" fill={s} /><path d="M50 109v40M150 109v40" stroke={s} strokeWidth="6" strokeLinecap="round" /><rect x="72" y="56" width="56" height="35" rx="4" fill={m} /><path d="M100 91v9M88 100h24" stroke={m} strokeWidth="5" /><rect x="116" y="109" width="32" height="22" rx="3" fill={m} /></>,
  industrial: (m, s) => <><path d="M48 44v106M152 44v106" stroke={s} strokeWidth="7" strokeLinecap="round" /><rect x="46" y="58" width="108" height="8" rx="2" fill={m} /><rect x="46" y="96" width="108" height="8" rx="2" fill={m} /><rect x="46" y="134" width="108" height="8" rx="2" fill={m} /><rect x="62" y="74" width="30" height="22" rx="2" fill={s} /><rect x="98" y="78" width="40" height="18" rx="2" fill={s} opacity=".6" /><rect x="70" y="110" width="58" height="24" rx="2" fill={s} opacity=".8" /></>,
};
export function FurnitureArt({ category, className }: { category: CategorySlug; className?: string }) {
  const [bg, main, shade] = tints[category];
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <rect width="200" height="200" fill={bg} />
      <ellipse cx="100" cy="152" rx="72" ry="6" fill="#000" opacity=".07" />
      {shapes[category](main, shade)}
    </svg>
  );
}
