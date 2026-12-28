import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DISTRICT_GUIDES } from '../data/properties';
import { DistrictName } from '../types/property';

interface NeighborhoodsSectionProps {
  onSelectDistrict: (district: DistrictName) => void;
}

export const NeighborhoodsSection: React.FC<NeighborhoodsSectionProps> = ({
  onSelectDistrict,
}) => {
  return (
    <section
      id="neighborhoods"
      className="bg-[#FFFFFF] border-y border-[#DDE4DE] py-14 lg:py-20"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <p className="text-xs text-[#414844] mb-2">
              Abuja AMAC guide <span aria-hidden="true" className="mx-1.5 text-[#C1C8C2]">·</span> Live district benchmarks
            </p>
            <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-[34px] sm:leading-[44px] tracking-[-0.015em] text-[#1B4332]">
              Explore verified neighborhoods across Abuja
            </h2>
          </div>
          <p className="text-sm text-[#414844] max-w-sm">
            Select any district to filter available verified homes and compare typical annual rent ranges.
          </p>
        </div>

        {/* Asymmetric editorial grid (2 + 1 rhythm on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {DISTRICT_GUIDES.map((district) => (
            <button
              key={district.name}
              type="button"
              onClick={() => onSelectDistrict(district.name)}
              className={`group text-left bg-[#F7F9F7] border border-[#C1C8C2] rounded-[16px] p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[2px] hover:border-[#1B4332] hover:bg-[#FFFFFF] hover:shadow-[0_10px_25px_-5px_rgba(27,67,50,0.08)] cursor-pointer ${
                district.spanWide ? 'lg:col-span-2' : 'lg:col-span-1'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[24px] font-semibold text-[#1B4332] leading-tight">
                    {district.name}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-[#717973] shrink-0 mt-1 transition-all duration-150 group-hover:text-[#1B4332] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <p className="text-xs text-[#735C00] mt-1">{district.listingCountLabel}</p>
                <p className="text-sm text-[#414844] mt-3 leading-[22px]">
                  {district.tagline}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#DDE4DE] space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs text-[#414844]">Typical rent</span>
                  <span className="font-mono text-sm font-semibold text-[#202B25] tabular-nums">
                    {district.typicalRent}
                  </span>
                </div>
                <p className="text-xs text-[#717973]">
                  {district.commuteNote} · {district.bestFor}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
