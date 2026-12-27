import React from "react";
import { Users, Calendar, ArrowRight } from "lucide-react";

const SubjectCard = ({ subjectGroup, onSelectSubject }) => { 
  const { subjectName, courseCode, board, batches } = subjectGroup;
  const batchCount = batches.length;

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
      {/* Top badges */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">
            Featured
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <Users className="h-3.5 w-3.5" />
            {batchCount} {batchCount === 1 ? "Batch" : "Batches"}
          </span>
        </div>

        {/* Code & Subject Title */}
        {courseCode && (
          <p className="text-xs font-bold tracking-wide text-indigo-600 uppercase">
            {courseCode}
          </p>
        )}
        <h3 className="mt-1 text-xl font-bold text-gray-900">{subjectName}</h3>
        <p className="mt-1 text-sm text-gray-500">
          {board ? `${board} based learners` : "Guided learning track"}
        </p>

        {/* Quick Preview Info */}
        <div className="mt-4 flex items-center gap-2 text-xs text-gray-600">
          <Calendar className="h-4 w-4 text-gray-400" />
          <span>Multiple timings &amp; faculty options</span>
        </div>
      </div>

      {/* Footer CTA (Clean flex spacing so nothing wraps awkwardly) */}
      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
        <div>
          <p className="text-xs text-gray-400">Learning Track</p>
          <p className="text-sm font-semibold text-gray-800">Guided cohort</p>
        </div>

        <button
          onClick={() => onSelectSubject(subjectGroup)}
          className="inline-flex hover:cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          View Batches
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
};

export default SubjectCard;