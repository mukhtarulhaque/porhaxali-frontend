import { useEffect, useState } from "react";
import { BookOpen, ChevronLeft, ChevronDown, ChevronRight, Loader, Pencil,Plus, Trash2 } from "lucide-react";
import Axios from "../../../api/Axios";
import { GET_CLASS_MASTERS, GET_SUBJECTS, POST_SUBJECTS } from "../../../api/Urls";
import DynamicModal from "../commom/Modals/DynamicModal";
import { adminTabs } from "../commom/CommonArrays";
import Sidebar from "../student/Sidebar";

const emptyForm = { classId: "", name: "", code: "", description: "" };
const errorText = (error, fallback) => error.response?.data?.message || fallback;

const AllCourses = () => {
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalLoading, setIsModalLoading] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  const loadCourses = async () => {
    const response = await Axios.get(GET_SUBJECTS);
    setCourses(response.data.data || []);
  };

  useEffect(() => {
    const loadPage = async () => {
      try {
        const [courseResponse, classResponse] = await Promise.all([
          Axios.get(GET_SUBJECTS),
          Axios.get(GET_CLASS_MASTERS),
        ]);
        setCourses(courseResponse.data.data || []);
        setClasses(classResponse.data.data || []);
      } catch (error) {
        setErrorMessage(errorText(error, "Unable to load courses and classes"));
      } finally {
        setIsLoading(false);
      }
    };
    loadPage();
  }, []);

  // Pagination calculations (automatically clamps if last item on a page is deleted)
  const totalItems = courses.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedCourses = courses.slice(startIndex, endIndex);

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const openCreate = () => {
    setForm(emptyForm);
    setErrorMessage("");
    setIsAddOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await Axios.post(POST_SUBJECTS, {
        ...form,
        classId: Number(form.classId),
      });
      if (response.data.success) {
        setIsAddOpen(false);
        setForm(emptyForm);
        await loadCourses();
      }
    } catch (error) {
      setErrorMessage(errorText(error, "Unable to create course"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = async (id) => {
    setEditingId(id);
    setIsSaving(true);
    setIsUpdateOpen(true);
    setIsModalLoading(true);
    setErrorMessage("");
    try {
      const response = await Axios.get(`${GET_SUBJECTS}${id}`);
      const course = response.data.data;
      setForm({
        classId: String(course.classId),
        name: course.name || "",
        code: course.code || "",
        description: course.description || "",
      });
      setIsUpdateOpen(true);
    } catch (error) {
      setErrorMessage(errorText(error, "Unable to load course details"));
    } finally {
      setIsSaving(false);
      setIsModalLoading(false);
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await Axios.put(`${POST_SUBJECTS}${editingId}`, {
        ...form,
        classId: Number(form.classId),
      });
      if (response.data.success) {
        setIsUpdateOpen(false);
        await loadCourses();
      }
    } catch (error) {
      setErrorMessage(errorText(error, "Unable to update course"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete ${course.name}? This action cannot be undone.`))
      return;
    setDeletingId(course.id);
    setErrorMessage("");
    try {
      await Axios.delete(`${POST_SUBJECTS}${course.id}`);
      await loadCourses();
    } catch (error) {
      setErrorMessage(errorText(error, "Unable to delete course"));
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddClose = () => setIsAddOpen(false);
  const handleUpdateClose = () => setIsUpdateOpen(false);

  const renderForm = (onSubmit, buttonLabel, onClose) => (
    <form onSubmit={onSubmit} className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}
      <div className="relative">
        <label className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Class and board: <span className="text-rose-500">*</span>
        </label>
        <select
          required
          value={form.classId}
          onChange={updateForm("classId")}
          className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 pr-10 text-sm text-slate-900 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:bg-white focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        >
          <option value="">Select a class</option>
          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              Class {item.classLevel} - {item.board}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-2/3 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
      <div>
        <label className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Course name: <span className="text-rose-500">*</span>
        </label>
        <input
          required
          maxLength={150}
          value={form.name}
          onChange={updateForm("name")}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 shadow-2xs transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          placeholder="Enter course name"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Course code: <span className="text-rose-500">*</span>
        </label>
        <input
          maxLength={50}
          value={form.code}
          onChange={updateForm("code")}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 shadow-2xs transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          placeholder="Enter course code"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Course description: <span className="text-rose-500">*</span>
        </label>
        <textarea
          value={form.description}
          onChange={updateForm("description")}
          className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm leading-relaxed text-slate-900 shadow-2xs transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          placeholder="Enter course description"
        />
      </div>
      {/* <button
        disabled={isSaving}
        type="submit"
        className="w-full rounded bg-blue-600 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {isSaving ? "Saving..." : buttonLabel}
      </button> */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98]"
        >
          Cancel
        </button>
        <button
          disabled={isSaving}
          type="submit"
          className="rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-violet-700 hover:shadow-md hover:shadow-indigo-500/30 active:scale-[0.98]"
        >
          {isSaving ? "Saving..." : buttonLabel}
        </button>
      </div>
    </form>
  );

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800 font-montserrat">
      <Sidebar pageId="allCourses" tabs={adminTabs} />
      <main className="flex-1 min-w-0">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-100 bg-linear-to-r from-white via-white to-indigo-50/40 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-pink-600 ring-1 ring-inset ring-indigo-100 shadow-xs">
                    <BookOpen className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold tracking-tight text-slate-900">
                        Course Directories
                      </h2>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/70 tabular-nums">
                        {courses.length} {courses.length === 1 ? "Course" : "Courses"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                      Add, edit details, or drop program blueprints instantly.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center justify-center gap-1.5 self-start sm:self-auto rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:cursor-pointer active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                      Create Course
                </button>
              </div>
            {errorMessage && (
              <div
                role="alert"
                className="m-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <DynamicModal
              isOpen={isAddOpen}
              //onClose={() => setIsAddOpen(false)}
              onClose={handleAddClose}
              title="Enter course details"
            >
              {renderForm(handleSubmit, "Create", handleAddClose)}
            </DynamicModal>

            {isLoading ? (
              <div className="p-10 flex items-center justify-center">
                <Loader className="animate-spin h-8 w-8 text-[rgba(244,87,128)]" />
              </div>
            ) : courses.length === 0 ? (
              <div className="p-10 text-center text-sm text-gray-400">
                No courses found. Click &ldquo;+ Create Course&rdquo; to add one.
              </div>
            ) : (
              <>
                {/* Mobile Card View (screens smaller than md) */}
                <div className="divide-y divide-gray-100 md:hidden">
                  {paginatedCourses.map((course) => (
                    <div
                      key={course.id}
                      className="p-4 flex items-start justify-between gap-3 hover:bg-gray-50/70"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-gray-400">
                            #{course.id}
                          </span>
                          <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                            {course.status}
                          </span>
                        </div>
                        <p className="font-bold text-gray-900 text-sm truncate">
                          {course.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                          <span>Class: {course.classLevel}</span>
                          <span>Board: {course.board}</span>
                          <span>Code: {course.code || "-"}</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          aria-label={`Edit ${course.name}`}
                          onClick={() => handleEdit(course.id)}
                          className="bg-pink-300 p-2 rounded-full text-stone-600 hover:bg-pink-500 hover:text-white"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          aria-label={`Delete ${course.name}`}
                          disabled={deletingId === course.id}
                          onClick={() => handleDelete(course)}
                          className="bg-gray-200 p-2 rounded-full text-red-500 hover:bg-gray-300 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop & Tablet Table View (md and up) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                        <th className="p-4 pl-6">ID</th>
                        <th className="p-4">Title</th>
                        <th className="p-4">Class</th>
                        <th className="p-4">Board</th>
                        <th className="p-4">Code</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 pr-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm font-medium">
                      {paginatedCourses.map((course) => (
                        <tr key={course.id} className="hover:bg-gray-50/70">
                          <td className="p-4 pl-6 font-mono text-xs text-gray-400">
                            {course.id}
                          </td>
                          <td className="p-4 font-bold text-gray-900">
                            {course.name}
                          </td>
                          <td className="p-4 text-gray-500">
                            {course.classLevel}
                          </td>
                          <td className="p-4 text-gray-500">{course.board}</td>
                          <td className="p-4 text-gray-500">
                            {course.code || "-"}
                          </td>
                          <td className="p-4 text-green-500 font-semibold">
                            {course.status}
                          </td>
                          <td className="p-4 pr-6 text-right space-x-2 whitespace-nowrap">
                            <button
                              aria-label={`Edit ${course.name}`}
                              onClick={() => handleEdit(course.id)}
                              className="text-xs font-semibold bg-pink-300 p-2 rounded-full text-stone-600 hover:cursor-pointer hover:bg-pink-500 hover:text-white"
                            >
                              <Pencil className="h-5 w-5" />
                            </button>
                            <button
                              aria-label={`Delete ${course.name}`}
                              disabled={deletingId === course.id}
                              onClick={() => handleDelete(course)}
                              className="text-xs font-semibold bg-gray-200 p-2 rounded-full text-red-500 hover:cursor-pointer hover:bg-gray-300 disabled:opacity-50"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Responsive Pagination Footer */}
                <div className="px-4 py-3.5 sm:px-6 border-t border-gray-100 bg-gray-50/60 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500">
                  <div className="flex items-center justify-between sm:justify-start gap-3">
                    <span className="tabular-nums">
                      Showing{" "}
                      <strong className="font-semibold text-gray-700">
                        {startIndex + 1}
                      </strong>
                      –
                      <strong className="font-semibold text-gray-700">
                        {endIndex}
                      </strong>{" "}
                      of{" "}
                      <strong className="font-semibold text-gray-700">
                        {totalItems}
                      </strong>
                    </span>

                    <select
                      aria-label="Rows per page"
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 focus:border-gray-400 focus:outline-none"
                    >
                      {[5, 8, 12, 20].map((size) => (
                        <option key={size} value={size}>
                          {size} / page
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-1.5">
                    <button
                      type="button"
                      disabled={safePage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>

                    {/* Numbered page pills (hidden on very narrow phones, shown on sm+) */}
                    <div className="hidden sm:flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setCurrentPage(pageNum)}
                            className={`h-7 min-w-7 rounded-lg px-2 font-semibold tabular-nums transition-colors ${
                              safePage === pageNum
                                ? "bg-gray-800 text-white"
                                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                            }`}
                          >
                            {pageNum}
                          </button>
                        )
                      )}
                    </div>

                    <span className="sm:hidden font-semibold text-gray-700 tabular-nums">
                      Page {safePage} of {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={safePage === totalPages}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            )}

            <DynamicModal
              isOpen={isUpdateOpen}
              //onClose={() => setIsUpdateOpen(false)}
              onClose={handleUpdateClose}
              title="Edit course details"
            >
              {isModalLoading ? (
                <div className="space-y-4 py-2 animate-pulse">
                    <div className="space-y-2">
                      <div className="h-3 w-24 rounded bg-slate-200" />
                      <div className="h-11 w-full rounded-xl bg-slate-100" />
                    </div>
                  <div className="space-y-2">
                    <div className="h-3 w-28 rounded bg-slate-200" />
                    <div className="h-24 w-full rounded-xl bg-slate-100" />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <div className="h-10 w-20 rounded-xl bg-slate-100" />
                    <div className="h-10 w-24 rounded-xl bg-slate-200" />
                  </div>
                </div>
              ) : (
              renderForm(handleUpdate, "Update", handleUpdateClose)
              )}
            </DynamicModal>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AllCourses;
