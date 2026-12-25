import React from "react";
import { Calendar, Clock, Award } from "lucide-react";

const BatchExamsTab = ({ exams, formatTo12Hour }) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {exams.map((exam) => (
        <div
          key={exam.id}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{exam.title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">Syllabus: {exam.syllabus}</p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                exam.status === "COMPLETED"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-indigo-50 text-indigo-700"
              }`}
            >
              {exam.status}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {exam.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {formatTo12Hour(exam.startTime)} – {formatTo12Hour(exam.endTime)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-slate-400" />
              {exam.totalMarks} Marks
            </span>
          </div>

          {exam.status === "COMPLETED" && (
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-slate-400">Class Average</p>
                <p className="font-semibold text-slate-800">
                  {exam.classAverage} / {exam.totalMarks}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-slate-400">Highest Score</p>
                <p className="font-semibold text-emerald-700">
                  {exam.highestScore} / {exam.totalMarks}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default BatchExamsTab;