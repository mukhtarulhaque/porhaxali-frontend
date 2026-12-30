import React, { useState, useEffect, useMemo } from "react";
import DynamicModal from "../commom/Modals/DynamicModal";
import Axios from "../../../api/Axios";
import { GET_STUDENTS } from "../../../api/Urls";
import { adminTabs } from "../commom/CommonArrays";
import Sidebar from "../student/Sidebar";
import UseAuth from "../../Hooks/UseAuth";
import {
  Search,
  Mail,
  Phone,
  GraduationCap,
  Users,
  Eye,
  LayoutGrid,
  List,
  RefreshCw,
} from "lucide-react";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "ST";

const AllStudents = () => {
  const { auth } = UseAuth();
  const [getStudentsDetails, setGetStudentsDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const [activeStudent, setActiveStudent] = useState(null);

  const getStudent = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await Axios.get(GET_STUDENTS, {
        headers: {
          Authorization: `Bearer ${auth.jwtToken}`,
          Accept: "application/json",
        },
      });
      //console.log(response.data.data);
      const data = response.data?.data ?? response.data;
      console.log(data);
      setGetStudentsDetails(Array.isArray(data) ? data : []);
      //console.log(getStudentsDetails);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to load student details."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (auth?.jwtToken) {
      getStudent();
    }
  }, [auth?.jwtToken]);

  const classOptions = useMemo(() => {
    const set = new Set();
    getStudentsDetails.forEach((s) => {
      const cls = s?.className || s?.classLevel || s?.grade;
      if (cls) set.add(String(cls));
    });
    return ["All", ...Array.from(set).sort()];
  }, [getStudentsDetails]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return getStudentsDetails.filter((s) => {
      const name = String(s?.userName || s?.fullName || "").toLowerCase();
      const email = String(s?.email || "").toLowerCase();
      const phone = String(s?.phone || s?.mobile || "").toLowerCase();
      const cls = String(s?.className || s?.classLevel || s?.grade || "");

      const matchesClass = selectedClass === "All" || cls === selectedClass;
      const matchesSearch =
        !q || name.includes(q) || email.includes(q) || phone.includes(q);

      return matchesClass && matchesSearch;
    });
  }, [getStudentsDetails, searchQuery, selectedClass]);

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-gray-50 font-montserrat text-gray-800">
      <Sidebar pageId="allStudents" tabs={adminTabs} />

      <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-7xl">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                All Students
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {filteredStudents.length}
                </span>{" "}
                of {getStudentsDetails.length} students
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-lg p-2 hover:cursor-pointer transition ${
                    viewMode === "grid"
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  aria-label="Card view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-2 hover:cursor-pointer transition ${
                    viewMode === "list"
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={getStudent}
                disabled={isLoading}
                className="inline-flex hover:cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Search & Class Filter */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full min-w-0 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {classOptions.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setSelectedClass(cls)}
                  className={`rounded-full hover:cursor-pointer px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedClass === cls
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  {cls === "All" ? "All Classes" : `Class ${cls}`}
                </button>
              ))}
            </div>
          </div>

          {/* Loading Skeleton */}
          {isLoading ? (
            <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 rounded-full bg-slate-200" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-slate-200" />
                      <div className="h-3 w-1/2 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="mt-5 space-y-2">
                    <div className="h-3 w-full rounded bg-slate-100" />
                    <div className="h-3 w-2/3 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center text-sm font-medium text-rose-600">
              {error}
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
              <Users className="mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm font-medium text-slate-700">
                No students found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your search or class filter.
              </p>
            </div>
          ) : viewMode === "grid" ? (
            /* ================= CARD GRID VIEW ================= */
            <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-5">
              {filteredStudents.map((student) => {
                const name =
                  student?.userName || student?.fullName || "Unnamed Student";
                const studentClass =
                  student?.className || student?.classLevel || student?.grade;
                const isActive = student?.status
                  ? student.status.toLowerCase() === "active"
                  : true;

                return (
                  <div
                    key={student.id}
                    className="flex min-w-0 w-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="min-w-0">
                      {/* Avatar + Name + Status */}
                      <div className="flex min-w-0 items-start justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          {student?.avatar || student?.photoUrl ? (
                            <img
                              src={student.avatar || student.photoUrl}
                              alt={name}
                              className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-indigo-50"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600 ring-2 ring-indigo-100">
                              {getInitials(name)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-base font-bold text-slate-900">
                              {name}
                            </h3>
                            <p className="truncate text-xs font-medium text-slate-500">
                              ID: #{student.id}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {student?.status || "Active"}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      {student?.learningPreferences?.learningGoal && (
                          <div className="flex min-w-0 items-center gap-2">
                            Learning Goal:
                            <span className="min-w-0 flex-1 truncate">
                              {student.learningPreferences.learningGoal}
                            </span>
                          </div>
                        )}
                        {student?.learningPreferences?.preferredSubjects && (
                          <div className="flex min-w-0 items-center gap-2">
                            Preferred Subjects:
                            <span className="min-w-0 flex-1 truncate">
                              {student.learningPreferences.preferredSubjects}
                            </span>
                          </div>
                        )}
                        {student?.medium && (
                          <div className="flex min-w-0 items-center gap-2">
                            Medium:
                            <span className="min-w-0 flex-1 truncate">
                              {student.medium}
                            </span>
                          </div>
                        )}
                        {student?.board && (
                          <div className="flex min-w-0 items-center gap-2">
                            Board:
                            <span className="min-w-0 flex-1 truncate">
                              {student.board}
                            </span>
                          </div>
                        )}
                        {studentClass && (
                          <div className="flex min-w-0 items-center gap-2">
                            <GraduationCap className="h-4 w-4 shrink-0 text-indigo-500" />
                            <span className="truncate font-medium text-slate-800">
                              Class {studentClass}
                            </span>
                          </div>
                        )}
                        {student?.email && (
                          <div className="flex min-w-0 items-center gap-2">
                            <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                            <span className="min-w-0 flex-1 truncate">
                              {student.email}
                            </span>
                          </div>
                        )}
                        {(student?.phone || student?.mobile) && (
                          <div className="flex min-w-0 items-center gap-2">
                            <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                            <span className="truncate">
                              {student.phone || student.mobile}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Footer */}
                    <button
                      type="button"
                      onClick={() => setActiveStudent(student)}
                      className="mt-5 hover:cursor-pointer inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" />
                      View Details
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ================= COMPACT LIST VIEW ================= */
            <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="divide-y divide-slate-100">
                {filteredStudents.map((student) => {
                  const name =
                    student?.userName || student?.fullName || "Unnamed Student";
                  const studentClass =
                    student?.className || student?.classLevel || student?.grade;

                  return (
                    <div
                      key={student.id}
                      className="flex min-w-0 flex-col justify-between gap-3 px-4 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:px-5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">
                          {getInitials(name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {student?.email || "No email"} •{" "}
                            {studentClass ? `Class ${studentClass}` : "N/A"}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            Medium: {student?.medium || "N/A"} •{" "}
                            Learning Goal: {student?.learningPreferences?.learningGoal} •{" "}
                            Preferred Subjects: {student?.learningPreferences?.preferredSubjects} •{" "}
                            Board: {student?.board}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveStudent(student)}
                        className="inline-flex hover:cursor-pointer w-fit shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full Student Details Modal */}
          <DynamicModal
            isOpen={Boolean(activeStudent)}
            onClose={() => setActiveStudent(null)}
            title="Student Profile"
          >
            {activeStudent && (
              <div className="space-y-4">
                <div className="flex min-w-0 items-center gap-4 border-b border-slate-100 pb-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
                    {getInitials(
                      activeStudent?.userName || activeStudent?.fullName
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-lg font-bold text-slate-900">
                      {activeStudent?.userName || activeStudent?.fullName}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Student ID: #{activeStudent.id}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Email
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.email || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Phone
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.phone || activeStudent?.mobile || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Class
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.className ||
                        activeStudent?.classLevel ||
                        activeStudent?.grade ||
                        "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Status
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.status || "Active"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Board
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.board || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Medium
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.medium || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Learning Preferences
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.learningPreferences?.learningGoal || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Preferred Subjects
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.learningPreferences?.preferredSubjects || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Guardian Name
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.guardianInfo?.name || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Guardian Phone No.
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.guardianInfo?.phone || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Relationship
                    </p>
                    <p className="mt-0.5 truncate font-medium text-slate-800">
                      {activeStudent?.guardianInfo?.relation || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </DynamicModal>
        </div>
      </main>
    </div>
  );
};

export default AllStudents;

