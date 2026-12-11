"use client";

import { useMemo } from "react";
import { CalendarDays } from "lucide-react";

interface ActivityHeatmapProps {
  activityByDate: Record<string, number>;
  title?: string;
  weeks?: number;
}

export function ActivityHeatmap({
  activityByDate,
  title = "Heatmap Aktivitas Logbook (12 Minggu Terakhir)",
  weeks = 12,
}: ActivityHeatmapProps) {
  const days = useMemo(() => {
    const totalDays = weeks * 7;
    const now = new Date();
    const jakartaNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const list: { date: string; count: number }[] = [];

    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(jakartaNow.getTime());
      d.setUTCDate(d.getUTCDate() - i);
      const iso = d.toISOString().slice(0, 10);
      list.push({ date: iso, count: activityByDate[iso] || 0 });
    }
    return list;
  }, [activityByDate, weeks]);

  const totalEntries = days.reduce((acc, d) => acc + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;

  function cellColor(count: number) {
    if (count === 0) return "bg-slate-100 border-slate-200/70";
    if (count === 1) return "bg-sky-200 border-sky-300";
    if (count === 2) return "bg-[#0B74DE] border-[#0B74DE]";
    return "bg-[#D4FF4F] border-[#a8d818]";
  }

  return (
    <div className="bento-card rounded-3xl p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#0B74DE]" />
          <h3 className="text-sm font-extrabold text-[#111318]">{title}</h3>
        </div>
        <div className="text-[11px] font-bold text-slate-500">
          {activeDays} hari aktif • {totalEntries} logbook
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="grid grid-flow-col grid-rows-7 gap-1.5 min-w-max"
          aria-label="Logbook Activity Heatmap"
        >
          {days.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.count} logbook`}
              className={`h-3.5 w-3.5 rounded-[4px] border transition-transform hover:scale-125 ${cellColor(d.count)}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] font-semibold text-slate-400">
        <span>Jarang</span>
        <span className="h-3 w-3 rounded-[3px] bg-slate-100 border border-slate-200" />
        <span className="h-3 w-3 rounded-[3px] bg-sky-200" />
        <span className="h-3 w-3 rounded-[3px] bg-[#0B74DE]" />
        <span className="h-3 w-3 rounded-[3px] bg-[#D4FF4F] border border-[#a8d818]" />
        <span>Aktif</span>
      </div>
    </div>
  );
}
