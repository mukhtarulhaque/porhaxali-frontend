import React, { useRef, useEffect, useMemo, useState } from "react";
import Sidebar from "./Sidebar";
import Axios from "../../../api/Axios";
import { GET_ALL_BATCHES, GET_MY_STUDENT_PROFILE } from "../../../api/Urls"; // replace GET_STUDENT_PROFILE with your actual URL constant
import UseAuth from "../../Hooks/UseAuth";
import { studentTabs } from "../commom/CommonArrays";
import {
  Search,
  Clock,
  Calendar,
  BookOpen,
  User,
  Sparkles,
  RefreshCw,
  ChevronDown, Check
} from "lucide-react";
import BatchDetailsModal from "./components/BatchDetailsModal";

const formatTo12Hour = (timeStr) => {
  if (!timeStr) return "";
  const str = String(timeStr).trim();
  if (/am|pm/i.test(str)) return str;

  const [hoursStr, minutesStr = "00"] = str.split(":");
  let hours = parseInt(hoursStr, 10);
  if (Number.isNaN(hours)) return str;

  const minutes = minutesStr.slice(0, 2).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${period}`;
};

export default function CoursesPage() {
  const { auth } = UseAuth();

  const [batches, setBatches] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [onlyMatching, setOnlyMatching] = useState(true);

  const [showMoreSubjects, setShowMoreSubjects] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const dropdownRef = useRef(null);

  // Fetch both batches and student profile in parallel
  const fetchData = async (signal) => {
    setLoading(true);
    setError("");
    try {
      const headers = {
        Authorization: `Bearer ${auth?.jwtToken}`,
        Accept: "application/json",
      };

      const [batchesRes, profileRes] = await Promise.all([
        Axios.get(GET_ALL_BATCHES, { headers, signal }),
        Axios.get(GET_MY_STUDENT_PROFILE, { headers, signal }).catch(() => null),
      ]);

      const batchesData = batchesRes.data?.data ?? batchesRes.data;
      setBatches(Array.isArray(batchesData) ? batchesData : []);

      if (profileRes) {
        const profileData = profileRes.data?.data ?? profileRes.data;
        setStudentProfile(profileData || null);
      } else {
        setStudentProfile(null);
      }
    } catch (err) {
      if (
        err.name === "CanceledError" ||
        err.name === "AbortError" ||
        err.code === "ERR_CANCELED"
      ) {
        return;
      }
      setError(
        err.response?.data?.message || "Unable to load batches right now."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!auth?.jwtToken) return;
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [auth?.jwtToken]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowMoreSubjects(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Read student preferences from the fetched profile
  const studentClass = String(
    studentProfile?.classLevel ??
      studentProfile?.className ??
      studentProfile?.classId ??
      studentProfile?.grade ??
      ""
  ).trim();

  const studentBoard = String(studentProfile?.board ?? "")
    .trim()
    .toLowerCase();

  const studentSubjects = useMemo(() => {
    const raw =
      studentProfile?.subjectPreferences ??
      studentProfile?.preferredSubjects ??
      studentProfile?.subjects ??
      [];
    if (Array.isArray(raw)) {
      return raw
        .map((s) =>
          typeof s === "string" ? s : s?.name || s?.subjectName || ""
        )
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    }
    return String(raw)
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }, [studentProfile]);

  const hasStudentPrefs = Boolean(
    studentClass || studentBoard || studentSubjects.length > 0
  );

  // Match batches against student's class, board, and subject preferences
  const matchedBatches = useMemo(() => {
    if (!onlyMatching || !hasStudentPrefs) return batches;

    return batches.filter((batch) => {
      const batchClass = String(
        batch?.classLevel ??
          batch?.className ??
          batch?.classId ??
          batch?.grade ??
          ""
      ).trim();

      const batchBoard = String(batch?.board ?? "")
        .trim()
        .toLowerCase();

      const batchSubject = String(
        batch?.subjectName ?? batch?.courseName ?? batch?.subject ?? ""
      )
        .trim()
        .toLowerCase();

      const matchesClass = !studentClass || batchClass === studentClass;
      const matchesBoard =
        !studentBoard || !batchBoard || batchBoard.includes(studentBoard);
      const matchesSubject =
        studentSubjects.length === 0 ||
        studentSubjects.some((pref) => batchSubject.includes(pref));

      return matchesClass && matchesBoard && matchesSubject;
    });
  }, [
    batches,
    onlyMatching,
    hasStudentPrefs,
    studentClass,
    studentBoard,
    studentSubjects,
  ]);
  const subjectTabs = useMemo(() => {
    const counts = {};
    matchedBatches.forEach((batch) => {
      const sub = String(
        batch?.subjectName ?? batch?.courseName ?? batch?.subject ?? "General"
        ).trim();
      counts[sub] = (counts[sub] || 0) + 1;
    });
      const sortedSubjects = Object.keys(counts).sort((a, b) =>
      a.localeCompare(b)
    );
  return [
    { key: "All", label: "All Subjects", count: matchedBatches.length },
    ...sortedSubjects.map((sub) => ({
      key: sub,
      label: sub,
      count: counts[sub],
    })),
  ];
}, [matchedBatches]);

  const allTab = subjectTabs[0];
  const visibleTabs = subjectTabs.slice(1, 3);
  const overflowTabs = subjectTabs.slice(3);
  const activeOverflowTab = overflowTabs.find(
    (tab) => tab.key === selectedSubject
  );

  const filteredBatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
  
    return matchedBatches.filter((batch) => {
      const title = String(batch?.name || batch?.batchName || "").toLowerCase();
      const subject = String(
        batch?.subjectName ?? batch?.courseName ?? batch?.subject ?? "General"
      ).trim();
      const instructor = String(
        batch?.instructorName || batch?.teacherName || batch?.instructor || ""
      ).toLowerCase();
  
      const matchesSearch =
        !q ||
        title.includes(q) ||
        subject.toLowerCase().includes(q) ||
        instructor.includes(q);
        const matchesSubject =
        selectedSubject === "All" ||
        subject.toLowerCase() === selectedSubject.toLowerCase();
  
      return matchesSearch && matchesSubject;
    });
  }, [matchedBatches, searchTerm, selectedSubject]);

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-slate-50 font-montserrat text-gray-800">
      <Sidebar pageId="BrowseCourses" tabs={studentTabs} />

      <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-7xl">
          {/* Header Section */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Explore Batches
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {onlyMatching && hasStudentPrefs
                  ? "Showing batches matched to your class, board, and subject preferences."
                  : "Browse all available batches and start learning."}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {hasStudentPrefs && (
                <button
                  type="button"
                  onClick={() => {
                    setOnlyMatching((prev) => !prev);
                    setSelectedSubject("All");
                  }}
                  className={`inline-flex hover:cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    onlyMatching
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-gray-50"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {onlyMatching ? "Matched to You" : "Show All"}
                </button>
              )}

              <button
                type="button"
                onClick={() => fetchData()}
                disabled={loading}
                className="inline-flex hover:cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Controls: Search & Subject Pills */}
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full min-w-0 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search batches, subjects, or instructors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-xs transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex flex-wrap gap-2">
           
              {/* "All Subjects" + First 2 Subjects */}
              {[allTab, ...visibleTabs].filter(Boolean).map((tab) => {
                const isActive = selectedSubject === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setSelectedSubject(tab.key);
                        setShowMoreSubjects(false);
                      }}
                      className={`inline-flex hover:cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold shadow-xs transition-all sm:text-sm ${
                        isActive
                          ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-blue-200"
                          : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-600"
                      }`}
                    >
                    <span>{tab.label}</span>
                    <span
                      className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}

              {/* "+N More" Dropdown for Remaining Subjects */}
              {overflowTabs.length > 0 && (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setShowMoreSubjects((prev) => !prev)}
                    className={`inline-flex hover:cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold shadow-xs transition-all sm:text-sm ${
                      activeOverflowTab
                    ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-blue-200"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-600"
                    }`}
                  >
                    <span>+{overflowTabs.length} More</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        showMoreSubjects ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {showMoreSubjects && (
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-gray-100 bg-white p-1.5 shadow-lg">
                      {overflowTabs.map((tab) => {
                        const isActive = selectedSubject === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => {
                              setSelectedSubject(tab.key);
                              setShowMoreSubjects(false);
                              }}
                              className={`flex w-full hover:cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                                isActive
                              ? "bg-blue-50 text-blue-700"
                              : "text-gray-700 hover:bg-gray-50"
                              }`}
                            >
                              <span className="truncate">{tab.label}</span>
                                <div className="flex items-center gap-2">
                                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-600">
                                    {tab.count}
                                  </span>
                                  {isActive && <Check className="h-3.5 w-3.5 text-blue-600" />}
                               </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-xl bg-blue-50" />
                    <div className="h-6 w-20 rounded-full bg-gray-100" />
                  </div>
                  <div className="mt-5 h-5 w-3/4 rounded bg-gray-200" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
                  <div className="mt-6 space-y-2">
                    <div className="h-3 w-full rounded bg-gray-100" />
                    <div className="h-3 w-2/3 rounded bg-gray-100" />
                  </div>
                  <div className="mt-6 h-10 w-full rounded-xl bg-blue-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm font-medium text-red-600">
              {error}
            </div>
          ) : filteredBatches.length > 0 ? (
            /* Responsive Batches Grid */
            <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-6">
              {filteredBatches.map((batch) => {
                const title =
                  batch?.name || batch?.batchName || "Untitled Batch";
                const subjectName =
                  batch?.subjectName ||
                  batch?.courseName ||
                  batch?.subject ||
                  "General";
                const instructor =
                  batch?.instructorName ||
                  batch?.teacherName ||
                  batch?.instructor ||
                  "Faculty TBA";
                const classLabel =
                  batch?.classLevel || batch?.className || batch?.grade;
                const timingText =
                  batch?.startTime && batch?.endTime
                    ? `${formatTo12Hour(batch.startTime)} – ${formatTo12Hour(
                        batch.endTime
                      )}`
                    : batch?.timings || "Schedule TBA";
                const daysText = Array.isArray(batch?.daysOfWeek)
                  ? batch.daysOfWeek.join(", ")
                  : batch?.daysOfWeek || "Days TBA";

                return (
                  <div
                    key={batch.id}
                    className="group flex min-w-0 w-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                  >
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2 p-6 pb-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-transform duration-300 group-hover:scale-105">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <span className="shrink-0 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {subjectName}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between p-6">
                      <div className="mb-4 min-w-0">
                        <h3 className="line-clamp-1 text-lg font-bold text-gray-900 transition-colors group-hover:text-blue-600">
                          {title}
                        </h3>
                        <div className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-500">
                          <User className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                          <span className="truncate">{instructor}</span>
                        </div>
                      </div>

                      {/* Badges: Class & Board */}
                      <div className="mb-4 flex flex-wrap gap-1.5">
                        {classLabel && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            Class {classLabel}
                          </span>
                        )}
                        {batch?.board && (
                          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                            {batch.board}
                          </span>
                        )}
                      </div>

                      {/* Schedule Info */}
                      <div className="mb-5 space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-600">
                        <div className="flex min-w-0 items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                          <span className="truncate">{timingText}</span>
                        </div>
                        <div className="flex min-w-0 items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                          <span className="truncate">{daysText}</span>
                        </div>
                      </div>

                      {/* Action Button */}
                      <button
                        type="button"
                        onClick={() => setSelectedBatchId(batch.id)}
                        className="mt-auto w-full hover:cursor-pointer rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-100 transition-all hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99]"
                      >
                        View Batch
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty State */
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-20 text-center">
              <span className="text-5xl">🔍</span>
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No matching batches found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your search criteria or switch to show all batches.
              </p>
              {onlyMatching && hasStudentPrefs && (
                <button
                  type="button"
                  onClick={() => setOnlyMatching(false)}
                  className="mt-4 hover:cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Show All Batches
                </button>
              )}
            </div>
          )}
        </div>
      </main>
      <BatchDetailsModal
        isOpen={Boolean(selectedBatchId)}
        batchId={selectedBatchId}
        onClose={() => setSelectedBatchId(null)}
        // onEnrolled={() => {
        //   // Optionally refresh batches list after enrollment
        //   fetchData();
        // }}
      />
    </div>
  );
}