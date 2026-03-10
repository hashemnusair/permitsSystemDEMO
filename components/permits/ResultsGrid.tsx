"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DepartmentBadge } from "@/components/shared/DepartmentBadge";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Permit, PaginatedResult, PermitFilter } from "@/types/permit";

interface ResultsGridProps {
    data: PaginatedResult<Permit> | undefined;
    isLoading: boolean;
    filters: PermitFilter;
    onFiltersChange: (filters: PermitFilter) => void;
}

export function ResultsGrid({
    data,
    isLoading,
    filters,
    onFiltersChange,
}: ResultsGridProps) {
    const permits = data?.data || [];
    const total = data?.total || 0;
    const page = data?.page || 1;
    const totalPages = data?.totalPages || 1;

    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
                <p className="text-sm text-slate-500">
                    {isLoading ? (
                        <span className="animate-pulse">Loading...</span>
                    ) : (
                        <>
                            Showing{" "}
                            <span className="font-medium text-slate-700">
                                {permits.length}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-slate-700">{total}</span>{" "}
                            permits
                        </>
                    )}
                </p>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Sort by:</span>
                    <Select
                        value={filters.sortBy || "dateNewest"}
                        onValueChange={(v) =>
                            onFiltersChange({
                                ...filters,
                                sortBy: v as PermitFilter["sortBy"],
                            })
                        }
                    >
                        <SelectTrigger className="w-[160px] h-8 text-xs border-slate-200">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="dateNewest">Date (Newest)</SelectItem>
                            <SelectItem value="dateOldest">Date (Oldest)</SelectItem>
                            <SelectItem value="jobNumber">Job # A–Z</SelectItem>
                            <SelectItem value="county">County</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
                {isLoading ? (
                    <div className="p-6 space-y-3">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="flex gap-4 animate-pulse">
                                <div className="h-5 bg-slate-100 rounded w-20" />
                                <div className="h-5 bg-slate-100 rounded w-28" />
                                <div className="h-5 bg-slate-100 rounded w-16" />
                                <div className="h-5 bg-slate-100 rounded flex-1" />
                                <div className="h-5 bg-slate-100 rounded w-24" />
                                <div className="h-5 bg-slate-100 rounded w-20" />
                            </div>
                        ))}
                    </div>
                ) : permits.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 mb-4">
                            <Search className="h-7 w-7 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-700">
                            No permits match your search
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            Try adjusting your filters or search query
                        </p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50 hover:bg-slate-50">
                                <TableHead className="text-xs font-medium text-slate-500 w-[100px]">
                                    Job #
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500 w-[130px]">
                                    Permit #
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500 w-[110px]">
                                    Department
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500">
                                    Address
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500 w-[140px]">
                                    County, State
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500 w-[140px]">
                                    Status
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500 w-[110px]">
                                    Inspection
                                </TableHead>
                                <TableHead className="text-xs font-medium text-slate-500 w-[100px]">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {permits.map((permit, idx) => (
                                <TableRow
                                    key={permit.id}
                                    className={`${idx % 2 === 0 ? "bg-white" : "bg-slate-50"} hover:bg-blue-50/50 transition-colors cursor-pointer`}
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            window.location.href = `/jobs/${permit.id}`;
                                        }
                                    }}
                                >
                                    <TableCell>
                                        <Link
                                            href={`/jobs/${permit.id}`}
                                            className="font-permit text-sm text-blue-700 hover:text-blue-800 font-medium"
                                        >
                                            {permit.jobNumber}
                                        </Link>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-permit text-xs text-slate-500">
                                            {permit.permitNumber}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <DepartmentBadge department={permit.department} />
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-slate-700 line-clamp-1">
                                            {permit.address}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-slate-600">
                                            {permit.county}, {permit.state === "DC" ? "DC" : permit.state.substring(0, 2)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={permit.status} />
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-slate-500">
                                            {formatDate(permit.inspectionDate)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Link href={`/jobs/${permit.id}`}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-xs border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-200 hover:bg-blue-50"
                                            >
                                                View
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 bg-white">
                    <p className="text-xs text-slate-400">
                        Page {page} of {totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1}
                            onClick={() =>
                                onFiltersChange({ ...filters, page: page - 1 })
                            }
                            className="h-8 text-xs border-slate-200"
                        >
                            <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= totalPages}
                            onClick={() =>
                                onFiltersChange({ ...filters, page: page + 1 })
                            }
                            className="h-8 text-xs border-slate-200"
                        >
                            Next
                            <ChevronRight className="h-3.5 w-3.5 ml-1" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
