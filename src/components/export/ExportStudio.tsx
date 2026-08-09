'use client';

import { forwardRef } from 'react';
import type { CardData } from '@/types/card';
import type { CardTheme } from '@/types/theme';
import ExportOption from './ExportOption';
import { templates } from './templateData';

/**
 * ExportStudio is the main UI container that lists all export formats.
 * Each format is displayed using ExportOption which provides:
 *   – Live preview
 *   – Title, description, usage, resolution, platform icon
 *
 * The component is kept intentionally simple – layout and styling are
 * driven by Tailwind utilities to match the dark premium theme of DevDex.
 */
interface ExportStudioProps {
  cardData: CardData;
  theme: CardTheme;
  onClose?: () => void;
}

/* ExportStudio forwards a ref for potential scroll/animation use */
const ExportStudio = forwardRef<HTMLDivElement, ExportStudioProps>(function ExportStudio(
  { cardData, theme, onClose },
  ref,
) {
  return (
    <div className="flex flex-col h-full max-h-[92vh] overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-6 border-b border-white/10 bg-slate-900/50 backdrop-blur-md shrink-0">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-white tracking-tight">Export Studio</h1>
          <p className="text-sm text-gray-400 mt-1">Choose your preferred format to export your developer card.</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition-colors border border-white/10"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </header>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar bg-slate-900/30">
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 max-w-7xl mx-auto">
          {templates.map((tmpl) => (
            <ExportOption
              key={tmpl.id}
              data={cardData}
              theme={theme}
              template={tmpl}
            />
          ))}
        </div>
      </div>
    </div>
  );
});

export default ExportStudio;