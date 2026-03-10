"use client";

import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { COUNTIES_BY_STATE } from "@/lib/mock-data";
import type { PermitFilter, Department, PermitStatus, State } from "@/types/permit";

interface SearchPanelProps {
    filters: PermitFilter;
    onFiltersChange: (filters: PermitFilter) => void;
}

const DEPARTMENTS: Department[] = ["Plumbing", "Electrical", "HVAC"];
const STATES: State[] = ["Virginia", "Maryland", "DC"];
const STATUSES: PermitStatus[] = [
    "Pending",
    "In Review",
    "Approved",
    "Rejected",
    "Inspection Scheduled",
    "Closed",
    "Expired",
];

export function SearchPanel({ filters, onFiltersChange }: SearchPanelProps) {
    const updateFilter = useCallback(
        (key: keyof PermitFilter, value: string | null | undefined) => {
            const updated = { ...filters, [key]: value ?? undefined, page: 1 };
            // Reset county when state changes
            if (key === "state") {
                updated.county = undefined;
            }
            onFiltersChange(updated);
        },
        [filters, onFiltersChange]
    );

    const clearFilters = () => {
        onFiltersChange({
            isArchived: filters.isArchived,
            sortBy: "dateNewest",
            page: 1,
            perPage: 25,
        });
    };

    const counties = filters.state
        ? COUNTIES_BY_STATE[filters.state] || []
        : [];

    const hasFilters =
        filters.search ||
        filters.department ||
        filters.state ||
        filters.county ||
        filters.status ||
        filters.dateFrom ||
        filters.dateTo;

    return (
        <div className="w-80 shrink-0 bg-slate-50 border-r border-slate-200 p-5 space-y-5 overflow-y-auto h-[calc(100vh-4rem)]">
            <div>
                <h2 className="text-sm font-semibold text-slate-900">Search Permits</h2>
                <p className="text-xs text-slate-400 mt-0.5">Filter your results</p>
            </div>

            {/* Search Input */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                    placeholder="Job #, Permit #, or Address..."
                    value={filters.search || ""}
                    onChange={(e) => updateFilter("search", e.target.value || undefined)}
                    className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500"
                />
            </div>

            {/* Department Filter */}
            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-500">Department</Label>
                <Select
                    value={filters.department || "all"}
                    onValueChange={(v) =>
                        updateFilter("department", v === "all" ? undefined : v)
                    }
                >
                    <SelectTrigger className="bg-white border-slate-200">
                        <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        {DEPARTMENTS.map((d) => (
                            <SelectItem key={d} value={d}>
                                {d}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* State Filter */}
            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-500">State</Label>
                <Select
                    value={filters.state || "all"}
                    onValueChange={(v) =>
                        updateFilter("state", v === "all" ? undefined : v)
                    }
                >
                    <SelectTrigger className="bg-white border-slate-200">
                        <SelectValue placeholder="All States" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All States</SelectItem>
                        {STATES.map((s) => (
                            <SelectItem key={s} value={s}>
                                {s}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* County Filter (dynamic) */}
            {counties.length > 0 && (
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-500">County</Label>
                    <Select
                        value={filters.county || "all"}
                        onValueChange={(v) =>
                            updateFilter("county", v === "all" ? undefined : v)
                        }
                    >
                        <SelectTrigger className="bg-white border-slate-200">
                            <SelectValue placeholder="All Counties" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Counties</SelectItem>
                            {counties.map((c) => (
                                <SelectItem key={c} value={c}>
                                    {c}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}

            {/* Status Filter */}
            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-500">Status</Label>
                <Select
                    value={filters.status || "all"}
                    onValueChange={(v) =>
                        updateFilter("status", v === "all" ? undefined : v)
                    }
                >
                    <SelectTrigger className="bg-white border-slate-200">
                        <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        {STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                                {s}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Date Range */}
            <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-500">
                    Submitted Date
                </Label>
                <div className="grid grid-cols-2 gap-2">
                    <Input
                        type="date"
                        value={filters.dateFrom || ""}
                        onChange={(e) =>
                            updateFilter("dateFrom", e.target.value || undefined)
                        }
                        className="bg-white border-slate-200 text-xs"
                        placeholder="From"
                    />
                    <Input
                        type="date"
                        value={filters.dateTo || ""}
                        onChange={(e) =>
                            updateFilter("dateTo", e.target.value || undefined)
                        }
                        className="bg-white border-slate-200 text-xs"
                        placeholder="To"
                    />
                </div>
            </div>

            {/* Clear Filters */}
            {hasFilters && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-slate-500 hover:text-slate-700 w-full"
                >
                    <X className="h-3.5 w-3.5 mr-1.5" />
                    Clear Filters
                </Button>
            )}
        </div>
    );
}
