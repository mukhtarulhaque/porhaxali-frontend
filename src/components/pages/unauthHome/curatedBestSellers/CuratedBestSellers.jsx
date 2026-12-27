import React, { useMemo, useState, useEffect } from "react";
import SubjectCard from "./SubjectCard";
import BatchSelectionModal from "./BatchSelectionModal";
import Axios from '../../../../api/Axios';
import { GET_ALL_BATCHES_PUBLIC } from "../../../../api/Urls";

const CLASSES = ["6", "7", "8", "9", "10"];
const INITIAL_VISIBLE = 3; // Show 1 neat row on desktop by default

const CuratedBestSellers = ({ onEnrollBatch }) => {
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
  
    const [selectedClass, setSelectedClass] = useState("6");
    const [activeSubject, setActiveSubject] = useState(null);
    const [showAll, setShowAll] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
    
        const fetchPublicBatches = async () => {
          setLoading(true);
          setError(null);
    
          try {
            const response = await Axios.get(GET_ALL_BATCHES_PUBLIC, {
              headers: {
                Accept: "application/json",
              },
              signal: controller.signal,
            });
            
            // Handle common API shapes: direct array or { data: [...] }
            const payload = response.data?.data ?? response.data;
            setBatches(Array.isArray(payload) ? payload : []);
            
          } catch (err) {
            if (
              err.name === "CanceledError" ||
              err.name === "AbortError" ||
              err.code === "ERR_CANCELED"
            ) {
              return;
            }
            setError(
              err.response?.data?.message ||
                "Unable to load batches right now. Please try again later."
            );
          } finally {
            if (!controller.signal.aborted) {
              setLoading(false);
            }
          }
        };
    
        fetchPublicBatches();
    
        return () => controller.abort();
      }, []);
  // Filter batches by selected class and group them by subject
  const subjectGroups = useMemo(() => {
    const map = {};

    batches
      .filter((b) => String(b.classLevel || b.className) === selectedClass)
      .forEach((batch) => {
        const key = batch.subjectName || batch.courseName;
        if (!map[key]) {
          map[key] = {
            subjectName: key,
            courseCode: batch.subjectId,
            board: batch.board,
            className: selectedClass,
            batches: [],
          };
        }
        map[key].batches.push(batch);
      });

    return Object.values(map);
  }, [batches, selectedClass]);

  const initialSubjects = subjectGroups.slice(0, INITIAL_VISIBLE);
  const extraSubjects = subjectGroups.slice(INITIAL_VISIBLE);
  const remainingCount = extraSubjects.length;

  const handleClassChange = (cls) => {
    setSelectedClass(cls);
    setShowAll(false); // Reset to 3 cards when switching classes
  };

return (
    <section id="courses" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header + Class Filter Tabs */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">
            Our Curated Best-Sellers
          </h2>
          <p className="mt-1 text-gray-500">
            Structured learning paths built by curriculum experts.
          </p>
        </div>

        {/* Class Pill Tabs */}
        <div className="inline-flex w-fit rounded-xl bg-gray-100 p-1">
          {CLASSES.map((cls) => (
            <button
              key={cls}
              onClick={() => handleClassChange(cls)}
              className={`rounded-lg hover:cursor-pointer px-4 py-2 text-sm font-semibold transition-all ${
                selectedClass === cls
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Class {cls}
            </button>
          ))}
        </div>
      </div>

      {/* Content States: Loading -> Error -> Empty -> Grid */}
      {loading ? (
        <div className="flex min-h-60 items-center justify-center rounded-2xl border border-gray-100 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <span className="ml-3 font-medium text-gray-600">
            Loading batches...
          </span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm font-medium text-red-600">
          {error}
        </div>
      ) : subjectGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center text-gray-500">
          No batches available for Class {selectedClass} yet.
        </div>
      ) : (
        <>
          {/* Always visible first row */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {initialSubjects.map((group) => (
              <SubjectCard
                key={group.subjectName}
                subjectGroup={group}
                onSelectSubject={setActiveSubject}
              />
            ))}
          </div>

          {/* Smoothly animated extra subjects */}
          {extraSubjects.length > 0 && (
            <div
              className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-in-out ${
                showAll
                  ? "mt-6 grid-rows-[1fr] opacity-100"
                  : "mt-0 grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="grid grid-cols-1 gap-6 pb-1 sm:grid-cols-2 lg:grid-cols-3">
                  {extraSubjects.map((group) => (
                    <SubjectCard
                      key={group.subjectName}
                      subjectGroup={group}
                      onSelectSubject={setActiveSubject}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Show More / View Less Toggle */}
          {remainingCount > 0 && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-xs transition-all duration-200 hover:border-indigo-300 hover:text-indigo-600 active:scale-95"
              >
                {showAll
                  ? "View Less"
                  : `Show ${remainingCount} More ${
                      remainingCount === 1 ? "Subject" : "Subjects"
                    }`}
              </button>
            </div>
          )}
        </>
      )}

      {/* Batch Selection Modal */}
      <BatchSelectionModal
        subjectGroup={activeSubject}
        onClose={() => setActiveSubject(null)}
        onEnroll={(batch) => {
          setActiveSubject(null);
          onEnrollBatch?.(batch);
        }}
      />
    </section>
  );
};

export default CuratedBestSellers;