"use client";

import React, { useState } from "react";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  submittedAt: Date;
}

export default function InquiriesClient({ initialInquiries }: { initialInquiries: Inquiry[] }) {
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleRead = async (id: string, currentStatus: boolean) => {
    try {
      // Optimistic update
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? { ...inq, isRead: !currentStatus } : inq))
      );

      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: !currentStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update");
      }
    } catch (error) {
      console.error(error);
      // Revert on error
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? { ...inq, isRead: currentStatus } : inq))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this inquiry?")) return;

    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      } else {
        alert("Failed to delete inquiry");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred");
    }
  };

  if (inquiries.length === 0) {
    return (
      <div className="p-12 text-center text-zinc-500 font-sans">
        No inquiries found.
      </div>
    );
  }

  return (
    <div className="w-full text-left font-sans text-sm">
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-widest text-zinc-500">
        <div className="col-span-3">Name</div>
        <div className="col-span-4">Email</div>
        <div className="col-span-3">Date</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      <div className="divide-y divide-white/5">
        {inquiries.map((inq) => (
          <div key={inq.id} className={`flex flex-col transition-colors ${!inq.isRead ? "bg-white/5" : "hover:bg-white/[0.02]"}`}>
            <div 
              className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:px-6 md:py-4 items-center cursor-pointer"
              onClick={() => {
                setExpandedId(expandedId === inq.id ? null : inq.id);
                if (!inq.isRead) toggleRead(inq.id, false);
              }}
            >
              <div className="col-span-3 font-medium flex items-center gap-3">
                {!inq.isRead && <div className="w-2 h-2 rounded-full bg-gold" />}
                <span className={!inq.isRead ? "text-white font-bold" : "text-zinc-300"}>{inq.name}</span>
              </div>
              
              <div className="col-span-4 text-zinc-400 truncate">
                <a 
                  href={`mailto:${inq.email}`} 
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition-colors"
                >
                  {inq.email}
                </a>
              </div>
              
              <div className="col-span-3 text-zinc-500 text-xs">
                {new Date(inq.submittedAt).toLocaleString()}
              </div>
              
              <div className="col-span-2 flex items-center justify-end gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleRead(inq.id, inq.isRead);
                  }}
                  className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
                >
                  {inq.isRead ? "Mark Unread" : "Mark Read"}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(inq.id);
                  }}
                  className="text-xs font-bold uppercase tracking-widest text-red-500/70 hover:text-red-500 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Expanded Message View */}
            {expandedId === inq.id && (
              <div className="p-6 md:ml-[25%] bg-black/40 border-t border-white/5 text-zinc-300 whitespace-pre-wrap">
                {inq.message}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
