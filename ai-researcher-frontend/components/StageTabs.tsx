"use client";

import type { Stage } from "@/lib/types";
import { MessageSquare, Search, BookOpen, FileText } from "lucide-react";

const STAGES: { id: Stage; label: string; icon: typeof Search }[] = [
  { id: "discover", label: "Discuss Topic", icon: MessageSquare },
  { id: "search", label: "Search arXiv", icon: Search },
  { id: "read", label: "Read Paper", icon: BookOpen },
  { id: "write", label: "Write & Render", icon: FileText },
];

export default function StageTabs({
  active,
  onChange,
}: {
  active: Stage;
  onChange: (s: Stage) => void;
}) {
  return (
    <nav
      aria-label="Research stages"
      className="flex gap-1 overflow-x-auto border-b border-line px-1 sm:gap-2"
    >
      {STAGES.map((stage, i) => {
        const isActive = active === stage.id;
        const Icon = stage.icon;
        return (
          <button
            key={stage.id}
            onClick={() => onChange(stage.id)}
            aria-current={isActive ? "step" : undefined}
            className={`group relative flex shrink-0 items-center gap-2 whitespace-nowrap rounded-t-lg border border-b-0 px-3 py-2.5 font-mono text-xs transition sm:px-4 sm:text-sm ${
              isActive
                ? "border-line bg-surface text-ink"
                : "border-transparent text-inkSoft hover:text-ink"
            }`}
          >
            <span className="text-inkSoft/70">{String(i + 1).padStart(2, "0")}</span>
            <Icon size={15} strokeWidth={1.75} />
            {stage.label}
            {isActive && (
              <span className="absolute inset-x-0 -bottom-px h-[2px] bg-teal" aria-hidden />
            )}
          </button>
        );
      })}
    </nav>
  );
}
