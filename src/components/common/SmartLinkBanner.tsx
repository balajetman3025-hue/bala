import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';

export const ADSTERRA_SMARTLINK_ID = '32572643';
export const ADSTERRA_SMARTLINK_URL = 'https://asiafilm.org/4/dd88d1cf26eb7bdea6c6b8138daf2a2c';

interface SmartLinkBannerProps {
  variant?: 'indigo' | 'emerald';
}

/**
 * Non-intrusive Adsterra SmartLink sponsored banner.
 * Opens the SmartLink in a new tab while keeping the user's app session intact.
 */
export const SmartLinkBanner: React.FC<SmartLinkBannerProps> = ({ variant = 'indigo' }) => {
  const accentStyles =
    variant === 'emerald'
      ? 'border-emerald-200/80 hover:border-emerald-400 bg-gradient-to-r from-emerald-50/70 via-white to-teal-50/70'
      : 'border-indigo-200/80 hover:border-indigo-400 bg-gradient-to-r from-indigo-50/70 via-white to-slate-50';

  const buttonStyles =
    variant === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
      : 'bg-indigo-600 hover:bg-indigo-700 text-white';

  const badgeStyles =
    variant === 'emerald'
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-indigo-100 text-indigo-700';

  return (
    <a
      href={ADSTERRA_SMARTLINK_URL}
      target="_blank"
      rel="noopener noreferrer sponsored"
      data-smartlink-id={ADSTERRA_SMARTLINK_ID}
      id={`adsterra-smartlink-${ADSTERRA_SMARTLINK_ID}`}
      className={`block w-full rounded-2xl border p-4 shadow-xs transition-all hover:shadow-md ${accentStyles}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badgeStyles}`}>
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600">
                Sponsored
              </span>
              <span className="text-xs font-semibold text-slate-500">Partner Offer</span>
            </div>
            <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
              Discover Special Deals & Exclusive Offers
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${buttonStyles}`}
        >
          <span>Explore Offer</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      </div>
    </a>
  );
};
