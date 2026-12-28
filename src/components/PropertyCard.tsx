import React from 'react';
import { ArrowUpRight, BedDouble, Bath, Car, Heart, ShieldCheck } from 'lucide-react';
import {
  calculateTotalPackage,
  formatNaira,
  PropertyListing,
} from '../types/property';
import { PropertyArtwork } from './PropertyArtwork';

interface PropertyCardProps {
  listing: PropertyListing;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelect: (listing: PropertyListing) => void;
}

const LISTING_TYPE_LABEL: Record<PropertyListing['listingType'], string> = {
  rent: 'For Rent',
  buy: 'For Sale',
  shortlet: 'Shortlet',
};

export const PropertyCard: React.FC<PropertyCardProps> = ({
  listing,
  isSaved,
  onToggleSave,
  onSelect,
}) => {
  const pkg = calculateTotalPackage(listing.fees);

  return (
    <article
      className="group bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] overflow-hidden flex flex-col transition-all duration-200 ease-out hover:-translate-y-[2px] hover:border-[#1B4332]/45 hover:shadow-[0_10px_25px_-5px_rgba(27,67,50,0.08)]"
    >
      {/* Artwork Frame */}
      <div className="relative aspect-[4/3] w-full bg-[#EBF3EC] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View details for ${listing.title}`}
        >
          <PropertyArtwork
            archetype={listing.archetype}
            variant={listing.paletteVariant}
            imageUrl={listing.imageUrl}
            altText={`${listing.title} in ${listing.district}, Abuja`}
            district={listing.district}
            refCode={listing.refCode}
            className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        </button>

        {/* Single subtle verification label */}
        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFFFF]/95 text-[#0E3727] rounded-full text-xs border border-[#C1C8C2]/80 pointer-events-none">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
          <span>Verified</span>
        </div>

        {/* Save / Bookmark button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(listing.id);
          }}
          aria-label={isSaved ? `Remove ${listing.title} from shortlist` : `Save ${listing.title} to shortlist`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full inline-flex items-center justify-center border transition-colors duration-150 cursor-pointer ${
            isSaved
              ? 'bg-[#1B4332] text-white border-[#1B4332]'
              : 'bg-[#FFFFFF]/95 text-[#414844] border-[#C1C8C2]/80 hover:text-[#1B4332]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
        </button>
      </div>

      {/* Content Body */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata line */}
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-[#414844] mb-2">
          <span>{listing.district}</span>
          <span aria-hidden="true" className="text-[#C1C8C2]">·</span>
          <span>{LISTING_TYPE_LABEL[listing.listingType]}</span>
          <span aria-hidden="true" className="text-[#C1C8C2]">·</span>
          <span className="font-mono text-[#717973]">{listing.refCode}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-display text-[20px] font-semibold leading-[26px] text-[#202B25] group-hover:text-[#1B4332] transition-colors">
            {listing.title}
          </h3>
        </button>

        <p className="text-sm text-[#414844] mt-1.5 line-clamp-1">
          {listing.addressNote}
        </p>

        {/* Transparent Naira Pricing Block */}
        <div className="mt-4 pt-3.5 border-t border-[#DDE4DE]">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[19px] font-semibold text-[#1B4332] tabular-nums">
              {formatNaira(listing.fees.basePrice)}
            </span>
            <span className="text-xs text-[#414844]">{listing.fees.unitLabel}</span>
          </div>
          <p className="text-xs text-[#414844] mt-1 tabular-nums">
            Total Package:{' '}
            <span className="font-mono font-medium text-[#202B25]">
              {formatNaira(pkg.totalPackage)}
            </span>
            {listing.fees.unitLabel === '/ yr' ? ' (yr 1 upfront)' : listing.fees.unitLabel === '/ night' ? ' incl. caution' : ' incl. fees'}
          </p>
        </div>

        {/* Specs + Action Footer */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-xs text-[#414844]">
          {listing.archetype === 'land' ? (
            <span className="font-mono text-xs text-[#202B25] tabular-nums">
              {listing.areaSqm.toLocaleString('en-NG')} m² Plot · C of O
            </span>
          ) : (
            <div className="flex items-center gap-3.5 tabular-nums">
              <span className="inline-flex items-center gap-1" title={`${listing.bedrooms} bedrooms`}>
                <BedDouble className="w-3.5 h-3.5 text-[#717973]" />
                {listing.bedrooms}
              </span>
              <span className="inline-flex items-center gap-1" title={`${listing.bathrooms} bathrooms`}>
                <Bath className="w-3.5 h-3.5 text-[#717973]" />
                {listing.bathrooms}
              </span>
              <span className="inline-flex items-center gap-1" title={`${listing.parking} parking spaces`}>
                <Car className="w-3.5 h-3.5 text-[#717973]" />
                {listing.parking}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#1B4332] hover:text-[#143326] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Inspect</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
