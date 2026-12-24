import React, { useEffect, useState, useCallback } from "react";
import Axios from "../../../api/Axios";
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  User,
  RefreshCw,
} from "lucide-react";
import Sidebar from "../student/Sidebar";
import { GET_ALL_BATCHES, GET_ALL_INSTRUCTORS_PUBLIC, PATCH_BATCH_APP_REJECT } from "../../../api/Urls";
import UseAuth from "../../Hooks/UseAuth";
import { adminTabs } from "../commom/CommonArrays";

const APPROVE_BATCH_URL = (id) => `${PATCH_BATCH_APP_REJECT}/${id}/approve`;
const REJECT_BATCH_URL = (id) => `${PATCH_BATCH_APP_REJECT}/${id}/reject`;

const AllBatches = () => {
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const { auth } = UseAuth();

  const [rejectModalBatch, setRejectModalBatch] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState("");

  const getHeaders = useCallback(() => {
    const token = auth?.jwtToken || localStorage.getItem("jwtToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [auth?.jwtToken]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const formatTo12Hour = (timeStr) => {
    if (!timeStr) return "";
    const [hourStr, minuteStr = "00"] = timeStr.split(":");
    let hours = parseInt(hourStr, 10);
    if (Number.isNaN(hours)) return timeStr;
  
    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // converts 0 -> 12 and 13 -> 1
    return `${hours}:${minuteStr} ${period}`;
  };

  const loadBatches = useCallback(async () => {
    const headers = getHeaders();
    if (!headers.Authorization) {
      console.warn("auth.jwtToken is missing — skipping loadBatches()", auth);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      // 1. Call the first API to get the teachers array
      const firstRes = await Axios.get(GET_ALL_INSTRUCTORS_PUBLIC, { headers });
      //console.log("firstRes:", firstRes?.data);

      const teachers = Array.isArray(firstRes?.data?.data?.content)
        ? firstRes.data.data.content
        : Array.isArray(firstRes?.data?.content)
        ? firstRes.data.content
        : Array.isArray(firstRes?.data?.data)
        ? firstRes.data.data
        : Array.isArray(firstRes?.data)
        ? firstRes.data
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
      //console.log("apiPayloads:", apiPayloads);

      if (apiPayloads.length === 0) {
        setBatches([]);
        return;
      }

      // 3. Call the second API for every { instructorId, subjectId, classId }
      const responses = await Promise.all(
        apiPayloads.map(({ subjectId, instructorId, classId }) =>
          Axios.get(GET_ALL_BATCHES, {
            headers,
            params: { instructorId, subjectId, classId },
          })
        )
      );
      //console.log("responses:", responses);

      // 4. Flatten all batches and deduplicate by id/batchId
      const allBatches = responses
        .flatMap((res) => {
          const payload = res?.data;
          if (Array.isArray(payload)) return payload;
          if (Array.isArray(payload?.data?.content)) return payload.data.content;
          if (Array.isArray(payload?.content)) return payload.content;
          if (Array.isArray(payload?.data)) return payload.data;
          return payload ? [payload] : [];
        })
        .filter(Boolean);

      const uniqueBatches = Array.from(
        new Map(
          allBatches.map((batch) => [batch.id ?? batch.batchId, batch])
        ).values()
      );

      //console.log("uniqueBatches:", uniqueBatches);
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
      setIsLoading(false);
    }
  }, [getHeaders, auth]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  // Approve or Reject API call
  const handleStatusUpdate = async (batch, nextStatus) => {
    const id = batch.id ?? batch.batchId;
    setActionLoadingId(id);

    try {
      const headers = getHeaders();
      const url =
        nextStatus === "APPROVED"
          ? APPROVE_BATCH_URL(id)
          : REJECT_BATCH_URL(id);

      const adminUserId = auth?.userId ?? auth?.id;
      const payload =
      nextStatus === "REJECTED"
        ? {
            adminUserId,
            rejectReason, // change to rejectionReason if your backend uses that name
          }
        : {
            adminUserId,
          };
      await Axios.patch(url, payload, { headers });

      setBatches((prev) =>
        prev.map((b) =>
          (b.id ?? b.batchId) === id ? { ...b, approvalStatus: nextStatus } : b
        )
      );

      showToast(
        "success",
        `Batch "${batch.batchName || batch.name || `#${id}`}" marked as ${nextStatus.toLowerCase()}.`
      );

      if (nextStatus === "REJECTED") {
        setRejectModalBatch(null);
        setRejectReason("");
        setRejectReasonError("");
      }
    } catch (err) {
      console.error(`Failed to update batch ${id}:`, err);
      showToast(
        "error",
        err.response?.data?.message ||
          `Failed to ${nextStatus === "APPROVED" ? "approve" : "reject"} batch.`
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(searchInput.trim().toLowerCase());
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedQuery("");
  };

  const filteredBatches = batches.filter((batch) => {
    const status = (batch.approvalStatus || "PENDING_APPROVAL").toUpperCase();
    const matchesStatus =
      statusFilter === "ALL" ||
      status === statusFilter ||
      (statusFilter === "PENDING_APPROVAL" && status === "PENDING");

    if (!appliedQuery) return matchesStatus;

    const searchableText = [
      batch.batchName,
      batch.name,
      batch.instructorName,
      batch.subjectName,
      batch.className,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return matchesStatus && searchableText.includes(appliedQuery);
  });

  const getStatusBadge = (status = "") => {
    const normalized = status.toUpperCase();
    if (normalized === "APPROVED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle className="h-3.5 w-3.5" /> Approved
        </span>
      );
    }
    if (normalized === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
          <XCircle className="h-3.5 w-3.5" /> Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
        <Clock className="h-3.5 w-3.5" /> Pending Approval
      </span>
    );
  };

  const statusCounts = {
    ALL: batches.length,
    PENDING_APPROVAL: batches.filter((b) => {
      const s = (b.approvalStatus || "PENDING_APPROVAL").toUpperCase();
      return s === "PENDING_APPROVAL" || s === "PENDING";
    }).length,
    APPROVED: batches.filter(
      (b) => (b.approvalStatus || "").toUpperCase() === "APPROVED"
    ).length,
    REJECTED: batches.filter(
      (b) => (b.approvalStatus || "").toUpperCase() === "REJECTED"
    ).length,
  };

  const openRejectModal = (batch) => {
        setRejectModalBatch(batch);
        setRejectReason("");
        setRejectReasonError("");
    };
  
  const closeRejectModal = () => {
        setRejectModalBatch(null);
        setRejectReason("");
        setRejectReasonError("");
    };
  
  const handleConfirmReject = (e) => {
        e.preventDefault();
        const trimmed = rejectReason.trim();
        if (!trimmed) {
        setRejectReasonError("Please enter a reason for rejecting this batch.");
        return;
        }
        handleStatusUpdate(rejectModalBatch, "REJECTED", trimmed);
    };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50 font-montserrat text-slate-800">
      <Sidebar pageId="allBatches" tabs={adminTabs} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
            {/* Header */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-pink-700">
                  Administration
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                  All Batches
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Search, review batch details, and approve or reject pending requests.
                </p>
              </div>

              <button
                type="button"
                onClick={loadBatches}
                disabled={isLoading}
                className="inline-flex hover:cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            {/* Toast Notification */}
            {toast && (
              <div
                className={`mb-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                  toast.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                {toast.text}
              </div>
            )}

            {/* Search Bar & Filter Tabs */}
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <form
                onSubmit={handleSearch}
                className="flex w-full max-w-lg flex-col gap-2 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search batch, instructor, subject, or class..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl hover:cursor-pointer bg-rose-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 sm:flex-none"
                  >
                    Search
                  </button>
                  {appliedQuery && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="rounded-xl hover:cursor-pointer border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </form>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {[
                    { label: "All", value: "ALL", count: statusCounts.ALL },
                        {
                            label: "Pending Approval",
                            value: "PENDING_APPROVAL",
                            count: statusCounts.PENDING_APPROVAL,
                        },
                        { label: "Approved", value: "APPROVED", count: statusCounts.APPROVED },
                        { label: "Rejected", value: "REJECTED", count: statusCounts.REJECTED },
                ].map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatusFilter(tab.value)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition hover:cursor-pointer ${
                        statusFilter === tab.value
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                >
                <span>{tab.label}</span>
                <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        statusFilter === tab.value
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                >
                    {tab.count}
                </span>
            </button>
            ))}
              </div>
            </div>

            {/* Loading / Error / Empty / Grid States */}
            {isLoading ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
                <p className="text-sm font-medium text-rose-800">{error}</p>
                <button
                  type="button"
                  onClick={loadBatches}
                  className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Retry
                </button>
              </div>
            ) : filteredBatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No batches found
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Try clearing your search or changing the status filter.
                </p>
              </div>
            ) : (
            <>
            {/* Responsive Grid: 1 col mobile, 2 cols tablet/laptop, 3 cols wide screens */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {filteredBatches.map((batch) => {
                        const id = batch.id ?? batch.batchId;
                        const status = (batch.approvalStatus || "PENDING_APPROVAL").toUpperCase();
                        const isBusy = actionLoadingId === id;

                        // Safely format days array or string into clean pill chips
                        const daysList = Array.isArray(batch.daysOfWeek)
                            ? batch.daysOfWeek
                            : typeof batch.daysOfWeek === "string"
                            ? batch.daysOfWeek.split(/[\s,]+/).filter(Boolean)
                            : [];

                    // Format timings cleanly
                        const timingText =
                            batch.startTime && batch.endTime
                            ? `${formatTo12Hour(batch.startTime)} – ${formatTo12Hour(batch.endTime)}`
                            : batch.timings || "N/A";

                    return (
                        <div
                            key={id}
                            className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                        >
                        <div>
                            {/* Header: Title + Status Badge */}
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                                <div className="min-w-0">
                                <h2 className="truncate text-lg font-semibold text-slate-900">
                                    {batch.batchName || batch.name || `Batch #${id}`}
                                </h2>
                                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <span className="truncate">{batch.instructorName || "N/A"}</span>
                                </p>
                            </div>
                            <div className="shrink-0 whitespace-nowrap">
                                {getStatusBadge(batch.approvalStatus)}
                            </div>
                        </div>

          {/* Core Specs Grid (2x2 compact pills for quick scanning) */}
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Subject
              </p>
              <p className="mt-0.5 truncate font-semibold text-slate-800">
                {batch.subjectName || "N/A"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Class
              </p>
              <p className="mt-0.5 truncate font-semibold text-slate-800">
                {batch.classLevel ?? "N/A"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Board
              </p>
              <p className="mt-0.5 truncate font-semibold text-slate-800">
                {batch.boardName || batch.board || "N/A"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Batch Size
              </p>
              <p className="mt-0.5 truncate font-semibold text-slate-800">
                {batch.capacity ?? "N/A"} nos.
              </p>
            </div>
          </div>

          {/* Timings Row */}
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="font-medium text-slate-500">Timings:</span>
            <span className="font-semibold text-slate-800">{timingText}</span>
          </div>

          {/* Days Chips (fixes the MONDAYTUESDAYWEDNESDAY overflow) */}
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Days
            </p>
            {batch.daysOfWeek.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {daysList.map((day, idx) => (
                  <span
                    key={`${id}-${day}-${idx}`}
                    className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700"
                  >
                    {day}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">N/A</p>
            )}
          </div>

          {/* Description */}
          {batch.description && (
            <div className="mt-3.5 border-t border-slate-100 pt-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Description
              </p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                {batch.description}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
            {batch.status !== "OPEN" && (
                <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusUpdate(batch, "APPROVED")}
                    className="inline-flex hover:cursor-pointer flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                <CheckCircle className="h-4 w-4 shrink-0" />
                    {isBusy ? "Updating..." : "Approved"}
                </button>
             )}

            {batch.status !== "CLOSED" && (
                <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openRejectModal(batch)}
                    className="inline-flex hover:cursor-pointer flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <XCircle className="h-4 w-4 shrink-0" />
                        {isBusy ? "Updating..." : "Reject"}
                </button>
            )}
        </div>
      </div>
    );
  })}
</div>
</>
)}
</div>
</main>
      {rejectModalBatch && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Reject Batch
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Provide a reason for rejecting{" "}
            <span className="font-semibold text-slate-700">
              {rejectModalBatch.batchName ||
                rejectModalBatch.name ||
                `Batch #${rejectModalBatch.id ?? rejectModalBatch.batchId}`}
            </span>
            .
          </p>
        </div>
        <button
          type="button"
          onClick={closeRejectModal}
          className="rounded-lg p-1 hover:cursor-pointer text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <XCircle className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleConfirmReject} className="mt-4">
        <label className="block text-xs font-semibold text-slate-700">
          Rejection Reason <span className="text-rose-600">*</span>
        </label>
        <textarea
          rows={4}
          value={rejectReason}
          onChange={(e) => {
            setRejectReason(e.target.value);
            if (rejectReasonError) setRejectReasonError("");
          }}
          placeholder="e.g., Schedule conflicts with another batch, incomplete description..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
          autoFocus
        />
        {rejectReasonError && (
          <p className="mt-1.5 text-xs font-medium text-rose-600">
            {rejectReasonError}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={closeRejectModal}
            disabled={actionLoadingId === (rejectModalBatch.id ?? rejectModalBatch.batchId)}
            className="rounded-xl hover:cursor-pointer border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={actionLoadingId === (rejectModalBatch.id ?? rejectModalBatch.batchId)}
            className="rounded-xl hover:cursor-pointer bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoadingId === (rejectModalBatch.id ?? rejectModalBatch.batchId)
              ? "Rejecting..."
              : "Confirm Reject"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}
    </div>
  );
};

export default AllBatches;

