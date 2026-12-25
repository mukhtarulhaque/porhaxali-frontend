import React, { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle, Clock } from "lucide-react";

const BatchAssignmentsTab = ({ assignments }) => {
  const [expandedId, setExpandedId] = useState(assignments[0]?.id ?? null);

  return (
    <div className="space-y-4">
      {assignments.map((item) => {
        const isOpen = expandedId === item.id;
        const submittedCount = item.submissions.filter((s) => s.submitted).length;

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => setExpandedId(isOpen ? null : item.id)}
              className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50/70 hover:cursor-pointer sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.status === "GRADED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Due: <span className="font-semibold text-slate-700">{item.dueDate}</span> • Total Marks:{" "}
                  <span className="font-semibold text-slate-700">{item.totalMarks}</span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {submittedCount}/{item.submissions.length} Submitted
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-slate-100 px-5 py-4">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {item.submissions.map((sub) => (
                    <div
                      key={sub.studentId}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {sub.studentName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {sub.submitted ? `Submitted: ${sub.submittedAt}` : "Pending submission"}
                        </p>
                      </div>

                      <div className="ml-3 shrink-0 text-right">
                        {sub.submitted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle className="h-3.5 w-3.5" />
                            {sub.score !== null ? `${sub.score}/${item.totalMarks}` : "Submitted"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                            <Clock className="h-3.5 w-3.5" />
                            Pending
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default BatchAssignmentsTab;