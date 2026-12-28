import React, { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { DISTRICT_LIST } from '../data/properties';
import { DistrictName, ListingType, PropertyRequest } from '../types/property';

interface RequestFormSectionProps {
  onSubmitRequest: (req: PropertyRequest) => void;
  savedRequests: PropertyRequest[];
}

export const RequestFormSection: React.FC<RequestFormSectionProps> = ({
  onSubmitRequest,
  savedRequests,
}) => {
  const [listingType, setListingType] = useState<ListingType>('rent');
  const [district, setDistrict] = useState<DistrictName | 'Any AMAC District'>('Wuse II');
  const [bedrooms, setBedrooms] = useState('3 Bedrooms');
  const [maxBudget, setMaxBudget] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [latestRequest, setLatestRequest] = useState<PropertyRequest | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^[+]?[\d-]{10,15}$/.test(cleanPhone)) {
      setError('Please provide a valid WhatsApp phone number.');
      return;
    }
    if (!maxBudget.trim()) {
      setError('Please specify your approximate maximum budget in Naira.');
      return;
    }

    setError('');
    const req: PropertyRequest = {
      id: `REQ-ABJ-${Math.floor(1000 + Math.random() * 9000)}`,
      listingType,
      district,
      bedrooms,
      maxBudget: maxBudget.trim(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      submittedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    onSubmitRequest(req);
    setLatestRequest(req);
    setMaxBudget('');
    setNotes('');
  };

  return (
    <section
      id="request"
      className="bg-[#FFFFFF] border-t border-[#DDE4DE] py-14 lg:py-20"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Editorial Left Column */}
          <div className="lg:col-span-5">
            <p className="text-xs text-[#414844] mb-2">
              Property sourcing <span aria-hidden="true" className="mx-1.5 text-[#C1C8C2]">·</span> Private brief
            </p>
            <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-[34px] sm:leading-[44px] tracking-[-0.015em] text-[#1B4332]">
              Didn&rsquo;t find the exact home you need?
            </h2>
            <p className="mt-4 text-base text-[#414844] leading-[25px]">
              Share your target district, bedroom count, and Naira Total Package budget. Our AMAC field team actively sources off-market verified mandates matching your brief within 72 hours.
            </p>

            <div className="mt-8 pt-6 border-t border-[#DDE4DE] space-y-3 text-sm text-[#414844]">
              <p>
                <span className="font-medium text-[#202B25]">Direct Abuja Desk:</span>{' '}
                Plot 48, Aminu Kano Crescent, Wuse II, AMAC
              </p>
              <p>
                <span className="font-medium text-[#202B25]">Inspection Hours:</span>{' '}
                Monday – Saturday, 9:00 AM – 5:30 PM WAT
              </p>
            </div>

            {savedRequests.length > 0 && (
              <div className="mt-8 pt-6 border-t border-[#DDE4DE]">
                <p className="text-xs text-[#414844] mb-2.5">
                  Your submitted briefs ({savedRequests.length})
                </p>
                <ul className="space-y-2">
                  {savedRequests.slice(0, 3).map((item) => (
                    <li
                      key={item.id}
                      className="text-xs text-[#202B25] flex items-center justify-between gap-3 py-2 border-b border-[#DDE4DE]/60"
                    >
                      <span className="truncate">
                        <span className="font-mono text-[#1B4332] mr-2">{item.id}</span>
                        {item.bedrooms} · {item.district}
                      </span>
                      <span className="text-[#717973] shrink-0">{item.submittedAt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Form Surface */}
          <div className="lg:col-span-7 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[16px] p-6 sm:p-8">
            {latestRequest ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <CheckCircle2 className="w-6 h-6" />
                  <h3 className="font-display text-2xl font-semibold">
                    Property request received
                  </h3>
                </div>
                <p className="text-sm text-[#414844] leading-relaxed">
                  Reference <span className="font-mono font-semibold text-[#1B4332]">{latestRequest.id}</span> has been logged for{' '}
                  <strong>{latestRequest.bedrooms}</strong> in <strong>{latestRequest.district}</strong> ({latestRequest.maxBudget} budget). Our coordinator will message{' '}
                  <strong>{latestRequest.phone}</strong> on WhatsApp once verified matches are ready.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`https://wa.me/2348090000412?text=${encodeURIComponent(
                      `Hello HavenNaija, following up on my property brief ${latestRequest.id}: ${latestRequest.bedrooms} in ${latestRequest.district} (${latestRequest.listingType}) budget ${latestRequest.maxBudget}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-[8px] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message Coordinator on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setLatestRequest(null)}
                    className="px-5 py-2.5 text-sm text-[#202B25] bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] hover:bg-[#EBF3EC] transition-colors cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="req-type" className="block text-xs text-[#414844] mb-1.5">
                      I am looking to
                    </label>
                    <select
                      id="req-type"
                      value={listingType}
                      onChange={(e) => setListingType(e.target.value as ListingType)}
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] cursor-pointer"
                    >
                      <option value="rent">Rent a Home</option>
                      <option value="buy">Buy a Property</option>
                      <option value="shortlet">Book a Shortlet</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="req-district" className="block text-xs text-[#414844] mb-1.5">
                      Preferred Abuja District
                    </label>
                    <select
                      id="req-district"
                      value={district}
                      onChange={(e) =>
                        setDistrict(e.target.value as DistrictName | 'Any AMAC District')
                      }
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] cursor-pointer"
                    >
                      <option value="Any AMAC District">Any AMAC District</option>
                      {DISTRICT_LIST.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="req-beds" className="block text-xs text-[#414844] mb-1.5">
                      Bedrooms
                    </label>
                    <select
                      id="req-beds"
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] cursor-pointer"
                    >
                      <option>1–2 Bedrooms</option>
                      <option>3 Bedrooms</option>
                      <option>4 Bedrooms</option>
                      <option>5+ Bedrooms</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="req-budget" className="block text-xs text-[#414844] mb-1.5">
                      Max Total Package Budget (₦)
                    </label>
                    <input
                      id="req-budget"
                      type="text"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                      placeholder="e.g. ₦4,500,000 / yr"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="req-name" className="block text-xs text-[#414844] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ibrahim Musa"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973]"
                    />
                  </div>

                  <div>
                    <label htmlFor="req-phone" className="block text-xs text-[#414844] mb-1.5">
                      WhatsApp Phone Number
                    </label>
                    <input
                      id="req-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0809 555 0192"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="req-notes" className="block text-xs text-[#414844] mb-1.5">
                    Specific Preferences (optional)
                  </label>
                  <textarea
                    id="req-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Power backup priority, gated estate, move-in timeline, parking needs..."
                    className="w-full p-3.5 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[12px] text-sm text-[#202B25] placeholder:text-[#717973] resize-y"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/60 px-3 py-2 rounded-[8px]">
                    {error}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-7 h-11 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors cursor-pointer"
                  >
                    Submit Property Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
