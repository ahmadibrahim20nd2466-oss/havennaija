import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HAVEN_LOGO_SRC } from './SplashScreen';

interface NavbarProps {
  onBookInspectionClick: () => void;
  onOpenAdmin: () => void;
  hasMusic: boolean;
  isMusicPlaying: boolean;
  musicTitle: string;
  onToggleMusic: () => void;
}

const NAV_LINKS = [
  { label: 'Listings', href: '#listings' },
  { label: 'Neighborhoods', href: '#neighborhoods' },
  { label: 'Verification', href: '#verification' },
  { label: 'Request Home', href: '#request' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onBookInspectionClick,
  onOpenAdmin,
  hasMusic,
  isMusicPlaying,
  musicTitle,
  onToggleMusic,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const musicLabel = hasMusic
    ? isMusicPlaying
      ? `Pause background music: ${musicTitle}`
      : `Play background music: ${musicTitle}`
    : 'Background music (upload a track in Admin Portal)';

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#C1C8C2]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[78px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Uploaded HavenNaija logo (includes name & tagline) */}
        <a
          href="#top"
          aria-label="HavenNaija — Verified Homes, Zero Stress"
          className="inline-flex items-center shrink-0 py-1"
        >
          <img
            src={HAVEN_LOGO_SRC}
            alt="HavenNaija — Verified Homes, Zero Stress"
            className="h-12 sm:h-14 w-auto object-contain mix-blend-multiply select-none"
          />
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm text-[#414844]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 hover:text-[#1B4332] relative py-1 transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D4AF37] hover:after:w-full after:transition-all after:duration-150"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="whitespace-nowrap shrink-0 text-[#1B4332] hover:text-[#143326] relative py-1 transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D4AF37] hover:after:w-full after:transition-all after:duration-150 cursor-pointer"
          >
            Admin Login
          </button>
        </nav>

        {/* Zone 3: Compact booming music icon + primary action + mobile menu trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            data-music-toggle="true"
            onClick={onToggleMusic}
            aria-label={musicLabel}
            aria-pressed={isMusicPlaying}
            title={musicLabel}
            className={`relative inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors duration-150 shrink-0 cursor-pointer ${
              isMusicPlaying
                ? 'bg-[#1B4332] border-[#1B4332] text-[#D4AF37]'
                : hasMusic
                ? 'bg-[#EBF3EC] border-[#1B4332]/30 text-[#1B4332] hover:bg-[#DDE4DE]'
                : 'bg-[#F7F9F7] border-[#C1C8C2] text-[#717973] hover:text-[#1B4332] hover:border-[#1B4332]/40'
            }`}
          >
            {isMusicPlaying && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-[#D4AF37] eq-pulse-ring pointer-events-none"
              />
            )}
            <span className="inline-flex items-end justify-center gap-[2px] h-4 w-4" aria-hidden="true">
              <span
                className={`w-[2.5px] h-full rounded-[1px] eq-bar ${
                  isMusicPlaying ? 'bg-[#D4AF37] eq-bar-playing-1' : 'bg-current'
                }`}
              />
              <span
                className={`w-[2.5px] h-full rounded-[1px] eq-bar ${
                  isMusicPlaying ? 'bg-[#D4AF37] eq-bar-playing-2' : 'bg-current'
                }`}
              />
              <span
                className={`w-[2.5px] h-full rounded-[1px] eq-bar ${
                  isMusicPlaying ? 'bg-[#D4AF37] eq-bar-playing-3' : 'bg-current'
                }`}
              />
              <span
                className={`w-[2.5px] h-full rounded-[1px] eq-bar ${
                  isMusicPlaying ? 'bg-[#D4AF37] eq-bar-playing-4' : 'bg-current'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={onBookInspectionClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Inspection
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[8px] text-[#1B4332] hover:bg-[#EBF3EC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FFFFFF] border-b border-[#C1C8C2] px-4 py-4 space-y-1 animate-reveal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-3 px-2 text-base text-[#202B25] hover:bg-[#F7F9F7] rounded-[8px] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="block w-full text-left py-3 px-2 text-base font-medium text-[#1B4332] hover:bg-[#F7F9F7] rounded-[8px] transition-colors cursor-pointer"
          >
            Admin Login
          </button>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookInspectionClick();
              }}
              className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors cursor-pointer"
            >
              Book Physical Inspection
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
