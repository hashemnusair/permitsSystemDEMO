"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { CalendarDays, Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface InspectionDatePickerProps {
    currentDate?: string;
    onDateChange: (date: string) => Promise<void>;
}

export function InspectionDatePicker({
    currentDate,
    onDateChange,
}: InspectionDatePickerProps) {
    const [open, setOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(
        currentDate ? new Date(currentDate) : undefined
    );
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!selectedDate) return;
        setSaving(true);
        try {
            const iso = selectedDate.toISOString().split("T")[0];
            await onDateChange(iso);
            toast.success("Inspection date updated");
            setOpen(false);
        } catch {
            toast.error("Failed to update inspection date");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            <span className="text-sm text-slate-700">
                {currentDate ? formatDate(currentDate) : "Not scheduled"}
            </span>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(true)}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-7 px-2"
            >
                <Pencil className="h-3 w-3 mr-1" />
                Edit
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-[380px] panel-accent">
                    <DialogHeader>
                        <DialogTitle className="text-slate-900">
                            Set Inspection Date
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex justify-center py-4">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            className="rounded-lg border border-slate-200"
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                            className="border-slate-200"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!selectedDate || saving}
                            className="bg-blue-700 hover:bg-blue-800 text-white"
                        >
                            {saving ? "Saving..." : "Save Date"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
