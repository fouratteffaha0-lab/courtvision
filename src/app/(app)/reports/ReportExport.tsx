"use client";

import { Icon } from "@/components/ui/Icon";

export type ExportRow = {
  name: string;
  position: string;
  matches: number;
  points: number;
  pointsPerMatch: number;
  attendance: number;
  attackEfficiency: number;
};

function toCsv(rows: ExportRow[]): string {
  const header = [
    "Player",
    "Position",
    "Matches",
    "Points",
    "Points per match",
    "Attendance %",
    "Attack efficiency %",
  ];
  const lines = rows.map((row) =>
    [
      row.name,
      row.position,
      row.matches,
      row.points,
      row.pointsPerMatch.toFixed(1),
      Math.round(row.attendance),
      Math.round(row.attackEfficiency),
    ]
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

export function ReportExport({ rows }: { rows: ExportRow[] }) {
  function downloadCsv() {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "courtvision-season-report.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={downloadCsv}
        className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card-bg)] px-3 py-2 text-xs font-medium text-[var(--color-ink)] shadow-sm transition hover:bg-[var(--color-chip-bg)]"
      >
        <Icon name="download" className="h-3.5 w-3.5" />
        Export CSV
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-orange-500)] px-3 py-2 text-xs font-semibold text-[var(--color-navy-900)] transition hover:bg-[var(--color-orange-700)]"
      >
        <Icon name="download" className="h-3.5 w-3.5" />
        Export PDF
      </button>
    </div>
  );
}
