import type { DeityId } from "@/lib/api/types";

/** The ring of petals around the moon. */
export function haloMarkup(id: DeityId, day: boolean) {
  const colour = day ? "#b9782e" : id === "shiva" || id === "saraswati" ? "#dfeaff" : "#ffdc9c";
  const count = 54;
  const rays = Array.from({ length: count }, (_, i) => `<path transform="rotate(${(i * 360) / count})" d="M-9.6 -168C-9 -180 -4 -186 0 -193C4 -186 9 -180 9.6 -168"/>`).join("");
  return `<g fill="none" stroke="${colour}" stroke-width="1.1" opacity=".62"><circle r="161"/><circle r="165"/>${rays}</g>`;
}
