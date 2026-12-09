import React, {useState, useEffect, useMemo, useRef} from "react";
import { GET_ALL_INSTRUCTORS_PUBLIC } from "../../../api/Urls";
import UseAuth from "../../Hooks/UseAuth";
import Axios from '../../../api/Axios';
import { adminTabs } from "../commom/CommonArrays";
import Sidebar from "../student/Sidebar";
//import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, User, X, ClipboardCheck, Loader } from "lucide-react";
const AllTeachers = () => {
    //const {auth} = UseAuth(); 
    const [teachers, setTeachers] = useState([]);
    const [query, setQuery] = useState("");
    const [boardFilter, setBoardFilter] = useState("ALL");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [openTeacherId, setOpenTeacherId] = useState(null);
    const containerRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(()=>{
        const getAllInstructors = async() => {
            try{
                await Axios.get(GET_ALL_INSTRUCTORS_PUBLIC,
                // {
                //     headers: {
                //         'Authorization': `Bearer ${auth.jwtToken}`, // Ensure space after Bearer
                //         'Accept': 'application/json'
                //     }
                // }
                )
                .then(function (response) {
                   console.log(response.data.data.content);
                   setTeachers(response.data.data.content);
                   setIsLoading(false);
                   //setInstructorSubjects(response.data.data);
                   
                })
            } catch (error){
                console.log(error);
                
            }
        };
        getAllInstructors();
    },[]);
    function TeacherAvatar({ teacher }) {
        const [imgFailed, setImgFailed] = useState(false);
      
        useEffect(() => {
          setImgFailed(false);
        }, [teacher]);
      
        const showPhoto = Boolean(
          teacher && !imgFailed
        );
      
        if (!showPhoto) {
          return (
            <div
              role="img"
            //   aria-label={teacher.displayName || "Teacher profile"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
          );
        }
      
        return (
          <img
            src={teacher}
            alt={teacher|| "Teacher profile"}
            onError={() => setImgFailed(true)}
            className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
          />
        );
      };
    

//   const boards = useMemo(() => {
//     const set = new Set();
//     teachers.forEach((t) =>
//       (t.interests || []).forEach((s) => s.board && set.add(s.board))
//     );
//     return ["ALL", ...Array.from(set)];
//   }, [teachers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return teachers.filter((t) => {
      const subjects = t.interests || [];
      const matchesBoard =
        boardFilter === "ALL" || subjects.some((s) => s.board === boardFilter);

      if (!matchesBoard) return false;
      if (!q) return true;

      const haystack = [
        t.displayName,
        t.email,
        t.status,
        ...subjects.flatMap((s) => [
          s.subjectName,
          s.subjectCode,
          s.board,
          String(s.classLevel ?? ""),
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [teachers, query, boardFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [query, boardFilter, pageSize]);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const startItem = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filtered.length);
  useEffect(() => {
    if (!openTeacherId) return;

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenTeacherId(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") setOpenTeacherId(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openTeacherId]);
  
return(
    <div className="flex min-h-screen bg-gray-50 text-gray-800 font-montserrat">
        <Sidebar pageId="allTeachers" tabs={adminTabs} />
        
        <section className="w-full px-4 py-6 sm:px-6">
      {/* Header + Search / Board Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        {/* <div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-pink-700">
              <ClipboardCheck className="h-6 w-6" />
            </div>
          <h1 className="text-lg font-semibold text-slate-900">Teachers</h1>
          <p className="text-xs text-slate-500 tabular-nums">
            {filtered.length} of {teachers.length} matching
          </p>
        </div> */}
        <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-pink-700">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-pink-700">Admin review queue</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Teacher List</h1>
              <p className="mt-2 text-sm text-slate-600"> {filtered.length} of {teachers.length} matching</p>
            </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, subject, code..."
              aria-label="Search teachers"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* <select
            value={boardFilter}
            onChange={(e) => setBoardFilter(e.target.value)}
            aria-label="Filter by board"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {boards.map((b) => (
              <option key={b} value={b}>
                {b === "ALL" ? "All boards" : b}
              </option>
            ))}
          </select> */}
        </div>
      </div>

      {/* Empty State */}
      {paginated.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium flex justify-center items-center text-slate-700">No teachers found
          <Loader className="animate-spin h-8 w-8 text-[rgba(244,87,128)]" />
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try a different subject code, name, or board filter.
          </p>
          {(query || boardFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setBoardFilter("ALL");
              }}
              className="mt-4 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile: Stacked Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {paginated.map((teacher) => {
              const subjects = teacher.subjects || [];
              return (
                <article
                  key={teacher.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <TeacherAvatar teacher={teacher.profilePhotoUrl} />
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-slate-900">
                          {teacher.displayName}
                        </h2>
                        <p className="truncate text-xs text-slate-500">
                          {teacher.bio}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {teacher.status || "Active"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                    {subjects.slice(0, 3).map((s) => (
                      <span
                        key={s.subjectId}
                        className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                      >
                        {/* {s.subjectName} · {s.board} {s.classLevel} */}
                        {s}
                      </span>
                    ))}
                    {subjects.length > 3 && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        +{subjects.length - 3} more
                      </span>
                    )}
                  </div>

                  {/* {onSelectTeacher && (
                    <button
                      type="button"
                      onClick={() => onSelectTeacher(teacher)}
                      className="mt-3 w-full rounded-xl border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View profile
                    </button>
                  )} */}
                </article>
              );
            })}
          </div>

          {/* Tablet / Desktop: Table */}
          <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm md:block ">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Teacher Name</th>
                  <th className="px-4 py-3">Subjects</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginated.map((teacher) => {
                  const subjects = teacher.subjects || [];
                  return (
                    <tr
                      key={teacher.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <TeacherAvatar teacher={teacher.profilePhotoUrl} />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-slate-900">
                              {teacher.displayName}
                            </div>
                            <div className="truncate text-xs text-slate-500">
                              {teacher.bio}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td ref={containerRef} className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {subjects.slice(0, 2).map((s) => {
                            //const extraSubjects = subjects.slice(2);
                            return(
                            <span
                              key={s.subjectId}
                              className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700"
                            >
                              <span>{s}</span>
                              <span className="font-mono text-[11px] text-indigo-500">
                                {s.subjectCode}
                              </span>
                            </span>
                 ) })}
                          {/* {subjects.length > 2 && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
                              +{subjects.length - 2}
                              
                            </span>
                          )} */}
                         
                         {subjects.length > 2 && (
                    <div className="relative inline-flex">
                        <button
                            type="button"
                            onClick={() =>
                            setOpenTeacherId((prev) => (prev === teacher.id ? null : teacher.id))
                                }
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-nums hover:bg-indigo-100 hover:text-indigo-700 hover:cursor-pointer"
                        >
                            +{subjects.length - 2}
                        </button>
                        {openTeacherId === teacher.id && (
                            <div
                                role="dialog"
                                aria-label="Additional subjects"
                                className="absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg ring-1 ring-slate-900/5 sm:w-64"
                            >
                                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5">
                                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                        More Subjects ({subjects.length - 2})
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setOpenTeacherId(null)}
                                        aria-label="Close subjects popup"
                                        className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 hover:cursor-pointer"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            <ul className="space-y-1.5">
                                {subjects.slice(2).map((s, idx) => (
                                    <li
                                        key={s.subjectId || idx}
                                        className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs"
                                    >
                                    <span className="font-medium text-slate-800">
                                        {typeof s === "string" ? s : s.subjectName}
                                    </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        )}
                    </div>
                    )}
                </div>
            </td>
            <td className="px-4 py-3">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {teacher.status || "Active"}
                </span>
            </td>
            <td className="px-4 py-3 text-right">
                <button
                    type="button"
                    onClick={() => onSelectTeacher?.(teacher)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                    View
                </button>
            </td>
            </tr>
            );
            })}
            </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination Footer */}
      <div className="mt-4 flex flex-col gap-3 border-t border-slate-200/80 pt-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Showing {startItem}-{endItem} of {filtered.length}
          </span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Rows per page"
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
          >
            {[5, 8, 12, 20].map((n) => (
              <option key={n} value={n}>
                {n} / page
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          <span className="px-2 font-medium text-slate-700 tabular-nums">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>



    
  
    </div>
);
} 

export default AllTeachers;