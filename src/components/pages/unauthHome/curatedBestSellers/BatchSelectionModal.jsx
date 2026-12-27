import React, { useState, useMemo, useEffect } from "react";
import { X, Clock, CalendarDays, User, FileText } from "lucide-react";

const FILTERS = ["All", "Morning", "Evening", "Weekend"];

const formatTo12Hour = (timeStr) => {
    if (!timeStr) return "";
  
    const str = String(timeStr).trim();
    // If already in 12-hour format (contains AM/PM), return as-is
    if (/am|pm/i.test(str)) return str;
  
    const [hoursStr, minutesStr = "00"] = str.split(":");
    let hours = parseInt(hoursStr, 10);
    if (Number.isNaN(hours)) return str;
  
    const minutes = minutesStr.slice(0, 2).padStart(2, "0");
    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // converts 0 -> 12 and 13 -> 1
  
    return `${hours}:${minutes} ${period}`;
  };

const matchesFilter = (batch, filter) => {
    if (filter === "All") return true;
  
    const days = Array.isArray(batch.daysOfWeek)
      ? batch.daysOfWeek.map((d) => d.toLowerCase())
      : String(batch.daysOfWeek || "").toLowerCase();
  
    const isWeekend = Array.isArray(days)
      ? days.every((d) => d.startsWith("sat") || d.startsWith("sun"))
      : days.includes("sat") || days.includes("sun");
  
    if (filter === "Weekend") return isWeekend;
  
    // Build start-to-end string from API fields or fallback to batch.timings
    const timing = String(
      batch.startTime && batch.endTime
        ? `${formatTo12Hour(batch.startTime)} – ${formatTo12Hour(batch.endTime)}`
        : batch.timings || ""
    ).toUpperCase();
  
    const [startPart = "", endPart = ""] = timing
      .split(/[–-]/)
      .map((part) => part.trim());
  
    if (filter === "Morning") return startPart.includes("AM");
    if (filter === "Evening") return startPart.includes("PM") || endPart.includes("PM");
  
    return true;
  };

const BatchSelectionModal = ({ subjectGroup, onClose, onEnroll }) => {
  const [activeFilter, setActiveFilter] = useState("All");

  // Reset filter to "All" whenever a different subject is opened
  useEffect(() => {
    setActiveFilter("All");
  }, [subjectGroup]);

  const filteredBatches = useMemo(() => {
    if (!subjectGroup?.batches) return [];
    return subjectGroup.batches.filter((batch) =>
      matchesFilter(batch, activeFilter)
    );
  }, [subjectGroup, activeFilter]);

  if (!subjectGroup) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 p-5">
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
              Class {subjectGroup.className} • {subjectGroup.board}
            </p>
            <h3 className="mt-0.5 text-xl font-bold text-gray-900">
              {subjectGroup.subjectName} — Available Batches
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 hover:cursor-pointer text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Timing Filter Pills */}
        <div className="flex flex-wrap gap-2 border-b border-gray-100 bg-gray-50/70 px-5 py-3">
          {FILTERS.map((filter) => {
            const count = subjectGroup.batches.filter((b) =>
              matchesFilter(b, filter)
            ).length;

            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`inline-flex hover:cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  activeFilter === filter
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {filter}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    activeFilter === filter
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Batch List */}
        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-5">
          {filteredBatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 py-8 text-center text-sm text-gray-500">
              No {activeFilter.toLowerCase()} batches available for{" "}
              {subjectGroup.subjectName}.
            </div>
          ) : (
            filteredBatches.map((batch) => (
              <div
                key={batch.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-indigo-300 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <h4 className="font-semibold text-gray-900">
                    {batch.name || batch.batchName}
                  </h4>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-indigo-500" />
                      {/* {batch.timings || "Schedule TBA"} */}
                      {batch.startTime && batch.endTime
                        ? `${formatTo12Hour(batch.startTime)} – ${formatTo12Hour(batch.endTime)}`
                        : batch.timings || "Schedule TBA"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-indigo-500" />
                      {Array.isArray(batch.daysOfWeek)
                        ? batch.daysOfWeek.join(", ")
                        : batch.daysOfWeek || "Mon–Fri"}
                    </span>
                    {batch.instructorName && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-indigo-500" />
                        {batch.instructorName}
                      </span>
                    )}
                    {batch.description && (
                        <span className="inline-flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5 text-indigo-500" />
                            {batch.description}
                        </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onEnroll(batch)}
                  className="shrink-0 hover:cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Enroll Now
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchSelectionModal;