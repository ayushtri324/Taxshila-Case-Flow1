import React from "react";
import { Badge } from "@/components/ui/badge";

export function CaseStatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; className: string }> = {
    new: { label: "New", className: "bg-slate-500 hover:bg-slate-600 text-white" },
    interested: { label: "Interested", className: "bg-green-600 hover:bg-green-700 text-white" },
    not_interested: { label: "Not Interested", className: "bg-red-500 hover:bg-red-600 text-white" },
    not_picking: { label: "Not Picking Call", className: "bg-amber-500 hover:bg-amber-600 text-white" },
    converted: { label: "Converted", className: "bg-emerald-700 hover:bg-emerald-800 text-white" },
    not_converted: { label: "Not Converted", className: "bg-rose-800 hover:bg-rose-900 text-white" },
  };

  const config = statusConfig[status] || { label: status, className: "bg-gray-500" };

  return (
    <Badge className={`font-medium shadow-none ${config.className}`}>
      {config.label}
    </Badge>
  );
}
