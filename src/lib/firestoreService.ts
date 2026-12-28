import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  DistrictName,
  InspectionBooking,
  ListingType,
  PropertyArchetype,
  PropertyListing,
  PropertyRequest,
} from '../types/property';
import { db, handleFirestoreError, INITIAL_ADMIN_EMAIL, OperationType } from './firebase';

export type InspectionStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type RequestStatus = 'new' | 'sourcing' | 'matched' | 'closed';

export interface FirestoreInspection extends InspectionBooking {
  bookingCode: string;
  status: InspectionStatus;
}

export interface FirestoreRequest extends PropertyRequest {
  requestCode: string;
  status: RequestStatus;
}

export interface NewListingInput {
  refCode: string;
  title: string;
  district: DistrictName;
  addressNote: string;
  listingType: ListingType;
  propertyType: string;
  archetype: PropertyArchetype;
  imageUrl?: string;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  areaSqm: number;
  featured: boolean;
  titleDocument: string;
  powerProfile: string;
  waterProfile: string;
  description: string;
  basePrice: number;
  unitLabel: '/ yr' | 'total' | '/ night';
  agencyFeePct: number;
  legalFeePct: number;
  cautionFee: number;
  serviceCharge: number;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
}

function clampStr(raw: string, maxLen: number): string {
  return raw.trim().slice(0, maxLen);
}

