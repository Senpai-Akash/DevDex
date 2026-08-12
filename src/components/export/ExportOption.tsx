'use client';

import { forwardRef, useState } from 'react';
import { toPng } from 'html-to-image';
import type { CardData } from '@/types/card';
import type { CardTheme } from '@/types/theme';
import CardPreview from './CardPreview';
import LinkedInBannerPreview from './LinkedInBannerPreview';
import TwitterHeaderPreview from './TwitterHeaderPreview';
import DesktopWallpaperPreview from './DesktopWallpaperPreview';
import MobileWallpaperPreview from './MobileWallpaperPreview';

/**
 * ExportOption renders a single export format tile inside ExportStudio.
 * It shows:
 *   • Live preview of the format
 *   • Title + platform icon
 *   • Short description
 *   • Recommended usage
 *   • Resolution information
 */
interface ExportOptionProps {
  data: CardData;
  theme: CardTheme;
  /** Shape matches the objects defined in templateData.ts */
  template: any;
}

// Map template IDs to the appropriate preview component
const previewMap: Record<string, React.ComponentType<any>> = {
  card: CardPreview,
  linkedin: LinkedInBannerPreview,
  twitter: TwitterHeaderPreview,
  desktop: DesktopWallpaperPreview,
  mobile: MobileWallpaperPreview,
};

// Helper to apply a Tailwind aspect‑ratio class per export type
const getAspectRatioClass = (id: string) => {
  switch (id) {
    case 'card':
      return 'aspect-[3/4]';
    case 'linkedin':
      return 'aspect-[4/1]';
    case 'twitter':
      return 'aspect-[3/1]';
    case 'desktop':
      return 'aspect-video';
    case 'mobile':
      return 'aspect-[9/16]';
    default:
      return 'aspect-video';
  }
};

const ExportOption = forwardRef<HTMLDivElement, ExportOptionProps>(function ExportOption(
  { data, theme, template },
  ref,
) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const Preview = previewMap[template.id] ?? CardPreview;

  // Generate PNG using html-to-image and trigger download
  const handleDownload = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    const container = e.currentTarget.closest('.export-option-container') as HTMLElement;
    const element = container?.querySelector('.export-preview-target') as HTMLElement;
    if (!element) {
      console.error('Export target element not found');
      setError('Export failed: element not found');
      return;
    }

    setIsExporting(true);
    setError(null);
    try {
      const dataUrl = await toPng(element, {
        quality: 1,
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `devdex-${template.id}-${data.username || 'profile'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
      setError('Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      ref={ref}
      className="export-option-container flex flex-col rounded-xl border border-white/10 bg-gray-900/50 p-4 backdrop-blur-lg h-full"
    >
      {/* Header with icon and title */}
      <div className="mb-4 flex items-center space-x-3">
        {template.icon && (
          <img src={template.icon} alt={template.title} className="h-6 w-6 object-contain" />
        )}
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-white leading-tight">
            {template.title ?? 'Export Option'}
          </h2>
          <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider">
            {template.resolution}
          </span>
        </div>
      </div>

      {/* Live preview – wrapped so we can capture it */}
      <div
        className={`relative mb-4 overflow-hidden rounded-lg bg-gray-800 group transition-transform duration-300 hover:scale-[1.02] ${getAspectRatioClass(
          template.id,
        )}`}
      >
        <div className="absolute inset-0 flex items-center justify-center p-2">
          <div className="export-preview-target">
            <Preview data={data} theme={theme} variant={template.variant ?? ''} />
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-300 mb-4 line-clamp-2 leading-relaxed">
        {template.description ?? ''}
      </p>

      {/* Action area */}
      <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-gray-500 font-semibold">
            Recommended
          </span>
          <span className="text-xs text-gray-300">{template.usage ?? 'General'}</span>
        </div>
        <button
          onClick={handleDownload}
          disabled={isExporting}
          className={`px-4 py-2 rounded-lg text-white text-xs font-bold transition-colors shadow-lg ${
            isExporting
              ? 'bg-gray-600 cursor-not-allowed'
              : error
              ? 'bg-red-600 hover:bg-red-500'
              : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20'
          }`}
        >
          {isExporting ? 'GENERATING...' : error ? 'FAILED' : 'Download'}
        </button>
      </div>
    </div>
  );
});

export default ExportOption;