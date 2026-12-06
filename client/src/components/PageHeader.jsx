import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const VARIANT_CLASSES = {
  civic: 'bg-civic-700 text-white',
  authority: 'bg-authority-700 text-white',
  admin: 'bg-admin-700 text-white',
};

/**
 * Branded top page header matching the 34-screen wireframe layout across
 * Public/Citizen (teal), Authority (navy), and Admin (charcoal) portals.
 */
export default function PageHeader({
  eyebrow = 'CIVICAI',
  title,
  subtitle,
  variant = 'civic',
  backTo = null,
  backLabel = 'Back',
  rightSlot = null,
}) {
  const bgClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.civic;

  return (
    <header className={`${bgClass} px-4 sm:px-6 pt-5 pb-5 rounded-b-none sm:rounded-2xl shadow-sm`}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          {backTo && (
            <Link
              to={backTo}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80 hover:text-white mb-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backLabel}</span>
            </Link>
          )}
          <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
            {eyebrow}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-white/80 font-medium leading-snug">
              {subtitle}
            </p>
          )}
        </div>
        {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
      </div>
    </header>
  );
}
