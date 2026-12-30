import React from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { DISTRICT_LIST } from '../data/properties';
import { DistrictName, ListingType } from '../types/property';
import { HeroMediaType } from '../types/siteMedia';
import { PropertyArtwork } from './PropertyArtwork';
import { ResolvedVideo } from './ResolvedVideo';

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
            <ResolvedVideo
              videoUrl={heroMediaUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src={heroMediaUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[center_22%]"
            />
          )}
          {/* Top and bottom contrast scrims protect headline and lower row while keeping the center wide open */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFFFF]/88 via-[#FFFFFF]/12 to-[#FFFFFF]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-[#FFFFFF]/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/55 via-transparent to-transparent" />
        </div>
      )}

      <div
        className={`relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between ${
          hasBackdrop
            ? 'pt-5 pb-6 sm:pt-6 sm:pb-7 lg:pt-7 lg:pb-8 min-h-[430px] sm:min-h-[500px] lg:min-h-[560px]'
            : 'pt-7 pb-8 lg:pt-10 lg:pb-10'
        }`}
      >
        {/* Upper Copy Block — positioned higher up with tighter spacing to leave center image unobstructed */}
        <div className="max-w-2xl">
          <p className="text-xs sm:text-[13px] text-[#202B25] mb-1.5 tracking-[0.01em] font-medium">
            Abuja AMAC <span aria-hidden="true" className="mx-1.5 text-[#717973]">·</span> Verified Homes, Zero Stress
          </p>

          <h1 className="font-display font-bold text-[#1B4332] text-[26px] leading-[32px] sm:text-[34px] sm:leading-[40px] lg:text-[42px] lg:leading-[48px] tracking-[-0.02em] text-balance">
            Verified Abuja homes, with every naira disclosed upfront.
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm leading-[20px] sm:leading-[22px] text-[#202B25]/90 max-w-[54ch]">
            Every property passes our title deed search and on-site inspection before you see it.
            Compare full Total Package costs and book a Physical Inspection directly on WhatsApp.
          </p>
        </div>

        {/* Open breathing room keeping the center of the hero photo/video clear */}
        <div className={hasBackdrop ? 'flex-1 min-h-[110px] sm:min-h-[150px] lg:min-h-[200px]' : 'h-6 sm:h-8'} />

        {/* Same-Line Compact Row: Property Search Widget (left) + Featured Property Card (right) */}
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_210px] md:grid-cols-[minmax(0,1fr)_232px] lg:grid-cols-[minmax(0,1fr)_292px] gap-2.5 lg:gap-3 items-stretch">
          {/* Compact Property Search Widget */}
          <form
            onSubmit={handleFormSubmit}
            className="min-w-0 bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#C1C8C2] rounded-[12px] p-2.5 sm:p-2.5 lg:p-3 flex flex-col justify-between"
          >
            {/* Filter Tabs & Inline Count on one compact row */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <div
                role="tablist"
                aria-label="Listing category"
                className="inline-flex items-center gap-0.5 p-0.5 bg-[#EBF3EC] rounded-[8px] overflow-x-auto max-w-full"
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
                      className={`px-2 lg:px-2.5 py-1 text-[11px] lg:text-xs font-medium rounded-[6px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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

              <p className="hidden md:block text-[11px] text-[#414844] whitespace-nowrap shrink-0">
                <span className="font-mono font-semibold text-[#1B4332] tabular-nums">{verifiedCount}</span>{' '}
                <span className="lg:hidden">verified</span>
                <span className="hidden lg:inline">verified listings</span>
              </p>
            </div>

            {/* Compact Single-Line Search Inputs + Submit Button */}
            <div className="grid grid-cols-2 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.78fr)_auto] gap-1.5 lg:gap-2">
              <div className="col-span-2 md:col-span-1 min-w-0">
                <label htmlFor="hero-search" className="sr-only">
                  Search street, estate, or reference ID
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#717973] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    placeholder="Street, estate, or ref ID..."
                    className="w-full h-9 pl-7 pr-2 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-[11px] lg:text-xs text-[#202B25] placeholder:text-[#717973] focus:bg-[#FFFFFF] focus:border-[#1B4332] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="hero-district" className="sr-only">
                  Abuja District
                </label>
                <select
                  id="hero-district"
                  value={selectedDistrict}
                  onChange={(e) => onDistrictChange(e.target.value as DistrictName | 'all')}
                  className="w-full h-9 px-2 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-[11px] lg:text-xs text-[#202B25] focus:bg-[#FFFFFF] focus:border-[#1B4332] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="all">All Districts</option>
                  {DISTRICT_LIST.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="hero-beds" className="sr-only">
                  Minimum Bedrooms
                </label>
                <select
                  id="hero-beds"
                  value={minBeds}
                  onChange={(e) => onMinBedsChange(Number(e.target.value))}
                  className="w-full h-9 px-1.5 lg:px-2 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-[11px] lg:text-xs text-[#202B25] focus:bg-[#FFFFFF] focus:border-[#1B4332] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value={0}>Any Beds</option>
                  <option value={2}>2+ Beds</option>
                  <option value={3}>3+ Beds</option>
                  <option value={4}>4+ Beds</option>
                  <option value={5}>5+ Beds</option>
                </select>
              </div>

              <button
                type="submit"
                className="col-span-2 md:col-span-1 h-9 inline-flex items-center justify-center px-2.5 lg:px-4 text-[11px] lg:text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search Properties
              </button>
            </div>

            <p className="md:hidden text-[11px] text-[#414844] mt-1.5">
              Showing <span className="font-mono font-semibold text-[#1B4332] tabular-nums">{verifiedCount}</span> verified Abuja listings.
            </p>
          </form>

          {/* Compact Featured Property Card — flush on the right side of the Search Bar */}
          <div className="min-w-0 bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#C1C8C2] rounded-[12px] p-2 lg:p-2.5 flex items-center gap-2 lg:gap-2.5">
            <div className="w-[64px] sm:w-[68px] lg:w-[88px] self-stretch min-h-[68px] rounded-[8px] overflow-hidden bg-[#EBF3EC] shrink-0">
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

            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-1 text-[10px] lg:text-[11px] text-[#0E3727] font-medium">
                <ShieldCheck className="w-3 h-3 text-[#1B4332] shrink-0" />
                <span className="truncate">Featured Mandate</span>
              </div>
              <p className="font-display text-[13px] lg:text-[15px] font-semibold text-[#202B25] leading-snug truncate mt-0.5">
                Maitama &amp; Wuse II
              </p>
              <p className="text-[10px] lg:text-[11px] text-[#414844] truncate">
                C of O · Audited
              </p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-[10px] lg:text-[11px] text-[#717973]">From</span>
                <span className="font-mono text-[11px] lg:text-xs font-semibold text-[#1B4332] tabular-nums whitespace-nowrap">
                  ₦1.8M / yr
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Full-Width Proof Strip below Hero Row */}
        <div className="mt-4 pt-3.5 border-t border-[#DDE4DE]/90 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold text-[#1B4332] tabular-nums leading-tight">
              100%
            </p>
            <p className="text-xs text-[#414844] mt-0.5">
              Title &amp; physical inspection before listing
            </p>
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold text-[#1B4332] tabular-nums leading-tight">
              ₦0
            </p>
            <p className="text-xs text-[#414844] mt-0.5">
              Hidden fees added at the inspection gate
            </p>
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold text-[#1B4332] tabular-nums leading-tight">
              8
            </p>
            <p className="text-xs text-[#414844] mt-0.5">
              AMAC Abuja districts actively covered
            </p>
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold text-[#1B4332] tabular-nums leading-tight">
              &lt; 2 hrs
            </p>
            <p className="text-xs text-[#414844] mt-0.5">
              Typical WhatsApp inspection response
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
