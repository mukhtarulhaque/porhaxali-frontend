import React, { useState } from "react";
import { Search } from "lucide-react";

const STATUS_STYLES = {
  PRESENT: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ABSENT: "bg-rose-50 text-rose-700 border-rose-200",
  LATE: "bg-amber-50 text-amber-700 border-amber-200",
};

const BatchStudentsTab = ({ students, onUpdateAttendance }) => {
  const [query, setQuery] = useState("");

  const filtered = students.filter((s) =>
    [s.name, s.email].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Enrolled Students & Attendance
          </h2>
          <p className="text-xs text-slate-500">
            Track overall attendance percentage and mark today&apos;s status.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <th className="py-3 pr-4">Student</th>
              <th className="px-4 py-3">Attendance</th>
              <th className="px-4 py-3">Assignments</th>
              <th className="px-4 py-3">Avg. Score</th>
              <th className="py-3 pl-4 text-right">Today&apos;s Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((student) => (
              <tr key={student.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-slate-900">{student.name}</p>
                  <p className="text-xs text-slate-500">{student.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          student.attendancePct >= 85
                            ? "bg-emerald-500"
                            : student.attendancePct >= 75
                            ? "bg-amber-500"
                            : "bg-rose-500"
                        }`}
                        style={{ width: `${student.attendancePct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">
                      {student.attendancePct}% ({student.attendedClasses}/{student.totalClasses})
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                  {student.assignmentsSubmitted}/{student.totalAssignments} submitted
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                  {student.avgScore}%
                </td>
                <td className="py-3.5 pl-4 text-right">
                  <div className="inline-flex gap-1.5">
                    {["PRESENT", "LATE", "ABSENT"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateAttendance(student.id, st)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition hover:cursor-pointer ${
                          student.todayStatus === st
                            ? STATUS_STYLES[st]
                            : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        {st[0] + st.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((student) => (
          <div
            key={student.id}
            className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{student.name}</p>
                <p className="text-xs text-slate-500">{student.email}</p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  STATUS_STYLES[student.todayStatus]
                }`}
              >
                {student.todayStatus}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white p-2 border border-slate-100">
                <p className="text-slate-400">Attendance</p>
                <p className="font-semibold text-slate-800">{student.attendancePct}%</p>
              </div>
              <div className="rounded-lg bg-white p-2 border border-slate-100">
                <p className="text-slate-400">Assignments</p>
                <p className="font-semibold text-slate-800">
                  {student.assignmentsSubmitted}/{student.totalAssignments}
                </p>
              </div>
            </div>

            <div className="mt-3 flex gap-1.5">
              {["PRESENT", "LATE", "ABSENT"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateAttendance(student.id, st)}
                  className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                    student.todayStatus === st
                      ? STATUS_STYLES[st]
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {st[0] + st.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">
          No students match your search.
        </p>
      )}
    </div>
  );
};

export default BatchStudentsTab;