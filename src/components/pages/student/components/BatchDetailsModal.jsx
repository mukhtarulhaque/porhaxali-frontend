import React, { useEffect, useState } from "react";
import DynamicModal from "../../commom/Modals/DynamicModal";
import Axios from "../../../../api/Axios";
import { GET_BATCH_BY_ID } from "../../../../api/Urls"; // adjust ENROLL_BATCH to your actual URL
import UseAuth from "../../../Hooks/UseAuth";
import {
  BookOpen,
  Calendar,
  Check,
  Clock,
  GraduationCap,
  Loader2,
  User,
  Users,
  IndianRupee,
  AlertCircle,
} from "lucide-react";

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

export default function BatchDetailsModal({
  isOpen,
  batchId,
  onClose,
  //onEnrolled,
}) {
  const { auth } = UseAuth();
  const [batch, setBatch] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState(false);
  const [enrollError, setEnrollError] = useState("");

  // Fetch batch details by ID whenever modal opens
  useEffect(() => {
    if (!isOpen || !batchId) return;

    const controller = new AbortController();

    const fetchBatchDetails = async () => {
      setIsLoading(true);
      setErrorMessage("");
      setEnrollError("");
      setEnrollSuccess(false);
      setBatch(null);

      try {
        // Adjust slash if GET_BATCHES doesn't end with "/"
        const url = GET_BATCH_BY_ID.endsWith("/")
          ? `${GET_BATCH_BY_ID}${batchId}`
          : `${GET_BATCH_BY_ID}/${batchId}`;

        const response = await Axios.get(url, {
          headers: {
            Authorization: `Bearer ${auth?.jwtToken}`,
            Accept: "application/json",
          },
          signal: controller.signal,
        });
        console.log(response);
        const data = response.data?.data ?? response.data;
        setBatch(data || null);
      } catch (err) {
        if (
          err.name === "CanceledError" ||
          err.name === "AbortError" ||
          err.code === "ERR_CANCELED"
        ) {
          return;
        }
        setErrorMessage(
          err.response?.data?.message || "Unable to load batch details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchBatchDetails();

    return () => controller.abort();
  }, [isOpen, batchId, auth?.jwtToken]);

  // Handle Enroll button click
  const handleEnroll = async () => {
    if (!batchId) return;
    setIsEnrolling(true);
    setEnrollError("");
    setEnrollSuccess(false);

    try {
      const response = await Axios.post(
        ENROLL_BATCH,
        { batchId },
        {
          headers: {
            Authorization: `Bearer ${auth?.jwtToken}`,
            Accept: "application/json",
          },
        }
      );

      if (response.data?.success !== false) {
        setEnrollSuccess(true);
        if (onEnrolled) onEnrolled(batchId);
        setTimeout(() => {
          onClose();
        }, 900);
      }
    } catch (err) {
      setEnrollError(
        err.response?.data?.message || "Unable to enroll in this batch."
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  const title = batch?.name || batch?.batchName || "Batch Details";
  const subjectName =
    batch?.subjectName || batch?.courseName || batch?.subject || "General";
  const instructor =
    batch?.instructorName ||
    batch?.teacherName ||
    batch?.instructor ||
    "Faculty TBA";
  const classLabel = batch?.classLevel || batch?.className || batch?.grade;
  const timingText =
    batch?.startTime && batch?.endTime
      ? `${formatTo12Hour(batch.startTime)} – ${formatTo12Hour(batch.endTime)}`
      : batch?.timings || "Schedule TBA";
  const daysText = Array.isArray(batch?.daysOfWeek)
    ? batch.daysOfWeek.join(", ")
    : batch?.daysOfWeek || "Days TBA";

  return (
    <DynamicModal isOpen={isOpen} onClose={onClose} title="Batch Details">
      {isLoading ? (
        /* Loading Skeleton */
        <div className="animate-pulse space-y-4 py-2">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-blue-50" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-16 rounded-xl bg-slate-100" />
            <div className="h-16 rounded-xl bg-slate-100" />
            <div className="h-16 rounded-xl bg-slate-100" />
            <div className="h-16 rounded-xl bg-slate-100" />
          </div>
          <div className="h-16 w-full rounded-xl bg-slate-100" />
          <div className="flex justify-end gap-2 pt-3">
            <div className="h-10 w-24 rounded-xl bg-slate-100" />
            <div className="h-10 w-32 rounded-xl bg-blue-100" />
          </div>
        </div>
      ) : errorMessage ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-600">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        </div>
      ) : batch ? (
        <div className="space-y-5">
          {/* Header Info */}
          <div className="flex min-w-0 items-start gap-3.5 border-b border-slate-100 pb-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="truncate text-lg font-bold text-slate-900">
                {title}
              </h4>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {subjectName}
                </span>
                {classLabel && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                    Class {classLabel}
                  </span>
                )}
                {batch?.board && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {batch.board}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Key Details Grid */}
          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
                <User className="h-3.5 w-3.5 text-blue-500" />
                Instructor
              </div>
              <p className="mt-1 truncate font-semibold text-slate-800">
                {instructor}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
                <Clock className="h-3.5 w-3.5 text-blue-500" />
                Timings
              </div>
              <p className="mt-1 truncate font-semibold text-slate-800">
                {timingText}
              </p>
            </div>

            

            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
                <GraduationCap className="h-3.5 w-3.5 text-blue-500" />
                Fee
              </div>
              <div className="mt-1 flex items-center gap-3 font-semibold text-slate-800">
                {batch?.fee != null ? (
                  <span className="inline-flex items-center">
                    <IndianRupee className="h-3.5 w-3.5" />
                    {batch.fee}
                  </span>
                ) : (
                  <span>TBA</span>
                )}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
              <Users className="h-3.5 w-3.5 text-blue-500" />
                Capacity
              </div>
              <div className="mt-1 flex items-center gap-3 font-semibold text-slate-800">
              {batch?.capacity != null && (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                   
                    {batch.currentStrength ?? 0}/{batch.capacity}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-blue-500" />
                Days
              </div>
              <p className="mt-1 truncate font-semibold text-slate-800">
                {daysText}
              </p>
            </div>

          {/* Description */}
          {batch?.description && (
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 text-sm text-slate-600">
              <p className="mb-1 text-[11px] font-semibold uppercase text-slate-400">
                About this Batch
              </p>
              <p className="leading-relaxed">{batch.description}</p>
            </div>
          )}

          {/* Enroll Error */}
          {enrollError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {enrollError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isEnrolling}
              className="rounded-xl hover:cursor-pointer border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Close
            </button>

            <button
              type="button"
              onClick={handleEnroll}
              disabled={isEnrolling || enrollSuccess || batch?.isEnrolled}
              className={`inline-flex hover:cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed ${
                enrollSuccess || batch?.isEnrolled
                  ? "bg-emerald-600 shadow-emerald-500/25"
                  : isEnrolling
                  ? "bg-blue-500 opacity-90"
                  : "bg-linear-to-r from-blue-600 to-indigo-600 shadow-blue-500/25 hover:from-blue-700 hover:to-indigo-700"
              }`}
            >
              {enrollSuccess ? (
                <>
                  <Check className="h-4 w-4" />
                  Enrolled!
                </>
              ) : batch?.isEnrolled ? (
                <>
                  <Check className="h-4 w-4" />
                  Already Enrolled
                </>
              ) : isEnrolling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enrolling...
                </>
              ) : (
                "Enroll Now"
              )}
            </button>
          </div>
        </div>
      ) : null}
    </DynamicModal>
  );
}