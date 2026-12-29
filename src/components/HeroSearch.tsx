import React from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { DISTRICT_LIST } from '../data/properties';
import { DistrictName, ListingType } from '../types/property';
import { HeroMediaType } from '../types/siteMedia';
import { PropertyArtwork } from './PropertyArtwork';

interface HeroSearchProps {
  listingType: ListingType | 'all';
  onListingTypeChange: (value: ListingType | 'all') => void;
  selectedDistrict: DistrictName | 'all';
  onDistrictChange: (value: DistrictName | 'all') => void;
  minBeds: number;
  onMinBedsChange: (value: number) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSubmitSearch: () => void;
  verifiedCount: number;
  heroMediaType?: HeroMediaType;
  heroMediaUrl?: string;
}

const MODE_OPTIONS: { value: ListingType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Homes' },
  { value: 'rent', label: 'Rent' },
  { value: 'buy', label: 'Buy' },
  { value: 'shortlet', label: 'Shortlet' },
];

export const HeroSearch: React.FC<HeroSearchProps> = ({
  listingType,
  onListingTypeChange,
  selectedDistrict,
  onDistrictChange,
  minBeds,
  onMinBedsChange,
  searchQuery,
  onSearchQueryChange,
  onSubmitSearch,
  verifiedCount,
  heroMediaType = 'none',
  heroMediaUrl = '',
}) => {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch();
  };

  const hasBackdrop = heroMediaType !== 'none' && Boolean(heroMediaUrl);

  return (
    <section id="top" className="relative bg-[#FFFFFF] border-b border-[#DDE4DE] overflow-hidden">
      {/* Optional admin-uploaded Hero background image or video behind the headline writing */}
      {hasBackdrop && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none">
          {heroMediaType === 'video' ? (
            <video
              key={heroMediaUrl}
              src={heroMediaUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={heroMediaUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
          {/* Crisp light contrast scrim so Forest Green headline stays legible while media shows clearly */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/92 via-[#FFFFFF]/75 to-[#FFFFFF]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-[#FFFFFF]/25" />
        </div>
      )}

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* 2-Column Editorial Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm text-[#414844] mb-4 tracking-[0.01em]">
              Abuja AMAC <span aria-hidden="true" className="mx-2 text-[#C1C8C2]">·</span> Verified Homes, Zero Stress
            </p>

            <h1 className="font-display font-bold text-[#1B4332] text-[34px] leading-[42px] sm:text-[44px] sm:leading-[52px] lg:text-[52px] lg:leading-[60px] tracking-[-0.02em] max-w-2xl">
              Verified Abuja homes, with every naira disclosed upfront.
            </h1>

            <p className="mt-5 text-base sm:text-[17px] leading-[26px] text-[#414844] max-w-[60ch]">
              Every property passes our title deed search and on-site inspection before you see it.
              Compare full Total Package costs—Agency, Legal, Caution, and Service Charge—and book
              a Physical Inspection directly on WhatsApp.
            </p>

            {/* Primary Search Card resting directly in Hero */}
            <form
              onSubmit={handleFormSubmit}
              className="mt-8 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[16px] p-4 sm:p-5"
            >
              {/* Segmented Listing Mode Tabs */}
              <div
                role="tablist"
                aria-label="Listing category"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EBF3EC] rounded-[10px] mb-4"
              >
                {MODE_OPTIONS.map((opt) => {
                  const active = listingType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onListingTypeChange(opt.value)}
                      className={`px-3.5 py-2 text-xs sm:text-sm rounded-[8px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#1B4332] text-white'
                          : 'text-[#202B25] hover:bg-[#DDE4DE]/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Filter Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label htmlFor="hero-search" className="sr-only">
                    Search street, estate, or reference ID
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#717973] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="hero-search"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onSearchQueryChange(e.target.value)}
                      placeholder="Street, estate, or ref ID..."
                      className="w-full h-11 pl-10 pr-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973] focus:border-[#1B4332] transition-colors"
                    />
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="hero-district" className="sr-only">
                    Abuja District
                  </label>
                  <select
                    id="hero-district"
                    value={selectedDistrict}
                    onChange={(e) => onDistrictChange(e.target.value as DistrictName | 'all')}
                    className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] focus:border-[#1B4332] transition-colors cursor-pointer"
                  >
                    <option value="all">All AMAC Districts</option>
                    {DISTRICT_LIST.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="hero-beds" className="sr-only">
                    Minimum Bedrooms
                  </label>
                  <select
                    id="hero-beds"
                    value={minBeds}
                    onChange={(e) => onMinBedsChange(Number(e.target.value))}
                    className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] focus:border-[#1B4332] transition-colors cursor-pointer"
                  >
                    <option value={0}>Any Beds</option>
                    <option value={2}>2+ Beds</option>
                    <option value={3}>3+ Beds</option>
                    <option value={4}>4+ Beds</option>
                    <option value={5}>5+ Beds</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#414844]">
                  Showing <span className="font-mono font-medium text-[#1B4332] tabular-nums">{verifiedCount}</span> verified Abuja listings ready for Physical Inspection.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search Properties
                </button>
              </div>
            </form>
          </div>

          {/* Right Architectural Showcase Column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[280px] rounded-[16px] overflow-hidden border border-[#C1C8C2] bg-[#EBF3EC] flex flex-col">
              <div className="flex-1 min-h-[260px]">
                <PropertyArtwork
                  archetype="villa"
                  variant="sand"
                  imageUrl="/assets/aistudio/image_1_1e5fbb14.png"
                  altText="Diplomatic 5-bedroom detached villa in Maitama, Abuja"
                  district="Maitama"
                  refCode="HN-ABJ-0418"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Clean bottom architectural caption panel */}
              <div className="bg-[#FFFFFF] border-t border-[#DDE4DE] px-5 py-4 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#0E3727] mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                    <span>Featured Verified Mandate</span>
                  </div>
                  <p className="font-display text-lg font-semibold text-[#202B25] leading-snug">
                    Maitama &amp; Wuse II Collection
                  </p>
                  <p className="text-xs text-[#414844] mt-0.5">
                    C of O checked · On-site utility &amp; access road audit
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#414844]">From</p>
                  <p className="font-mono text-sm font-semibold text-[#1B4332] tabular-nums">
                    ₦1.8M / yr
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Proof Strip below Hero Split */}
        <div className="mt-10 pt-8 border-t border-[#DDE4DE] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-mono text-2xl sm:text-[26px] font-semibold text-[#1B4332] tabular-nums">
              100%
            </p>
            <p className="text-sm text-[#414844] mt-1">
              Title &amp; physical inspection before listing
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-[26px] font-semibold text-[#1B4332] tabular-nums">
              ₦0
            </p>
            <p className="text-sm text-[#414844] mt-1">
              Hidden fees added at the inspection gate
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-[26px] font-semibold text-[#1B4332] tabular-nums">
              8
            </p>
            <p className="text-sm text-[#414844] mt-1">
              AMAC Abuja districts actively covered
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-[26px] font-semibold text-[#1B4332] tabular-nums">
              &lt; 2 hrs
            </p>
            <p className="text-sm text-[#414844] mt-1">
              Typical WhatsApp inspection response
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
