export type ListingType = 'rent' | 'buy' | 'shortlet';

export type DistrictName =
  | 'Wuse II'
  | 'Maitama'
  | 'Guzape'
  | 'Gwarinpa'
  | 'Jabi'
  | 'Katampe'
  | 'Lugbe'
  | 'Lokogoma';

export type PropertyArchetype =
  | 'duplex'
  | 'terrace'
  | 'apartment'
  | 'villa'
  | 'penthouse'
  | 'bungalow'
  | 'land';

export interface FeeBreakdown {
  basePrice: number;
  unitLabel: '/ yr' | 'total' | '/ night';
  agencyFeePct: number;
  legalFeePct: number;
  cautionFee: number;
  serviceCharge: number;
}

export interface VerificationItem {
  label: string;
  detail: string;
  checkedDate: string;
}

export interface PropertyListing {
  id: string;
  refCode: string;
  title: string;
  district: DistrictName;
  addressNote: string;
  listingType: ListingType;
  propertyType: string;
  archetype: PropertyArchetype;
  imageUrl?: string;
  galleryImages?: string[];
  bedrooms: number;
  bathrooms: number;
  parking: number;
  areaSqm: number;
  featured: boolean;
  verifiedDate: string;
  titleDocument: string;
  powerProfile: string;
  waterProfile: string;
  fees: FeeBreakdown;
  highlights: string[];
  description: string;
  verificationChecklist: VerificationItem[];
  mapCoords: { x: number; y: number };
  paletteVariant: 'sage' | 'sand' | 'pine' | 'stone' | 'gold-tint' | 'mist';
}

export interface DistrictGuide {
  name: DistrictName;
  tagline: string;
  typicalRent: string;
  commuteNote: string;
  bestFor: string;
  listingCountLabel: string;
  spanWide?: boolean;
}

export interface PropertyRequest {
  id: string;
  listingType: ListingType;
  district: DistrictName | 'Any AMAC District';
  bedrooms: string;
  maxBudget: string;
  fullName: string;
  phone: string;
  notes: string;
  submittedAt: string;
}

export interface InspectionBooking {
  id: string;
  propertyRef: string;
  propertyTitle: string;
  fullName: string;
  phone: string;
  preferredDate: string;
  preferredSlot: string;
  createdAt: string;
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function calculateTotalPackage(
  fees: FeeBreakdown,
  yearsMultiplier = 1,
): {
  baseTotal: number;
  agencyFee: number;
  legalFee: number;
  cautionFee: number;
  serviceCharge: number;
  totalPackage: number;
} {
  const baseTotal = fees.basePrice * yearsMultiplier;
  const agencyFee = (fees.basePrice * fees.agencyFeePct) / 100;
  const legalFee = (fees.basePrice * fees.legalFeePct) / 100;
  const cautionFee = fees.cautionFee;
  const serviceCharge = fees.serviceCharge * (fees.unitLabel === '/ yr' ? yearsMultiplier : 1);
  return {
    baseTotal,
    agencyFee,
    legalFee,
    cautionFee,
    serviceCharge,
    totalPackage: baseTotal + agencyFee + legalFee + cautionFee + serviceCharge,
  };
}
