import React, { useEffect, useState } from 'react';
import {
  Bath,
  BedDouble,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Copy,
  Droplets,
  FileCheck2,
  Heart,
  Maximize2,
  MessageCircle,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  calculateTotalPackage,
  formatNaira,
  InspectionBooking,
  PropertyListing,
} from '../types/property';
import { PropertyArtwork } from './PropertyArtwork';

interface PropertyDrawerProps {
  listing: PropertyListing | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onConfirmBooking: (booking: InspectionBooking) => void;
}

const TIME_SLOTS = ['10:00 AM', '12:30 PM', '3:00 PM', '4:30 PM'];

export const PropertyDrawer: React.FC<PropertyDrawerProps> = ({
  listing,
  isSaved,
  onToggleSave,
  onClose,
  onConfirmBooking,
}) => {
  const [viewMode, setViewMode] = useState<'elevation' | 'blueprint' | 'map'>('elevation');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [duration, setDuration] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [formError, setFormError] = useState('');
  const [confirmed, setConfirmed] = useState<InspectionBooking | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setViewMode('elevation');
    setActivePhotoIdx(0);
    setDuration(listing?.listingType === 'shortlet' ? 2 : 1);
    setFormError('');
    setConfirmed(null);
    setCopied(false);
  }, [listing?.id, listing?.listingType]);

  useEffect(() => {
    if (!listing) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [listing, onClose]);

  if (!listing) return null;

  const pkg = calculateTotalPackage(
    listing.fees,
    listing.listingType === 'buy' ? 1 : duration,
  );

  const whatsappSummary = `Hello HavenNaija, I would like to book a Physical Inspection for ${listing.title} (${listing.refCode}) in ${listing.district}. Total Package noted: ${formatNaira(pkg.totalPackage)}.${
    fullName ? ` Name: ${fullName}.` : ''
  }${preferredDate ? ` Preferred date: ${preferredDate} at ${preferredSlot}.` : ''}`;

  const whatsappHref = `https://wa.me/2347032964052?text=${encodeURIComponent(whatsappSummary)}`;

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.replace(/\s+/g, '');

    if (cleanName.length < 2) {
      setFormError('Please enter your full name so our coordinator can address you properly.');
      return;
    }
    if (!/^[+]?[\d-]{10,15}$/.test(cleanPhone)) {
      setFormError('Please enter a valid Nigerian WhatsApp phone number (e.g. 0803 123 4567).');
      return;
    }
    if (!preferredDate) {
      setFormError('Please choose a preferred date for your Physical Inspection.');
      return;
    }

    setFormError('');
    const booking: InspectionBooking = {
      id: `INS-${Math.floor(1000 + Math.random() * 9000)}`,
      propertyRef: listing.refCode,
      propertyTitle: listing.title,
      fullName: cleanName,
      phone: phone.trim(),
      preferredDate,
      preferredSlot,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setConfirmed(booking);
    onConfirmBooking(booking);
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(whatsappSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-property-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close property details"
        onClick={onClose}
        className="fixed inset-0 bg-[#1B4332]/35 backdrop-blur-[2px] animate-backdrop-in cursor-pointer"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-[600px] h-full bg-[#FFFFFF] border-l border-[#C1C8C2] shadow-[var(--shadow-drawer)] flex flex-col animate-drawer-in overflow-hidden">
        {/* Sticky Drawer Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 h-16 border-b border-[#DDE4DE] bg-[#FFFFFF] shrink-0">
          <div className="min-w-0">
            <p className="font-mono text-xs text-[#414844] truncate">
              {listing.refCode} · Verified {listing.verifiedDate}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(listing.id)}
              aria-label={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-[8px] border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-[#FFFFFF] text-[#202B25] border-[#C1C8C2] hover:bg-[#F7F9F7]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="w-10 h-10 inline-flex items-center justify-center rounded-[8px] text-[#414844] hover:bg-[#EBF3EC] hover:text-[#1B4332] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-7">
          {/* Interactive Visual Switcher */}
          <div>
            <div className="aspect-[4/3] w-full rounded-[16px] overflow-hidden border border-[#C1C8C2] bg-[#EBF3EC]">
              <PropertyArtwork
                archetype={listing.archetype}
                variant={listing.paletteVariant}
                mode={viewMode}
                imageUrl={
                  listing.galleryImages && listing.galleryImages.length > 0
                    ? listing.galleryImages[activePhotoIdx] ?? listing.imageUrl
                    : listing.imageUrl
                }
                altText={`${listing.title} in ${listing.district}, Abuja`}
                district={listing.district}
                refCode={listing.refCode}
                mapCoords={listing.mapCoords}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#F7F9F7] border border-[#DDE4DE] rounded-[10px] w-fit">
                {(
                  [
                    { id: 'elevation', label: listing.imageUrl ? 'Property Photos' : 'Elevation View' },
                    { id: 'blueprint', label: listing.archetype === 'land' ? 'Plot Layout' : 'Floorplan Schematic' },
                    { id: 'map', label: 'AMAC District Map' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`px-3 py-1.5 text-xs rounded-[7px] transition-colors cursor-pointer whitespace-nowrap ${
                      viewMode === tab.id
                        ? 'bg-[#1B4332] text-white'
                        : 'text-[#414844] hover:text-[#1B4332]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {viewMode === 'elevation' && listing.galleryImages && listing.galleryImages.length > 1 && (
                <div className="flex items-center gap-2">
                  {listing.galleryImages.map((imgSrc, idx) => (
                    <button
                      key={imgSrc}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`View photo ${idx + 1} of ${listing.galleryImages?.length}`}
                      className={`w-12 h-9 rounded-[6px] overflow-hidden border-2 transition-colors cursor-pointer ${
                        activePhotoIdx === idx
                          ? 'border-[#1B4332]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgSrc}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Title & Core Facts */}
          <div>
            <div className="flex items-center gap-2 text-xs text-[#0E3727] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
              <span>HavenNaija Verified</span>
              <span aria-hidden="true" className="text-[#C1C8C2]">·</span>
              <span className="text-[#414844]">{listing.district}, Abuja</span>
            </div>

            <h2
              id="drawer-property-title"
              className="font-display text-[26px] sm:text-[30px] font-bold leading-[34px] text-[#202B25]"
            >
              {listing.title}
            </h2>
            <p className="text-sm text-[#414844] mt-1">{listing.addressNote}</p>

            {/* Quick Property Specs */}
            {listing.archetype === 'land' ? (
              <div className="mt-5 grid grid-cols-3 gap-3 py-4 border-y border-[#DDE4DE] text-sm">
                <div>
                  <span className="flex items-center gap-1.5 text-[#414844] text-xs mb-1">
                    <Maximize2 className="w-3.5 h-3.5" /> Plot Size
                  </span>
                  <span className="font-mono font-semibold text-[#202B25] tabular-nums">
                    {listing.areaSqm.toLocaleString('en-NG')} m²
                  </span>
                </div>
                <div>
                  <span className="text-[#414844] text-xs block mb-1">Zoning</span>
                  <span className="font-medium text-[#202B25]">Residential</span>
                </div>
                <div>
                  <span className="text-[#414844] text-xs block mb-1">Road Access</span>
                  <span className="font-medium text-[#202B25]">Tarred Corner</span>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-4 gap-3 py-4 border-y border-[#DDE4DE] text-sm">
                <div>
                  <span className="flex items-center gap-1.5 text-[#414844] text-xs mb-1">
                    <BedDouble className="w-3.5 h-3.5" /> Beds
                  </span>
                  <span className="font-mono font-semibold text-[#202B25] tabular-nums">
                    {listing.bedrooms}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-[#414844] text-xs mb-1">
                    <Bath className="w-3.5 h-3.5" /> Baths
                  </span>
                  <span className="font-mono font-semibold text-[#202B25] tabular-nums">
                    {listing.bathrooms}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-[#414844] text-xs mb-1">
                    <Car className="w-3.5 h-3.5" /> Parking
                  </span>
                  <span className="font-mono font-semibold text-[#202B25] tabular-nums">
                    {listing.parking}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-[#414844] text-xs mb-1">
                    <Maximize2 className="w-3.5 h-3.5" /> Floor
                  </span>
                  <span className="font-mono font-semibold text-[#202B25] tabular-nums">
                    {listing.areaSqm} m²
                  </span>
                </div>
              </div>
            )}

            <p className="mt-4 text-sm leading-[23px] text-[#414844]">
              {listing.description}
            </p>
          </div>

          {/* Transparent Total Package Calculator */}
          <section className="bg-[#F7F9F7] border border-[#C1C8C2] rounded-[16px] p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DDE4DE]">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#1B4332]">
                  Total Package breakdown
                </h3>
                <p className="text-xs text-[#414844] mt-0.5">
                  All statutory and upfront fees itemized before inspection.
                </p>
              </div>

              {listing.listingType === 'rent' && (
                <div className="inline-flex items-center gap-1 p-1 bg-[#EBF3EC] rounded-[8px] shrink-0">
                  {[1, 2].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setDuration(yr)}
                      className={`px-3 py-1 text-xs rounded-[6px] cursor-pointer transition-colors ${
                        duration === yr ? 'bg-[#1B4332] text-white' : 'text-[#202B25]'
                      }`}
                    >
                      {yr} Yr{yr > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              )}

              {listing.listingType === 'shortlet' && (
                <div className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] px-2 py-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDuration((d) => Math.max(1, d - 1))}
                    className="w-6 h-6 text-sm text-[#1B4332] hover:bg-[#EBF3EC] rounded cursor-pointer"
                    aria-label="Decrease nights"
                  >
                    −
                  </button>
                  <span className="font-mono text-xs text-[#202B25] tabular-nums w-16 text-center">
                    {duration} night{duration > 1 ? 's' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDuration((d) => Math.min(30, d + 1))}
                    className="w-6 h-6 text-sm text-[#1B4332] hover:bg-[#EBF3EC] rounded cursor-pointer"
                    aria-label="Increase nights"
                  >
                    +
                  </button>
                </div>
              )}
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#414844]">
                  {listing.listingType === 'buy'
                    ? 'Asking Purchase Price'
                    : listing.listingType === 'shortlet'
                    ? `Stay Rate (${duration} night${duration > 1 ? 's' : ''})`
                    : `Base Annual Rent (${duration} yr${duration > 1 ? 's' : ''})`}
                </dt>
                <dd className="font-mono text-[#202B25] tabular-nums">
                  {formatNaira(pkg.baseTotal)}
                </dd>
              </div>

              {listing.fees.agencyFeePct > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#414844]">
                    Agency Fee ({listing.fees.agencyFeePct}%)
                  </dt>
                  <dd className="font-mono text-[#202B25] tabular-nums">
                    {formatNaira(pkg.agencyFee)}
                  </dd>
                </div>
              )}

              {listing.fees.legalFeePct > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#414844]">
                    Legal Fee ({listing.fees.legalFeePct}%)
                  </dt>
                  <dd className="font-mono text-[#202B25] tabular-nums">
                    {formatNaira(pkg.legalFee)}
                  </dd>
                </div>
              )}

              {pkg.cautionFee > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#414844]">Caution Fee (refundable)</dt>
                  <dd className="font-mono text-[#202B25] tabular-nums">
                    {formatNaira(pkg.cautionFee)}
                  </dd>
                </div>
              )}

              {pkg.serviceCharge > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#414844]">
                    Estate Service Charge{listing.listingType === 'rent' && duration > 1 ? ` (${duration} yrs)` : ''}
                  </dt>
                  <dd className="font-mono text-[#202B25] tabular-nums">
                    {formatNaira(pkg.serviceCharge)}
                  </dd>
                </div>
              )}

              <div className="pt-3 mt-3 border-t border-[#C1C8C2] flex items-center justify-between gap-4">
                <dt className="font-medium text-[#1B4332]">Total Package Due</dt>
                <dd className="font-mono text-lg font-semibold text-[#1B4332] tabular-nums">
                  {formatNaira(pkg.totalPackage)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Infrastructure & Document Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#DDE4DE] text-sm">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#414844] mb-1">
                <FileCheck2 className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>Title Record</span>
              </div>
              <p className="text-[#202B25] leading-snug">{listing.titleDocument}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#414844] mb-1">
                <Zap className="w-3.5 h-3.5 text-[#735C00]" />
                <span>Power Setup</span>
              </div>
              <p className="text-[#202B25] leading-snug">{listing.powerProfile}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#414844] mb-1">
                <Droplets className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>Water Supply</span>
              </div>
              <p className="text-[#202B25] leading-snug">{listing.waterProfile}</p>
            </div>
          </div>

          {/* Verification Audit Checklist */}
          <div>
            <h3 className="font-display text-xl font-semibold text-[#202B25] mb-3">
              Verification checklist
            </h3>
            <ul className="divide-y divide-[#DDE4DE] border-t border-b border-[#DDE4DE]">
              {listing.verificationChecklist.map((item) => (
                <li key={item.label} className="py-3 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-[#202B25]">{item.label}</p>
                      <p className="text-xs text-[#414844] mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[#717973] shrink-0">
                    {item.checkedDate}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Highlights */}
          <div>
            <h3 className="font-display text-xl font-semibold text-[#202B25] mb-3">
              Key features
            </h3>
            <ul className="space-y-2 text-sm text-[#414844]">
              {listing.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span className="text-[#D4AF37] font-bold leading-5" aria-hidden="true">·</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Book Physical Inspection Form */}
          <section className="pt-6 border-t border-[#C1C8C2]">
            <h3 className="font-display text-[22px] font-semibold text-[#1B4332]">
              Book Physical Inspection
            </h3>
            <p className="text-sm text-[#414844] mt-1">
              Schedule an escorted viewing with a HavenNaija field coordinator—or send a quick WhatsApp message with this listing pre-attached.
            </p>

            {confirmed ? (
              <div className="mt-4 bg-[#CFFBE2]/55 border border-[#1B4332]/25 rounded-[12px] p-5">
                <div className="flex items-center gap-2 text-[#0E3727] font-medium mb-1">
                  <CheckCircle2 className="w-5 h-5 text-[#1B4332]" />
                  <span>Inspection request logged ({confirmed.id})</span>
                </div>
                <p className="text-sm text-[#202B25] leading-relaxed">
                  Thank you, {confirmed.fullName}. Our Abuja coordinator has reserved{' '}
                  <strong>{confirmed.preferredDate}</strong> at{' '}
                  <strong>{confirmed.preferredSlot}</strong> for{' '}
                  <span className="font-mono text-xs">{confirmed.propertyRef}</span> and will confirm on WhatsApp ({confirmed.phone}).
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-[8px] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmed(null)}
                    className="px-4 py-2.5 text-sm text-[#202B25] border border-[#C1C8C2] rounded-[8px] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    Change Slot
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="mt-4 space-y-3.5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inspect-name" className="block text-xs text-[#414844] mb-1">
                      Full Name
                    </label>
                    <input
                      id="inspect-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Amina Bello"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973]"
                    />
                  </div>
                  <div>
                    <label htmlFor="inspect-phone" className="block text-xs text-[#414844] mb-1">
                      WhatsApp Phone Number
                    </label>
                    <input
                      id="inspect-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0803 123 4567"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inspect-date" className="block text-xs text-[#414844] mb-1">
                      Preferred Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#717973] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="inspect-date"
                        type="date"
                        min={todayIso}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 pl-10 pr-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="inspect-slot" className="block text-xs text-[#414844] mb-1">
                      Preferred Time
                    </label>
                    <select
                      id="inspect-slot"
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] cursor-pointer"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/60 px-3 py-2 rounded-[8px]">
                    {formError}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors cursor-pointer"
                  >
                    Book Physical Inspection
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-[8px] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Ask a Quick Question
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-1.5 text-xs text-[#414844] hover:text-[#1B4332] pt-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#1B4332]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Inspection summary copied to clipboard' : 'Copy inspection summary for WhatsApp'}</span>
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
