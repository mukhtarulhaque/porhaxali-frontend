import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Axios from '../../../../api/Axios';
import {GET_BATCH_BY_ID} from '../../../../api/Urls';
import UseAuth from "../../../Hooks/UseAuth";
import {
  ArrowLeft,
  Users,
  BookOpen,
  FileText,
  Award,
  Clock,
  Calendar,
  GraduationCap,
  User,
  CheckCircle,
  XCircle,
  Loader
} from "lucide-react";
// import Sidebar from "../../student/Sidebar";
// import { facultyTabs } from "../../commom/CommonArrays";
import BatchStudentsTab from "./BatchStudentsTab";
import BatchAssignmentsTab from "./BatchAssignmentsTab";
import BatchNotesTab from "./BatchNotesTab";
import BatchExamsTab from "./BatchExamsTab";

const formatTo12Hour = (timeStr) => {
  if (!timeStr) return "";
  const [hourStr, minuteStr = "00"] = timeStr.split(":");
  let hours = parseInt(hourStr, 10);
  if (Number.isNaN(hours)) return timeStr;
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minuteStr} ${period}`;
};

// Fallback sample data when opening the route directly or before wiring APIs
const MOCK_STUDENTS = [
  {
    id: 101,
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    attendancePct: 92,
    todayStatus: "PRESENT",
    totalClasses: 24,
    attendedClasses: 22,
    assignmentsSubmitted: 4,
    totalAssignments: 5,
    avgScore: 86,
  },
  {
    id: 102,
    name: "Priya Kalita",
    email: "priya.kalita@example.com",
    attendancePct: 79,
    todayStatus: "ABSENT",
    totalClasses: 24,
    attendedClasses: 19,
    assignmentsSubmitted: 5,
    totalAssignments: 5,
    avgScore: 91,
  },
  {
    id: 103,
    name: "Rohan Das",
    email: "rohan.das@example.com",
    attendancePct: 88,
    todayStatus: "LATE",
    totalClasses: 24,
    attendedClasses: 21,
    assignmentsSubmitted: 3,
    totalAssignments: 5,
    avgScore: 74,
  },
  {
    id: 104,
    name: "Meera Begum",
    email: "meera.begum@example.com",
    attendancePct: 96,
    todayStatus: "PRESENT",
    totalClasses: 24,
    attendedClasses: 23,
    assignmentsSubmitted: 5,
    totalAssignments: 5,
    avgScore: 94,
  },
];

const MOCK_ASSIGNMENTS = [
  {
    id: 1,
    title: "Chapter 1: Fundamentals Worksheet",
    dueDate: "2026-12-26",
    totalMarks: 25,
    status: "ACTIVE",
    submissions: [
      { studentId: 101, studentName: "Aarav Sharma", submitted: true, score: 22, submittedAt: "2026-12-22 10:15 AM" },
      { studentId: 102, studentName: "Priya Kalita", submitted: true, score: 24, submittedAt: "2026-12-22 09:40 AM" },
      { studentId: 103, studentName: "Rohan Das", submitted: false, score: null, submittedAt: null },
      { studentId: 104, studentName: "Meera Begum", submitted: true, score: 25, submittedAt: "2026-12-21 08:20 PM" },
    ],
  },
  {
    id: 2,
    title: "Practice Problem Set 02",
    dueDate: "2026-12-18",
    totalMarks: 20,
    status: "GRADED",
    submissions: [
      { studentId: 101, studentName: "Aarav Sharma", submitted: true, score: 17, submittedAt: "2026-12-17 06:00 PM" },
      { studentId: 102, studentName: "Priya Kalita", submitted: true, score: 19, submittedAt: "2026-12-17 04:30 PM" },
      { studentId: 103, studentName: "Rohan Das", submitted: true, score: 14, submittedAt: "2026-12-18 11:00 AM" },
      { studentId: 104, studentName: "Meera Begum", submitted: true, score: 20, submittedAt: "2026-12-16 07:10 PM" },
    ],
  },
];

const MOCK_NOTES = [
  {
    id: 1,
    title: "Unit 1 – Complete Lecture Notes",
    topic: "Core Concepts",
    fileType: "PDF",
    size: "2.4 MB",
    uploadedAt: "2026-12-15",
    uploadedBy: "Instructor",
    summary: "Covers core definitions, solved board examples, and quick revision formulas.",
  },
  {
    id: 2,
    title: "Formula & Cheat Sheet",
    topic: "Revision",
    fileType: "PDF",
    size: "850 KB",
    uploadedAt: "2026-12-19",
    uploadedBy: "Instructor",
    summary: "One-page summary sheet for upcoming unit test preparation.",
  },
];

const MOCK_EXAMS = [
  {
    id: 1,
    title: "Unit Test 1",
    date: "2026-12-28",
    startTime: "17:00:00",
    endTime: "18:30:00",
    totalMarks: 50,
    status: "UPCOMING",
    syllabus: "Chapters 1 & 2",
  },
  {
    id: 2,
    title: "Diagnostic Quiz",
    date: "2026-12-10",
    startTime: "17:00:00",
    endTime: "17:45:00",
    totalMarks: 25,
    status: "COMPLETED",
    classAverage: 20.5,
    highestScore: 24,
    syllabus: "Introduction & Basics",
  },
];

const TABS = [
  { id: "students", label: "Students & Attendance", icon: Users },
  { id: "assignments", label: "Assignments", icon: FileText },
  { id: "notes", label: "Course Notes", icon: BookOpen },
  { id: "exams", label: "Exams & Results", icon: Award },
];

const BatchDetailsPage = () => {
  const { batchId } = useParams(); 
  //const location = useLocation();
  const navigate = useNavigate();

  const [batch, setBatch] = useState(null); console.log(batch);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { auth } = UseAuth();

  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState(MOCK_STUDENTS);
  const [notes, setNotes] = useState(MOCK_NOTES);

  useEffect(() => {
    if (!batchId) return;
  
    const controller = new AbortController();
  
    const fetchBatchById = async () => {
      setLoading(true);
      setError(null);
  
      try {
        const response = await Axios.get(`${GET_BATCH_BY_ID}/${batchId}`, {
          headers: {
            'Authorization': `Bearer ${auth.jwtToken}`,
            'Accept': 'application/json'
          },
          signal: controller.signal,
        });
  
        setBatch(response.data?.data || response.data);
      } catch (err) {
        if (
          err.name === "CanceledError" ||
          err.name === "AbortError" ||
          err.code === "ERR_CANCELED"
        ) {
          return; // Request was canceled, ignore
        }
        setError(err.response?.data?.message || "Failed to load batch details.");
      } finally {
        // Only turn off loading if the request wasn't aborted
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
  
    fetchBatchById();
  
    return () => controller.abort();
  }, [batchId]);
  
  if (error) return <p className="text-red-500 p-4">{error}</p>;

  const daysList = Array.isArray(batch?.daysOfWeek)
    ? batch.daysOfWeek
    : typeof batch?.daysOfWeek === "string"
    ? batch.daysOfWeek.split(/[\s,]+/).filter(Boolean)
    : [];

  const timingText =
    batch?.startTime && batch?.endTime
      ? `${formatTo12Hour(batch.startTime)} – ${formatTo12Hour(batch.endTime)}`
      : batch?.timings || "N/A";

  const avgAttendance = students.length
    ? Math.round(
        students.reduce((sum, s) => sum + s.attendancePct, 0) / students.length
      )
    : 0;

  const status = (batch?.approvalStatus || "PENDING_APPROVAL").toUpperCase();

  const handleUpdateAttendance = (studentId, newStatus) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, todayStatus: newStatus } : s))
    );
  };

  const handleAddNote = (newNote) => {
    setNotes((prev) => [newNote, ...prev]);
  };

  return (<>
    {loading || !batch ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200/80 bg-white">
          <Loader className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      ) : (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50 font-montserrat text-slate-800">
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back button */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Batches
          </button>

          {/* Batch Overview Hero Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                    {batch.batchName || batch.name || `Batch #${batchId}`}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-700"
                        : status === "REJECTED"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {status === "APPROVED" ? (
                      <CheckCircle className="h-3.5 w-3.5" />
                    ) : status === "REJECTED" ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {status.replace("_", " ")}
                  </span>
                </div>

                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Instructor:</span>
                  <span className="font-semibold text-slate-800">
                    {batch.instructorName || "N/A"}
                  </span>
                </p>

                {batch.description && (
                  <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {batch.description}
                  </p>
                )}
              </div>

              {/* Meta Details Box */}
              <div className="flex flex-wrap gap-2 md:max-w-sm md:justify-end">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                  {batch.subjectName || "N/A"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                  {batch.classLevel || "N/A"} • {batch.boardName || batch.board || "N/A"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {timingText}
                </span>
              </div>
            </div>

            {/* Days Pills */}
            {daysList.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4">
                <Calendar className="mr-1 h-4 w-4 text-slate-400" />
                {daysList.map((day, idx) => (
                  <span
                    key={`${day}-${idx}`}
                    className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700"
                  >
                    {day}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* KPI Summary Cards */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Enrolled Students</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {batch.currentStrength}
                <span className="ml-1 text-xs font-medium text-slate-400">
                  / {batch.capacity ?? "—"}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Avg. Attendance</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {avgAttendance}%
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Assignments</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {MOCK_ASSIGNMENTS.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Upcoming Exams</p>
              <p className="mt-1 text-2xl font-bold text-indigo-600">
                {MOCK_EXAMS.filter((e) => e.status === "UPCOMING").length}
              </p>
            </div>
          </section>

          {/* Responsive Tab Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition hover:cursor-pointer sm:text-sm ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <section>
            {activeTab === "students" && (
              <BatchStudentsTab
                students={students}
                onUpdateAttendance={handleUpdateAttendance}
              />
            )}
            {activeTab === "assignments" && (
              <BatchAssignmentsTab assignments={MOCK_ASSIGNMENTS} />
            )}
            {activeTab === "notes" && (
              <BatchNotesTab notes={notes} onAddNote={handleAddNote} />
            )}
            {activeTab === "exams" && (
              <BatchExamsTab exams={MOCK_EXAMS} formatTo12Hour={formatTo12Hour} />
            )}
          </section>
        </div>
      </main>
    </div>
      )}</>
  );
};

export default BatchDetailsPage;