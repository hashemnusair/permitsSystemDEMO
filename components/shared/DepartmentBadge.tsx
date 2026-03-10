import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Department } from "@/types/permit";

const DEPT_CONFIG: Record<Department, { className: string; icon: string }> = {
    Electrical: {
        className: "bg-blue-50 text-blue-700 border-blue-200",
        icon: "⚡",
    },
    Plumbing: {
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: "🔧",
    },
    HVAC: {
        className: "bg-orange-50 text-orange-700 border-orange-200",
        icon: "❄️",
    },
};

interface DepartmentBadgeProps {
    department: Department;
    className?: string;
}

export function DepartmentBadge({ department, className }: DepartmentBadgeProps) {
    const config = DEPT_CONFIG[department] || DEPT_CONFIG.Plumbing;

    return (
        <Badge
            variant="outline"
            className={cn(
                "font-medium text-xs px-2 py-0.5 rounded-full border",
                config.className,
                className
            )}
        >
            <span className="mr-1">{config.icon}</span>
            {department}
        </Badge>
    );
}
