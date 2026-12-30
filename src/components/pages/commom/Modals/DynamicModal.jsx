// const DynamicModal = ({isOpen, onClose, title, children}) => {
//       if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation">
//             <div role="dialog" aria-modal="true" aria-labelledby="dynamic-modal-title" className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
//                 <div className="flex items-center justify-between pb-4 border-b">
//                     <h3 id="dynamic-modal-title" className="text-lg font-semibold text-gray-900">{title}</h3>
//                     <button
//                         type="button"
//                         onClick={onClose}
//                         aria-label="Close dialog"
//                         className="text-pink-600 pl-2 pr-2 bg-gray-200 rounded-full hover:cursor-pointer hover:text-gray-600 font-bold text-3xl"
//                     >
//                         &times;
//                     </button>
//                 </div>
//                 <div className="py-4">{children}</div>
//             </div>
//         </div>
//     );
// }
// export default DynamicModal;

import React, { useEffect } from "react";
import { X } from "lucide-react";

const DynamicModal = ({ isOpen, onClose, title, children }) => {
  // Close on Escape key & lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-xs transition-opacity sm:items-center sm:p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dynamic-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl ring-1 ring-slate-200/80 transition-all sm:max-w-lg sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <h3
            id="dynamic-modal-title"
            className="text-base font-bold tracking-tight text-slate-900 sm:text-lg"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex hover:cursor-pointer h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 py-5 text-sm text-slate-600 sm:px-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DynamicModal;
