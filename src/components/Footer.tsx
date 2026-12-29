import React from 'react';
import { HAVEN_LOGO_SRC } from './SplashScreen';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  return (
    <footer className="bg-[#1B4332] text-[#FFFFFF]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-5">
            <a
              href="#top"
              aria-label="HavenNaija — Verified Homes, Zero Stress"
              className="inline-flex items-center bg-[#FFFFFF] rounded-[12px] px-4 py-2.5"
            >
              <img
                src={HAVEN_LOGO_SRC}
                alt="HavenNaija — Verified Homes, Zero Stress"
                className="h-14 sm:h-16 w-auto object-contain select-none"
              />
            </a>
            <p className="text-sm text-white/75 mt-4 max-w-sm leading-relaxed">
              A trust-first Nigerian real estate marketplace built for transparent pricing, verified titles, and calm Physical Inspections—starting in Abuja (AMAC).
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-[#D4AF37] font-medium mb-3">Marketplace</p>
            <a href="#listings" className="block text-white/80 hover:text-white transition-colors">
              Verified Listings
            </a>
            <a href="#neighborhoods" className="block text-white/80 hover:text-white transition-colors">
              Abuja Neighborhoods
            </a>
            <a href="#verification" className="block text-white/80 hover:text-white transition-colors">
              Verification Standard
            </a>
            <a href="#request" className="block text-white/80 hover:text-white transition-colors">
              Submit Property Request
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="block text-[#D4AF37] hover:text-white transition-colors cursor-pointer"
            >
              Admin Login
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-[#D4AF37] font-medium mb-3">Abuja AMAC Desk</p>
            <p className="text-white/80">Plot 48, Aminu Kano Crescent, Wuse II, Abuja</p>
            <p className="text-white/80 font-mono text-xs">+234 (0) 809 000 0412</p>
            <p className="text-white/80">inspections@havennaija.example</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white/65">
          <p>© {new Date().getFullYear()} HavenNaija Property Marketplace. Abuja, Nigeria.</p>
          <p>Sample architectural previews and benchmark AMAC pricing displayed.</p>
        </div>
      </div>
    </footer>
  );
};
