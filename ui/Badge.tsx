
import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  color?: 'emerald' | 'rose' | 'amber' | 'indigo' | 'slate';
  variant?: 'solid' | 'soft' | 'outline';
}

const Badge: React.FC<BadgeProps> = ({ children, color = 'slate', variant = 'soft' }) => {
  const colors = {
    emerald: {
      solid: "bg-emerald-500 text-white",
      soft: "bg-emerald-50 text-emerald-700",
      outline: "bg-transparent border border-emerald-200 text-emerald-700"
    },
    rose: {
      solid: "bg-rose-500 text-white",
      soft: "bg-rose-50 text-rose-700",
      outline: "bg-transparent border border-rose-200 text-rose-700"
    },
    amber: {
      solid: "bg-amber-500 text-white",
      soft: "bg-amber-50 text-amber-700",
      outline: "bg-transparent border border-amber-200 text-amber-700"
    },
    indigo: {
      solid: "bg-indigo-600 text-white",
      soft: "bg-indigo-50 text-indigo-700",
      outline: "bg-transparent border border-indigo-200 text-indigo-700"
    },
    slate: {
      solid: "bg-slate-900 text-white",
      soft: "bg-slate-100 text-slate-600",
      outline: "bg-transparent border border-slate-200 text-slate-600"
    }
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${colors[color][variant]}`}>
      {children}
    </span>
  );
};

export default Badge;
