import { useEffect, useState } from "react";
import { Loader, Pencil, Trash2 } from "lucide-react";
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
      const response = await Axios.post(POST_SUBJECTS, { ...form, classId: Number(form.classId) });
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
    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await Axios.get(`${GET_SUBJECTS}${id}`);
      const course = response.data.data;
      setEditingId(course.id);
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
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await Axios.put(`${POST_SUBJECTS}${editingId}`, { ...form, classId: Number(form.classId) });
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
    if (!window.confirm(`Delete ${course.name}? This action cannot be undone.`)) return;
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

  const renderForm = (onSubmit, buttonLabel) => (
    <form onSubmit={onSubmit} className="space-y-4">
      {errorMessage && <div role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMessage}</div>}
      <div>
        <label className="block text-sm font-medium text-gray-700">Class and board:</label>
        <select required value={form.classId} onChange={updateForm("classId")} className="mt-1 w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none">
          <option value="">Select a class</option>
          {classes.map((item) => <option key={item.id} value={item.id}>Class {item.classLevel} - {item.board}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Course name:</label>
        <input required maxLength={150} value={form.name} onChange={updateForm("name")} className="mt-1 w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none" placeholder="Enter course name" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Course code:</label>
        <input maxLength={50} value={form.code} onChange={updateForm("code")} className="mt-1 w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none" placeholder="Enter course code" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Course description:</label>
        <textarea value={form.description} onChange={updateForm("description")} className="mt-1 w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none" placeholder="Enter course description" />
      </div>
      <button disabled={isSaving} type="submit" className="w-full rounded bg-blue-600 py-2 text-white hover:bg-blue-700 disabled:opacity-60">{isSaving ? "Saving..." : buttonLabel}</button>
    </form>
  );

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800 font-montserrat">
      <Sidebar pageId="allCourses" tabs={adminTabs} />
      <main className="flex-1">
        <div className="p-8">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Course Directories</h2>
                <p className="text-sm text-gray-400">Add, edit details, or drop program blueprints instantly.</p>
              </div>
              <button onClick={openCreate} className="rounded-xl hover:cursor-pointer hover:bg-gray-950 bg-gray-700 px-4 py-2 text-xs font-bold text-white transition-all active:scale-95 shadow-sm">+ Create Course</button>
            </div>
            {errorMessage && <div role="alert" className="m-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMessage}</div>}

            <DynamicModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Enter course details">{renderForm(handleSubmit, "Create")}</DynamicModal>

            {isLoading ? (
              <div className="p-6 flex items-center justify-center"><Loader className="animate-spin h-8 w-8 text-[rgba(244,87,128)]" /></div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 pl-6">ID</th><th className="p-4">Title</th><th className="p-4">Class</th><th className="p-4">Board</th><th className="p-4">Code</th><th className="p-4">Status</th><th className="p-4 pr-6 text-right">Actions</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-100 text-sm font-medium">
                  {courses.map((course) => <tr key={course.id} className="hover:bg-gray-50/70">
                    <td className="p-4 pl-6 font-mono text-xs text-gray-400">{course.id}</td>
                    <td className="p-4 font-bold text-gray-900">{course.name}</td>
                    <td className="p-4 text-gray-500">{course.classLevel}</td>
                    <td className="p-4 text-gray-500">{course.board}</td>
                    <td className="p-4 text-gray-500">{course.code || "-"}</td>
                    <td className="p-4 text-green-500 font-semibold">{course.status}</td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <button aria-label={`Edit ${course.name}`} onClick={() => handleEdit(course.id)} className="text-xs font-semibold bg-pink-300 p-2 rounded-full text-stone-600 hover:cursor-pointer hover:bg-pink-500 hover:text-white"><Pencil className="h-5 w-5" /></button>
                      <button aria-label={`Delete ${course.name}`} disabled={deletingId === course.id} onClick={() => handleDelete(course)} className="text-xs font-semibold bg-gray-200 p-2 rounded-full text-red-500 hover:cursor-pointer hover:bg-gray-300 disabled:opacity-50"><Trash2 className="h-5 w-5" /></button>
                    </td>
                  </tr>)}
                </tbody>
              </table>
            )}

            <DynamicModal isOpen={isUpdateOpen} onClose={() => setIsUpdateOpen(false)} title="Edit course details">{renderForm(handleUpdate, "Update")}</DynamicModal>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AllCourses;
