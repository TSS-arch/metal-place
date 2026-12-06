import React from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ArrowLeft } from "lucide-react";

// Placeholder page. Replace this with the real Training Calendar later.
const TrainingCalendar = () => {
  const navigate = useNavigate();

  return (
    <section className="min-h-[70vh] bg-slate-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center rounded-2xl bg-white border border-slate-200 shadow-card p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-navy/5 text-navy mb-6">
          <CalendarDays size={30} />
        </span>
        <h1 className="text-2xl font-semibold text-navy">Training Calendar</h1>
        <p className="mt-3 text-slate-500 leading-relaxed">
          This page will be available soon. Our upcoming training schedule for
          Assaying &amp; Hallmarking Centres will be published here.
        </p>
        <button
          onClick={() => navigate("/home")}
          className="mt-7 inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-navy hover:bg-navy-light text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>
      </div>
    </section>
  );
};

export default TrainingCalendar;