export async function checkIsAdminUser(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === INITIAL_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// -----------------------------------------------------------------------------
// Listings (Public read, Admin write)
// -----------------------------------------------------------------------------
export async function fetchListingsFromFirestore(): Promise<PropertyListing[]> {
  const path = 'listings';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const district = (d.district as DistrictName) || 'Wuse II';
      const archetype = (d.archetype as PropertyArchetype) || 'duplex';
      const refCode = String(d.refCode || docSnap.id);
      return {
        id: docSnap.id,
        refCode,
        title: String(d.title || ''),
        district,
        addressNote: String(d.addressNote || ''),
        listingType: (d.listingType as ListingType) || 'rent',
        propertyType: String(d.propertyType || 'Residence'),
        archetype,
        imageUrl: typeof d.imageUrl === 'string' && d.imageUrl ? d.imageUrl : undefined,
        galleryImages: typeof d.imageUrl === 'string' && d.imageUrl ? [d.imageUrl] : undefined,
        bedrooms: Number(d.bedrooms ?? 0),
        bathrooms: Number(d.bathrooms ?? 0),
        parking: Number(d.parking ?? 0),
        areaSqm: Number(d.areaSqm ?? 0),
        featured: Boolean(d.featured),
        verifiedDate: String(d.verifiedDate || 'Verified'),
        titleDocument: String(d.titleDocument || 'Verified Title'),
        powerProfile: String(d.powerProfile || 'Standard Grid + Backup'),
        waterProfile: String(d.waterProfile || 'Estate Borehole'),
        description: String(d.description || ''),
        fees: {
          basePrice: Number(d.basePrice ?? 0),
          unitLabel: (d.unitLabel as '/ yr' | 'total' | '/ night') || '/ yr',
          agencyFeePct: Number(d.agencyFeePct ?? 10),
          legalFeePct: Number(d.legalFeePct ?? 10),
          cautionFee: Number(d.cautionFee ?? 0),
          serviceCharge: Number(d.serviceCharge ?? 0),
        },
        highlights: [
          `Title verified: ${String(d.titleDocument || 'Confirmed record')}`,
          `Power setup: ${String(d.powerProfile || 'Verified on-site')}`,
          `Water supply: ${String(d.waterProfile || 'Verified on-site')}`,
          'Upfront Total Package breakdown published prior to inspection',
        ],
        verificationChecklist: [
          { label: 'Title Deed & AGIS Search', detail: String(d.titleDocument || 'Verified record'), checkedDate: String(d.verifiedDate || '') },
          { label: 'Physical Inspection Completed', detail: 'On-site inspection cleared by HavenNaija', checkedDate: String(d.verifiedDate || '') },
          { label: 'Owner Identity Verified', detail: 'Direct mandate signed prior to listing', checkedDate: String(d.verifiedDate || '') },
          { label: 'Utility & Fee Audit', detail: 'Transparent Total Package pricing verified', checkedDate: String(d.verifiedDate || '') },
        ],
        mapCoords: { x: 50, y: 42 },
        paletteVariant: 'sage',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createListingInFirestore(input: NewListingInput, adminUid: string): Promise<string> {
  const docId = sanitizeId(input.refCode.toLowerCase());
  const path = `listings/${docId}`;
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const payload: Record<string, unknown> = {
    refCode: sanitizeId(input.refCode.toUpperCase()).slice(0, 32),
    title: clampStr(input.title, 120),
    district: input.district,
    addressNote: clampStr(input.addressNote, 200),
    listingType: input.listingType,
    propertyType: clampStr(input.propertyType, 60),
    archetype: input.archetype,
    bedrooms: Math.max(0, Math.min(30, Number(input.bedrooms) || 0)),
    bathrooms: Math.max(0, Math.min(30, Number(input.bathrooms) || 0)),
    parking: Math.max(0, Math.min(50, Number(input.parking) || 0)),
    areaSqm: Math.max(0, Math.min(100000, Number(input.areaSqm) || 0)),
    featured: Boolean(input.featured),
    verifiedDate: clampStr(todayLabel, 40),
    titleDocument: clampStr(input.titleDocument || 'FCDA C of O', 120),
    powerProfile: clampStr(input.powerProfile || 'Grid + Backup', 120),
    waterProfile: clampStr(input.waterProfile || 'Treated Borehole', 120),
    description: clampStr(input.description, 1200),
    basePrice: Math.max(1, Number(input.basePrice) || 1),
    unitLabel: input.unitLabel,
    agencyFeePct: Math.max(0, Math.min(20, Number(input.agencyFeePct) || 0)),
    legalFeePct: Math.max(0, Math.min(20, Number(input.legalFeePct) || 0)),
    cautionFee: Math.max(0, Number(input.cautionFee) || 0),
    serviceCharge: Math.max(0, Number(input.serviceCharge) || 0),
    createdBy: adminUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const trimmedImg = input.imageUrl?.trim() ?? '';
  if (trimmedImg && (trimmedImg.startsWith('/') || trimmedImg.startsWith('https://'))) {
    payload.imageUrl = trimmedImg.slice(0, 500);
  }

  try {
    await setDoc(doc(db, 'listings', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleListingFeatured(listingId: string, featured: boolean): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await updateDoc(doc(db, 'listings', listingId), {
      featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteListingFromFirestore(listingId: string): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await deleteDoc(doc(db, 'listings', listingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Inspections (Public create-only, Admin read/update/delete)
// -----------------------------------------------------------------------------
export async function submitInspectionToFirestore(booking: InspectionBooking): Promise<void> {
  const docId = sanitizeId(booking.id);
  const path = `inspections/${docId}`;
  try {
    await setDoc(doc(db, 'inspections', docId), {
      bookingCode: sanitizeId(booking.id).slice(0, 32),
      propertyRef: sanitizeId(booking.propertyRef).slice(0, 32),
      propertyTitle: clampStr(booking.propertyTitle, 120),
      fullName: clampStr(booking.fullName, 100),
      phone: clampStr(booking.phone, 20),
      preferredDate: clampStr(booking.preferredDate, 20),
      preferredSlot: booking.preferredSlot,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInspectionsAdmin(): Promise<FirestoreInspection[]> {
  const path = 'inspections';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const createdAtStr =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? d.createdAt.toDate().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : 'Recent';
      return {
        id: docSnap.id,
        bookingCode: String(d.bookingCode || docSnap.id),
        propertyRef: String(d.propertyRef || ''),
        propertyTitle: String(d.propertyTitle || ''),
        fullName: String(d.fullName || ''),
        phone: String(d.phone || ''),
        preferredDate: String(d.preferredDate || ''),
        preferredSlot: String(d.preferredSlot || ''),
        status: (d.status as InspectionStatus) || 'pending',
        createdAt: createdAtStr,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInspectionStatus(id: string, status: InspectionStatus): Promise<void> {
  const path = `inspections/${id}`;
  try {
    await updateDoc(doc(db, 'inspections', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInspectionAdmin(id: string): Promise<void> {
  const path = `inspections/${id}`;
  try {
    await deleteDoc(doc(db, 'inspections', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Property Requests (Public create-only, Admin read/update/delete)
// -----------------------------------------------------------------------------
export async function submitRequestToFirestore(req: PropertyRequest): Promise<void> {
  const docId = sanitizeId(req.id);
  const path = `requests/${docId}`;
  try {
    await setDoc(doc(db, 'requests', docId), {
      requestCode: sanitizeId(req.id).slice(0, 32),
      listingType: req.listingType,
      district: req.district,
      bedrooms: clampStr(req.bedrooms, 30),
      maxBudget: clampStr(req.maxBudget, 50),
      fullName: clampStr(req.fullName, 100),
      phone: clampStr(req.phone, 20),
      notes: clampStr(req.notes, 600),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchRequestsAdmin(): Promise<FirestoreRequest[]> {
  const path = 'requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const createdAtStr =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? d.createdAt.toDate().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : 'Recent';
      return {
        id: docSnap.id,
        requestCode: String(d.requestCode || docSnap.id),
        listingType: (d.listingType as ListingType) || 'rent',
        district: (d.district as DistrictName | 'Any AMAC District') || 'Any AMAC District',
        bedrooms: String(d.bedrooms || ''),
        maxBudget: String(d.maxBudget || ''),
        fullName: String(d.fullName || ''),
        phone: String(d.phone || ''),
        notes: String(d.notes || ''),
        status: (d.status as RequestStatus) || 'new',
        submittedAt: createdAtStr,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateRequestStatus(id: string, status: RequestStatus): Promise<void> {
  const path = `requests/${id}`;
  try {
    await updateDoc(doc(db, 'requests', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRequestAdmin(id: string): Promise<void> {
  const path = `requests/${id}`;
  try {
    await deleteDoc(doc(db, 'requests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
