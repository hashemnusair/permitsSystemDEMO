import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, isToday, isThisWeek, isThisMonth } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | undefined): string {
  if (!dateString) return "—";
  try {
    return format(parseISO(dateString), "MMM d, yyyy");
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string | undefined): string {
  if (!dateString) return "—";
  try {
    return format(parseISO(dateString), "MMM d, yyyy 'at' h:mm a");
  } catch {
    return dateString;
  }
}

export function formatFullDate(date: Date): string {
  return format(date, "EEEE, MMMM d, yyyy");
}

export function formatTime(date: Date): string {
  return format(date, "HH:mm");
}

export function isDateToday(dateString: string | undefined): boolean {
  if (!dateString) return false;
  try {
    return isToday(parseISO(dateString));
  } catch {
    return false;
  }
}

export function isDateThisWeek(dateString: string | undefined): boolean {
  if (!dateString) return false;
  try {
    return isThisWeek(parseISO(dateString), { weekStartsOn: 1 });
  } catch {
    return false;
  }
}

export function isDateThisMonth(dateString: string | undefined): boolean {
  if (!dateString) return false;
  try {
    return isThisMonth(parseISO(dateString));
  } catch {
    return false;
  }
}

export function formatPermitNumber(num: string): string {
  return num.toUpperCase();
}

export function formatJobNumber(num: string): string {
  return num.toUpperCase();
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
