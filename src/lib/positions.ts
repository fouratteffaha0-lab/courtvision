export const POSITION_LABELS: Record<string, string> = {
  SETTER: "Setter",
  LIBERO: "Libero",
  OUTSIDE_HITTER: "Outside hitter",
  MIDDLE_BLOCKER: "Middle blocker",
  OPPOSITE: "Opposite",
};

export const POSITION_OPTIONS = [
  { value: "SETTER", label: "Setter" },
  { value: "LIBERO", label: "Libero" },
  { value: "OUTSIDE_HITTER", label: "Outside hitter" },
  { value: "MIDDLE_BLOCKER", label: "Middle blocker" },
  { value: "OPPOSITE", label: "Opposite" },
];

export const POSITION_SHORT: Record<string, string> = {
  SETTER: "S",
  LIBERO: "L",
  OUTSIDE_HITTER: "OH",
  MIDDLE_BLOCKER: "MB",
  OPPOSITE: "OPP",
};

export function positionLabel(code: string): string {
  return POSITION_LABELS[code] ?? code;
}
