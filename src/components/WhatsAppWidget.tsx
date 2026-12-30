import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { HAVEN_LOGO_SRC } from './SplashScreen';

const WHATSAPP_NUMBER = '2347032964052';
const WHATSAPP_DISPLAY = '+234 (0) 703 296 4052';
const DEFAULT_MESSAGE =
  'Hello HavenNaija, I would like assistance finding a verified property in Abuja or booking a Physical Inspection.';

export const WhatsAppWidget: React.FC = () => {
  const [open, setOpen] = useState(false);

  const chatHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <div className="flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="dialog"
          aria-label="HavenNaija WhatsApp support"
          className="w-[290px] sm:w-[310px] bg-[#FFFFFF] border border-[#C1C8C2] rounded-[14px] overflow-hidden shadow-[var(--shadow-card-hover)] animate-reveal"
        >
          {/* Header */}
          <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 shrink-0">
                <img
                  src={HAVEN_LOGO_SRC}
                  alt=""
                  className="w-full h-full object-contain select-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#22C55E] ring-2 ring-[#1B4332]"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold leading-tight truncate">
                  HavenNaija Desk
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#CFFBE2] leading-tight mt-0.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] shrink-0" />
                  <span>Online · Replies quickly</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp widget"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-[#F7F9F7] space-y-3">
            <div className="bg-[#FFFFFF] border border-[#DDE4DE] rounded-[10px] p-3 text-xs text-[#202B25] leading-relaxed">
              Hello! Need help verifying a property in Abuja (AMAC) or scheduling a Physical Inspection? Send us a message directly on WhatsApp.
            </div>

            <a
              href={chatHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-[8px] transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Start WhatsApp Chat</span>
            </a>

            <p className="text-center font-mono text-[11px] text-[#717973] tabular-nums">
              {WHATSAPP_DISPLAY}
            </p>
          </div>
        </div>
      )}

      {/* Floating WhatsApp trigger icon with online status indicator */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close WhatsApp chat widget' : 'Chat with HavenNaija on WhatsApp — Online'}
        aria-expanded={open}
        className="group relative inline-flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2 rounded-full"
      >
        <span className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white inline-flex items-center justify-center shadow-[0_8px_24px_rgba(27,67,50,0.28)] transition-transform duration-150 group-hover:scale-105">
          {open ? (
            <X className="w-6 h-6" />
          ) : (
            <svg
              viewBox="0 0 32 32"
              className="w-7 h-7 fill-current"
              aria-hidden="true"
            >
              <path d="M16.01 3C8.84 3 3.01 8.83 3.01 16c0 2.29.6 4.53 1.74 6.51L3 29l6.68-1.75A12.94 12.94 0 0 0 16.01 29C23.18 29 29 23.17 29 16S23.18 3 16.01 3Zm0 23.62c-1.99 0-3.94-.54-5.65-1.55l-.4-.24-3.97 1.04 1.06-3.87-.26-.41A10.58 10.58 0 0 1 5.4 16c0-5.85 4.76-10.62 10.62-10.62 5.85 0 10.61 4.77 10.61 10.62 0 5.85-4.76 10.62-10.62 10.62Zm5.82-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.42 4.79.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37Z" />
            </svg>
          )}

          {/* Crisp green online dot indicator */}
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 flex h-3.5 w-3.5"
          >
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#22C55E] ring-2 ring-white" />
          </span>
        </span>
      </button>
    </div>
  );
};
