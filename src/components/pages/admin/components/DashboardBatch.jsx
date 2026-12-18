import React, {useState, useEffect} from "react";
import { ArrowRight, ClipboardCheck, Layers, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import {GET_ALL_INSTRUCTORS_PUBLIC, GET_ALL_BATCHES} from '../../../../api/Urls';
import Axios from '../../../../api/Axios';
import UseAuth from "../../../Hooks/UseAuth";

const DashboardBatch = () => {

    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { auth } = UseAuth();
    const [pendingApprovalCount, setPendingApprovalCount] = useState(0);
    const [approvalCount, setApprovalCount] = useState(0);
    //const [payLoades, setPayLoades] = useState([]);

    useEffect(() => {
        const loadBatches = async () => {
          try {
            setLoading(true);
            setError("");
    
            const headers = {
              Authorization: `Bearer ${auth.jwtToken}`,
            };
    
            // 1. Call the first API to get the teachers array
            const firstRes = await Axios.get(GET_ALL_INSTRUCTORS_PUBLIC); console.log(firstRes.data.data.content)
    
            // Handle whether response is a plain array or wrapped in { data: [...] }
            const teachers = Array.isArray(firstRes.data.data.content)
              ? firstRes.data.data.content
              : Array.isArray(firstRes.data.data.content?.data)
              ? firstRes.data.data.content.data
              : [];
    
            // 2. Build apiPayloads from teachers -> subjects array
            const apiPayloads = teachers.flatMap((teacher) => {
              const instructorId = teacher.instructorId ?? teacher.id;
              const subjects = Array.isArray(teacher.subjects) ? teacher.subjects : [];
                
              return subjects
                .filter((sub) => sub?.subjectId && sub?.classId)
                .map((sub) => ({
                  instructorId,
                  subjectId: sub.subjectId,
                  classId: sub.classId,
                  subjectName: sub.subjectName || "",
                }));
            });
            console.log(apiPayloads);
            //setPayLoades(apiPayloads)
    
            if (apiPayloads.length === 0) {
              setBatches([]);
              return;
            }
    
            // 3. Call the second API for every { instructorId, subjectId, classId }
            const responses = await Promise.all(
              apiPayloads.map(({ subjectId, instructorId, classId }) =>
                Axios.get(GET_ALL_BATCHES, {
                  headers,
                  // Option A: Query parameters (?instructorId=1&subjectId=2&classId=3)
                  params: {
                    instructorId,
                    subjectId,
                    classId,
                  },
                })
              )
            );
           console.log(responses)
    
  
            const uniqueBatches = responses
                .flatMap((res) => {
                    const list = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data?.data)
                    ? res.data.data
                    : res.data
                    ? [res.data]
                    : [];
                    return list; // only take the first batch from each response
                    })
                    .filter(Boolean);
            console.log(uniqueBatches);
            const penAppCount = uniqueBatches.filter(
                (b) => b.approvalStatus?.toUpperCase() === "PENDING" // replace with exact value from console
              ).length;
            const appCount = uniqueBatches.filter(
                (b) => b.approvalStatus?.toUpperCase() == "APPROVED"
            ).length;
            setPendingApprovalCount(penAppCount);
            setApprovalCount(appCount);
            setBatches(uniqueBatches);
          } catch (err) {
            console.error("API Error:", err.response?.data || err.message);
            setError(
              err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Failed to load data."
            );
          } finally {
            setLoading(false);
          }
        };
    
        if (auth.jwtToken) {
          loadBatches();
        }
       
      }, [auth.jwtToken]);
  
    return(
        // <div className="">
        //     {loading ? (
        //       <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-label="Loading instructor application review count" aria-busy="true">
        //         <div className="h-11 w-11 rounded-xl bg-slate-100" />
        //         <div className="mt-5 h-4 w-40 rounded bg-slate-100" />
        //         <div className="mt-3 h-9 w-28 rounded bg-slate-100" />
        //         <div className="mt-5 h-4 w-52 rounded bg-slate-100" />
        //       </div>
        //     ) : error ? (
        //       <section role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
        //         <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
        //           <ClipboardCheck className="h-5 w-5" />
        //         </div>
        //         <h2 className="mt-5 text-lg font-bold text-slate-900">Total Batch</h2>
        //         <p className="mt-2 text-sm leading-6 text-slate-600">The pending review count is temporarily unavailable.</p>
        //         <button
        //           type="button"
        //         //   onClick={() => setRequestVersion((version) => version + 1)}
        //           className="mt-5 inline-flex items-center gap-2 rounded-lg text-sm font-bold text-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
        //         >
        //           <RefreshCw className="h-4 w-4" /> Try again
        //         </button>
        //       </section>
        //     ) : (
        //       <Link
        //         to="/allBatches"
        //         aria-label={`${batches.length} instructor applications pending review. View instructor applications.`}
        //         className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-pink-100"
        //       >
        //         <div className="flex items-start justify-between gap-4">
        //           <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-pink-700">
        //             <ClipboardCheck className="h-5 w-5" />
        //           </div>
        //           <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-pink-600" />
        //         </div>
        //         <p className="mt-5 text-sm font-bold text-slate-900">Total Batch</p>
        //         <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{batches.length}</p>
        //         <p className="text-sm font-medium text-slate-500">pending review</p>
        //         <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600">
        //           <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">{batches.length} Submitted</span>
        //           <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{batches.length} Under Review</span>
        //         </div>
        //       </Link>
        //     )}
        //   </div>
       
        <>
            {loading ? (
  <div
    className="h-full min-h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    aria-label="Loading total batch count"
    aria-busy="true"
  >
    <div className="h-11 w-11 rounded-xl bg-slate-100" />
    <div className="mt-5 h-4 w-40 rounded bg-slate-100" />
    <div className="mt-3 h-9 w-28 rounded bg-slate-100" />
    <div className="mt-5 h-4 w-52 rounded bg-slate-100" />
  </div>
) : error ? (
  <section
    role="alert"
    className="flex h-full flex-col rounded-2xl border border-rose-200 bg-white p-6 shadow-sm"
  >
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
      <Layers className="h-5 w-5" />
    </div>
    <h2 className="mt-5 text-lg font-bold text-slate-900">Total Batch</h2>
    <p className="mt-2 text-sm leading-6 text-slate-600">
      The total batch count is temporarily unavailable.
    </p>
    <button
      type="button"
      className="mt-auto inline-flex items-center gap-2 pt-5 rounded-lg text-sm font-bold text-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
    >
      <RefreshCw className="h-4 w-4" /> Try again
    </button>
  </section>
) : (
  <Link
    to="/allBatches"
    aria-label={`${batches.length} total batches. View all batches.`}
    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-pink-100"
  >
    <div className="flex items-start justify-between gap-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-pink-700">
        <Layers className="h-5 w-5" />
      </div>
      <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-pink-600" />
    </div>
    <p className="mt-5 text-sm font-bold text-slate-900">Total Batch</p>
    <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
      {batches.length}
    </p>
    <p className="text-sm font-medium text-slate-500">created</p>
    <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600">
      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
        {approvalCount} Approved
      </span>
      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
        {pendingApprovalCount} Pending Approval
      </span>
    </div>
  </Link>
)}
        </>
        
    );
}
   
export default DashboardBatch;


