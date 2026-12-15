import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  Layers,
  Loader,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import Axios from "../../../api/Axios";
import DynamicModal from "../commom/Modals/DynamicModal";
import Sidebar from "../student/Sidebar";
import UseAuth from "../../Hooks/UseAuth";
// Swap these URLs and tab arrays with your exact exports from ../../../api/Urls & CommonArrays
import {
  GET_FACULTY_BATCHES,
  GET_LOGIN_INSTRUCTOR_SUBJECTS,
  POST_BATCH,
} from "../../../api/Urls";
import { facultyTabs } from "../commom/CommonArrays";

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MAP = {
    Mon: "MONDAY",
    Tue: "TUESDAY",
    Wed: "WEDNESDAY",
    Thu: "THURSDAY",
    Fri: "FRIDAY",
    Sat: "SATURDAY",
    Sun: "SUNDAY",
  };

const emptyForm = {
  classId: "",
  subjectId: "",
  batchName: "",
  description: "",
  daysOfWeek: [],
  startTime: "",
  endTime: "",
  capacity: "30",
//   mode: "Online",
//   status: "Active",
};

const errorText = (error, fallback) =>
  error?.response?.data?.message || fallback;

const FacultyBatches = () => {
  const [batches, setBatches] = useState([]);
  const [subjects, setSubjects] = useState([]); console.log(subjects);

  // Filtering & grouping controls
  const [selectedSubjectId, setSelectedSubjectId] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal & form state
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formError, setFormError] = useState("");

  // Network states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pageError, setPageError] = useState("");

  const {instructorId} = UseAuth();
  const { auth } = UseAuth();

  const loadBatches = async () => {
    const res = await Axios.get(GET_FACULTY_BATCHES.concat(instructorId));
    setBatches(res.data?.data || []); console.log(batches);
  };

  useEffect(() => {
    const initPage = async () => {
      try {
        const [batchRes, subjectRes] = await Promise.all([
          Axios.get(GET_FACULTY_BATCHES.concat(instructorId)),
          Axios.get(GET_LOGIN_INSTRUCTOR_SUBJECTS),
        ]);
        setBatches(batchRes.data?.data || []);
        setSubjects(subjectRes.data?.data || []); 
      } catch (err) {
        setPageError(errorText(err, "Unable to load your batches right now."));
      } finally {
        setIsLoading(false);
      }
    };
    initPage();
  }, []);

  // Filter batches by selected subject pill + search text
  const filteredBatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return batches.filter((b) => {
      const matchesSubject =
        selectedSubjectId === "ALL" ||
        String(b.subjectId) === String(selectedSubjectId);

      if (!matchesSubject) return false;
      if (!q) return true;

      const haystack = [
        b.batchName,
        b.subjectName,
        b.subjectCode,
        b.board,
        String(b.classLevel ?? ""),
        b.mode,
        ...(b.scheduleDays || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [batches, selectedSubjectId, searchQuery]);

  // Group filtered batches subject-wise
  const subjectGroups = useMemo(() => {
    const map = new Map();

    filteredBatches.forEach((batch) => {
      const key = String(batch.subjectId ?? batch.subjectName ?? "general");
      if (!map.has(key)) {
        map.set(key, {
          subjectId: batch.subjectId,
          subjectName: batch.subjectName || "General Subject",
          subjectCode: batch.subjectCode || "",
          board: batch.board || "",
          classLevel: batch.classLevel || "",
          items: [],
        });
      }
      map.get(key).items.push(batch);
    });

    return Array.from(map.values());
  }, [filteredBatches]);

  const totalStudents = useMemo(
    () =>
      batches.reduce((sum, b) => sum + Number(b.enrolledCount || 0), 0),
    [batches]
  );

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const toggleDay = (day) => {
    setForm((prev) => {
      const exists = prev.daysOfWeek.includes(day);
      return {
        ...prev,
        daysOfWeek: exists
          ? prev.daysOfWeek.filter((d) => d !== day)
          : [...prev.daysOfWeek, day],
      };
    });
  };

//   const openCreateModal = () => {
//     setForm({
//       ...emptyForm,
//       subjectId:
//         selectedSubjectId !== "ALL"
//           ? String(selectedSubjectId)
//           : subjects[0]?.subjectId
//           ? String(subjects[0].subjectId)
//           : "",
//     classId: 
//         selectedSubjectId !== "ALL"
//             ? String(selectedSubjectId)
//             : subjects[0]?.classId
//             ? String(subjects[0].classId)
//             :""
//     });
//     setFormError("");
//     setIsCreateOpen(true);
//   };

const handleSubjectChange = (e) => {
    const nextSubjectId = e.target.value;
    const matchedSubject = subjects.find(
      (s) => String(s.subjectId) === String(nextSubjectId)
    );
  
    setForm((prev) => ({
      ...prev,
      subjectId: nextSubjectId,
      classId: matchedSubject?.classId ? String(matchedSubject.classId) : "",
    }));
  };

const openCreateModal = () => {
    const initialSubject =
      selectedSubjectId !== "ALL"
        ? subjects.find((s) => String(s.subjectId) === String(selectedSubjectId))
        : subjects[0];
  
    setForm({
      ...emptyForm,
      subjectId: initialSubject?.subjectId ? String(initialSubject.subjectId) : "",
      classId: initialSubject?.classId ? String(initialSubject.classId) : "",
    });
    setFormError("");
    setIsCreateOpen(true);
  };

  const openEditModal = (batch) => {
    setEditingId(batch.id);
    setForm({
      subjectId: String(batch.subjectId || ""),
      batchName: batch.batchName || "",
      batchDescription: batch.batchDescription || "",
      scheduleDays: Array.isArray(batch.scheduleDays) ? batch.scheduleDays : [],
      startTime: batch.startTime || "",
      endTime: batch.endTime || "",
      maxStudents: String(batch.maxStudents ?? 30),
      mode: batch.mode || "Online",
      status: batch.status || "Active",
    });
    setFormError("");
    setIsEditOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (form.daysOfWeek.length === 0) {
      setFormError("Please select at least one class day.");
      return;
    }
    setIsSaving(true);
    setFormError("");
    try {
        const formatTimeWithSeconds = (time) =>
            time && time.length === 5 ? `${time}:00` : time;
        const formatDaysForSpring = (days = []) =>
            days.map((day) => DAY_MAP[day] || day.toUpperCase());

const payload = {
    classId: Number(form.classId),
    subjectId: Number(form.subjectId),
    instructorId: Number(instructorId),
    createdByUserId: Number(instructorId),
    batchName: form.batchName.trim(),
    description: form.description?.trim() || "",
    //daysOfWeek: form.daysOfWeek.join(","), // If backend expects a string, use: form.daysOfWeek.join(",")
    daysOfWeek: formatDaysForSpring(form.daysOfWeek),
    startTime: formatTimeWithSeconds(form.startTime),
    endTime: formatTimeWithSeconds(form.endTime),
    capacity: Number(form.capacity),
//   mode: form.mode,
//   status: form.status,
};
    //   const payload = {
    //     ...form,
    //     instructorId: instructorId,
    //     createdByUserId: instructorId,
    //     classId: Number(form.classId),
    //     subjectId: Number(form.subjectId),
    //     maxStudents: Number(form.capacity),
    //   };
      console.log(payload)
      const res = await Axios.post(POST_BATCH, payload,
        {
            headers: {
                'Authorization': `Bearer ${auth.jwtToken}`, // Ensure space after Bearer
                'Accept': 'application/json'
            }
        }
        ); console.log(res);
      if (res.data?.success !== false) {
        setIsCreateOpen(false);
        setForm(emptyForm);
        await loadBatches();
      }
    } catch (err) {
       setFormError(errorText(err, "Unable to create batch."));
       const serverData = err.response?.data;
       console.error("FULL 400 ERROR:", JSON.stringify(serverData, null, 2));
       //console.error("SENT PAYLOAD:", JSON.stringify(payload, null, 2));
     
       // Extract field-level Spring Boot validation messages if present
       const fieldErrors = serverData?.errors
         ? Object.entries(serverData.errors)
             .map(([field, msg]) => `${field}: ${msg}`)
             .join(", ")
         : "";
     
       setFormError(
         fieldErrors ||
           serverData?.message ||
           serverData?.error ||
           errorText(err, "Unable to create batch.")
       );
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (form.scheduleDays.length === 0) {
      setFormError("Please select at least one class day.");
      return;
    }
    setIsSaving(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        subjectId: Number(form.subjectId),
        maxStudents: Number(form.maxStudents),
      }; console.log(payload)
      const res = await Axios.put(`${POST_BATCH}${editingId}`, payload);
      if (res.data?.success !== false) {
        setIsEditOpen(false);
        setEditingId(null);
        await loadBatches();
      }
    } catch (err) {
      setFormError(errorText(err, "Unable to update batch."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (batch) => {
    if (
      !window.confirm(
        `Delete batch "${batch.batchName}"? Enrolled students will be unassigned.`
      )
    ) {
      return;
    }
    setDeletingId(batch.id);
    setPageError("");
    try {
      await Axios.delete(`${POST_FACULTY_BATCH}${batch.id}`);
      await loadBatches();
    } catch (err) {
      setPageError(errorText(err, "Unable to delete batch."));
    } finally {
      setDeletingId(null);
    }
  };

  const renderBatchForm = (onSubmit, submitLabel) => (
    <form onSubmit={onSubmit} className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
        >
          {formError}
        </div>
      )}

      {/* Subject Selection */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Subject *
        </label>
        {/* <select
          required
          value={form.subjectId}
          onChange={updateField("subjectId")}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">Select your assigned subject</option>
          {subjects.map((sub) => (
            <option key={sub.subjectId || sub.id} value={sub.subjectId || sub.id}>
              {sub.subjectName || sub.name}
              {sub.board ? ` (${sub.board} · Class ${sub.classLevel})` : ""}
            </option>
          ))}
        </select> */}
        <select
  required
  value={form.subjectId}
  onChange={handleSubjectChange}
  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
>
  <option value="" disabled>
    Select a subject
  </option>
  {subjects.map((sub) => (
    <option key={sub.subjectId} value={String(sub.subjectId)}>
      {sub.subjectName} {sub.classLevel ? `(Class ${sub.classLevel})` : ""}
    </option>
  ))}
</select>
      </div>

      {/* Batch Name */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Batch Name *
        </label>
        <input
          required
          maxLength={120}
          value={form.batchName}
          onChange={updateField("batchName")}
          placeholder="e.g., Morning CBSE Class X - Batch A"
          className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Batch Description*/}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Batch Description *
        </label>
        <textarea
            required
            maxLength={120}
            value={form.description}
            onChange={updateField("description")}
            placeholder="e.g., Covers full CBSE Class 10 syllabus with weekly mock tests, NCERT problem-solving, and live doubt-clearing sessions."
            className="mt-1.5 h-24 resize-none w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Days of Week Multi-select Pills */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Schedule Days *
        </label>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {DAYS_OF_WEEK.map((day) => {
            const active = form.daysOfWeek.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Start & End Time */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Start Time *
          </label>
          <input
            type="time"
            required
            value={form.startTime}
            onChange={updateField("startTime")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            End Time *
          </label>
          <input
            type="time"
            required
            value={form.endTime}
            onChange={updateField("endTime")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {/* Capacity, Mode, Status */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Max Seats
          </label>
          <input
            type="number"
            min={1}
            max={500}
            required
            value={form.capacity}
            onChange={updateField("capacity")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Mode
          </label>
          <select
            value={form.mode}
            onChange={updateField("mode")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Status
          </label>
          <select
            value={form.status}
            onChange={updateField("status")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="Active">Active</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 disabled:opacity-60"
      >
        {isSaving ? "Saving..." : submitLabel}
      </button>
    </form>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-montserrat">
      <Sidebar pageId="facultyBatches" tabs={facultyTabs} />

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Top Hero Header Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-pink-600 ring-1 ring-inset ring-indigo-100">
                  <Layers className="h-6 w-6" strokeWidth={2} />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                    My Teaching Batches
                  </h1>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                    Organize schedules, manage seat capacity, and track batches by subject.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center justify-center gap-1.5 self-start sm:self-auto rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-95"
              >
                <Plus className="h-4 w-4" strokeWidth={2.25} />
                Create Batch
              </button>
            </div>

            {/* Quick KPI Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50/80 px-3.5 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Total Batches
                </p>
                <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
                  {batches.length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50/80 px-3.5 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Active Subjects
                </p>
                <p className="mt-0.5 text-lg font-bold text-indigo-700 tabular-nums">
                  {subjects.length}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl bg-slate-50/80 px-3.5 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Enrolled Students
                </p>
                <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
                  {totalStudents}
                </p>
              </div>
            </div>
          </div>

          {/* Subject Filter Pills + Search Bar */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Horizontal scrollable subject tabs on mobile */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedSubjectId("ALL")}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  selectedSubjectId === "ALL"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                All Subjects ({batches.length})
              </button>

              {subjects.map((sub) => {
                const id = String(sub.subjectId || sub.id);
                const count = batches.filter(
                  (b) => String(b.subjectId) === id
                ).length;
                const active = selectedSubjectId === id;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedSubjectId(id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                      active
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{sub.subjectName || sub.name}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active
                          ? "bg-indigo-500 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search batch, day, board..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {pageError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              {pageError}
            </div>
          )}

          {/* Main Content: Loading / Empty / Subject-Wise Grouped Cards */}
          {isLoading ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200/80 bg-white">
              <Loader className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : subjectGroups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                No batches found
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs sm:text-sm text-slate-500">
                {searchQuery || selectedSubjectId !== "ALL"
                  ? "Try clearing your subject filter or search query."
                  : "Create your first subject batch to organize class timings and student enrollments."}
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Create Batch
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {subjectGroups.map((group) => (
                <section
                  key={group.subjectId || group.subjectName}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs"
                >
                  {/* Subject Group Header */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-slate-900">
                            {group.subjectName}
                          </h2>
                          {group.subjectCode && (
                            <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200/70">
                              {group.subjectCode}
                            </span>
                          )}
                        </div>
                        {(group.board || group.classLevel) && (
                          <p className="text-xs text-slate-500">
                            {[group.board, group.classLevel && `Class ${group.classLevel}`]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 tabular-nums">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "Batch" : "Batches"}
                    </span>
                  </div>

                  {/* Responsive Batch Cards Grid */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {group.items.map((batch) => {
                      const enrolled = Number(batch.enrolledCount || 0);
                      const max = Math.max(1, Number(batch.maxStudents || 30));
                      const fillPct = Math.min(100, Math.round((enrolled / max) * 100));

                      return (
                        <article
                          key={batch.id}
                          className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-sm"
                        >
                          <div>
                            {/* Batch Title + Status Badge */}
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-indigo-700">
                                {batch.batchName}
                              </h3>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  batch.status === "Active"
                                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70"
                                    : batch.status === "Upcoming"
                                    ? "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {batch.status || "Active"}
                              </span>
                            </div>

                            {/* Schedule Days & Time */}
                            <div className="mt-3 space-y-2 text-xs text-slate-600">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                                <div className="flex flex-wrap gap-1">
                                  {(batch.scheduleDays || []).map((day) => (
                                    <span
                                      key={day}
                                      className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200/80"
                                    >
                                      {day}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                                  <span className="tabular-nums">
                                    {batch.startTime} – {batch.endTime}
                                  </span>
                                </span>
                                <span className="rounded-md bg-indigo-50/80 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                                  {batch.mode || "Online"}
                                </span>
                              </div>
                            </div>

                            {/* Seat Capacity Progress Bar */}
                            <div className="mt-3.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                                  <Users className="h-3.5 w-3.5 text-slate-400" />
                                  Seats Filled
                                </span>
                                <span className="font-semibold text-slate-700 tabular-nums">
                                  {enrolled} / {max}
                                </span>
                              </div>
                              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                                <div
                                  style={{ width: `${fillPct}%` }}
                                  className={`h-full rounded-full transition-all ${
                                    fillPct >= 90 ? "bg-amber-500" : "bg-indigo-600"
                                  }`}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Card Footer: Edit & Delete Actions */}
                          <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-200/70 pt-3">
                            <button
                              type="button"
                              onClick={() => openEditModal(batch)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === batch.id}
                              onClick={() => handleDelete(batch)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {deletingId === batch.id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Create & Update Modals */}
          <DynamicModal
            isOpen={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            title="Create New Batch"
          >
            {renderBatchForm(handleCreate, "Create Batch")}
          </DynamicModal>

          <DynamicModal
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            title="Update Batch Details"
          >
            {renderBatchForm(handleUpdate, "Save Changes")}
          </DynamicModal>
        </div>
      </main>
    </div>
  );
};

export default FacultyBatches;

// import React from "react";
// import UseAuth from "../../Hooks/UseAuth";

// const FacultyBatches = () => {
//     const authContext = UseAuth();
// console.log("Full useAuth object:", authContext);
//     const {instructorId} = UseAuth();
//     console.log("From Batch "+instructorId);
//     return(
//         <>hi</>
//     );
// }
// export default FacultyBatches;