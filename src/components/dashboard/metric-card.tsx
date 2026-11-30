import type { LucideIcon } from "lucide-react";

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent = "forest",
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  accent?: "forest" | "olive" | "sage" | "amber";
}) {
  const colors = {
    forest: "bg-[#eaf2eb] text-[#35684a]",
    olive: "bg-[#f0f3df] text-[#75863a]",
    sage: "bg-[#e9f2ef] text-[#4c7f70]",
    amber: "bg-[#fbf2df] text-[#a47735]",
  };

  return (
    <article className="group rounded-xl border border-[#e4e9e3] bg-white p-5 shadow-[0_2px_8px_rgba(27,45,33,.025)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d3dfd3] hover:shadow-[0_12px_30px_rgba(27,45,33,.06)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-[#748178]">{label}</p>
          <p className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.06em] text-[#1b2b21]">{value}</p>
        </div>
        <div className={`grid size-9 place-items-center rounded-lg ${colors[accent]}`}>
          <Icon className="size-[17px]" strokeWidth={1.8} />
        </div>
      </div>
      <p className="mt-3 text-[11px] leading-4 text-[#89958b]">{detail}</p>
    </article>
  );
}
