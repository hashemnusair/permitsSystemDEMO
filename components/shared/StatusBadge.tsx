import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { PermitStatus } from "@/types/permit";

const STATUS_CONFIG: Record<
    PermitStatus,
    { className: string; dotColor: string }
> = {
    Pending: {
        className: "bg-amber-50 text-amber-700 border-amber-200",
        dotColor: "bg-amber-500",
    },
    "In Review": {
        className: "bg-blue-50 text-blue-700 border-blue-200",
        dotColor: "bg-blue-500",
    },
    Approved: {
        className: "bg-green-50 text-green-700 border-green-200",
        dotColor: "bg-green-500",
    },
    Rejected: {
        className: "bg-red-50 text-red-700 border-red-200",
        dotColor: "bg-red-500",
    },
    Expired: {
        className: "bg-gray-50 text-gray-600 border-gray-200",
        dotColor: "bg-gray-400",
    },
    "Inspection Scheduled": {
        className: "bg-cyan-50 text-cyan-700 border-cyan-200",
        dotColor: "bg-cyan-500",
    },
    Closed: {
        className: "bg-slate-100 text-slate-600 border-slate-200",
        dotColor: "bg-slate-400",
    },
};

interface StatusBadgeProps {
    status: PermitStatus;
    className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;

    return (
        <Badge
            variant="outline"
            className={cn(
                "font-medium text-xs px-2.5 py-0.5 rounded-full border",
                config.className,
                className
            )}
        >
            <span
                className={cn("inline-block h-1.5 w-1.5 rounded-full mr-1.5", config.dotColor)}
            />
            {status}
        </Badge>
    );
}
