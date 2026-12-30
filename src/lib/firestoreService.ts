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
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  DistrictName,
  InspectionBooking,
  ListingType,
  PropertyArchetype,
  PropertyListing,
  PropertyRequest,
} from '../types/property';
import {
  DEFAULT_SITE_MEDIA,
  HeroMediaType,
  JobClip,
  SiteMediaConfig,
} from '../types/siteMedia';
import { db, handleFirestoreError, INITIAL_ADMIN_EMAIL, OperationType, storage } from './firebase';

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
    if (isOfflineOrUnavailableError(error)) {
      return [];
    }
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

  const trimmedImg = sanitizeSafeImageUrl(input.imageUrl ?? '', 250000);
  if (trimmedImg) {
    payload.imageUrl = trimmedImg;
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

// -----------------------------------------------------------------------------
// Property Image Upload (Firebase Storage + client-side compression)
// -----------------------------------------------------------------------------
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

async function compressImageToJpeg(file: File, maxWidth = 1400, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetWidth = Math.max(1, Math.round(img.width * scale));
      const targetHeight = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not initialize image processor.'));
        return;
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Could not compress image.'));
            return;
          }
          resolve(blob);
        },
        'image/jpeg',
        quality,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

let storageBucketAvailableCache: boolean | null = null;

async function checkStorageBucketAvailable(): Promise<boolean> {
  if (storageBucketAvailableCache !== null) return storageBucketAvailableCache;
  const bucket = storage.app.options.storageBucket;
  if (!bucket) {
    storageBucketAvailableCache = false;
    return false;
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(
      `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o?maxResults=1`,
      { method: 'GET', signal: controller.signal },
    );
    // 200 or 403 means bucket exists; 404 means Firebase Storage is not initialized yet.
    const exists = res.status !== 404;
    if (res.status === 404 || res.status === 200 || res.status === 403) {
      storageBucketAvailableCache = exists;
    }
    return exists;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

async function compressImageToDataUrl(
  file: File,
  maxWidth: number,
  initialQuality: number,
  maxChars: number,
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not read the selected image file.'));
    el.src = objectUrl;
  }).finally(() => {
    URL.revokeObjectURL(objectUrl);
  });

  const widthSteps = [maxWidth, Math.round(maxWidth * 0.8), 640, 480, 360];
  const qualitySteps = [initialQuality, 0.72, 0.62, 0.52, 0.42];
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image processor.');
  }

  for (let i = 0; i < widthSteps.length; i++) {
    const capWidth = widthSteps[i];
    const scale = img.width > capWidth ? capWidth / img.width : 1;
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(img, 0, 0, w, h);

    for (const q of qualitySteps) {
      const dataUrl = canvas.toDataURL('image/jpeg', q);
      if (dataUrl.length <= maxChars) {
        return dataUrl;
      }
    }
  }

  throw new Error('Image is too complex to optimize. Please choose a smaller JPG or PNG photo.');
}

function isStorageFallbackError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code).toLowerCase()
      : '';
  return (
    code.includes('bucket-not-found') ||
    code.includes('unauthorized') ||
    code.includes('unauthenticated') ||
    code.includes('unknown') ||
    code.includes('retry-limit-exceeded') ||
    msg.includes('storage/') ||
    msg.includes('not found') ||
    msg.includes('404')
  );
}

export async function uploadPropertyImage(
  file: File,
  refCode: string,
  index = 0,
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image file.');
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Each image must be smaller than 10 MB.');
  }

  const bucketReady = await checkStorageBucketAvailable();
  if (bucketReady) {
    try {
      const safeRef = sanitizeId(refCode.toLowerCase()) || 'property';
      const compressed = await compressImageToJpeg(file);
      const storagePath = `listings/${safeRef}/${Date.now()}_${index}.jpg`;
      const storageRef = ref(storage, storagePath);

      await uploadBytes(storageRef, compressed, {
        contentType: 'image/jpeg',
        cacheControl: 'public,max-age=31536000',
      });

      const downloadUrl = await getDownloadURL(storageRef);
      if (downloadUrl.length <= 500) {
        return downloadUrl;
      }
    } catch (error) {
      if (!isStorageFallbackError(error)) {
        throw error;
      }
    }
  }

  // Seamless fallback: compress image tightly and save straight in Firestore
  return compressImageToDataUrl(file, 960, 0.78, 240000);
}

// -----------------------------------------------------------------------------
// Site Media (Hero backdrop, Background music, 3 Core Leaders) & Job Clips
// -----------------------------------------------------------------------------
export type SiteAssetFolder = 'hero' | 'music' | 'leaders' | 'jobClips';

const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/ogg',
  'audio/aac',
  'audio/webm',
]);

function isOfflineOrUnavailableError(error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code?: unknown }).code).toLowerCase();
    if (code === 'unavailable' || code === 'deadline-exceeded') {
      return true;
    }
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes('client is offline') ||
    msg.includes('unavailable') ||
    msg.includes('could not reach') ||
    msg.includes('operation could not be completed')
  );
}

function sanitizeSafeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed.slice(0, 500);
  }
  return '';
}

function sanitizeSafeImageUrl(raw: string, maxLen: number): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed.slice(0, 500);
  }
  if (
    trimmed.length >= 23 &&
    trimmed.length <= maxLen &&
    (trimmed.startsWith('data:image/jpeg;base64,') || trimmed.startsWith('data:image/webp;base64,'))
  ) {
    return trimmed;
  }
  return '';
}

function inferExtension(file: File, fallback: string): string {
  const parts = file.name.split('.');
  if (parts.length > 1) {
    const ext = parts[parts.length - 1].toLowerCase().replace(/[^a-z0-9]/g, '');
    if (ext && ext.length <= 5) return ext;
  }
  return fallback;
}

export async function uploadSiteAsset(
  file: File,
  folder: SiteAssetFolder,
  nameHint = 'asset',
): Promise<string> {
  const safeHint = sanitizeId(nameHint.toLowerCase()) || folder;
  let uploadBlob: Blob = file;
  let contentType = file.type || 'application/octet-stream';
  let ext = inferExtension(file, 'bin');
  const isImageAsset =
    folder === 'leaders' || (folder === 'hero' && ALLOWED_IMAGE_TYPES.has(file.type));

  if (folder === 'leaders') {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error('Please upload a JPG, PNG, or WebP portrait image.');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('Portrait image must be smaller than 10 MB.');
    }
    uploadBlob = await compressImageToJpeg(file, 900, 0.85);
    contentType = 'image/jpeg';
    ext = 'jpg';
  } else if (folder === 'hero') {
    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);
    if (!isImage && !isVideo) {
      throw new Error('Hero background must be JPG, PNG, WebP, MP4, WebM, or MOV.');
    }
    if (isImage) {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('Hero image must be smaller than 10 MB.');
      }
      uploadBlob = await compressImageToJpeg(file, 1600, 0.82);
      contentType = 'image/jpeg';
      ext = 'jpg';
    } else if (file.size > 50 * 1024 * 1024) {
      throw new Error('Hero video must be smaller than 50 MB.');
    }
  } else if (folder === 'music') {
    if (!ALLOWED_AUDIO_TYPES.has(file.type) && !/\.(mp3|wav|m4a|ogg|aac)$/i.test(file.name)) {
      throw new Error('Please upload an MP3, WAV, M4A, OGG, or AAC audio file.');
    }
    if (file.size > 20 * 1024 * 1024) {
      throw new Error('Audio track must be smaller than 20 MB.');
    }
    if (!file.type) {
      contentType = 'audio/mpeg';
    }
    ext = inferExtension(file, 'mp3');
  } else if (folder === 'jobClips') {
    if (!ALLOWED_VIDEO_TYPES.has(file.type) && !/\.(mp4|webm|mov)$/i.test(file.name)) {
      throw new Error('Please upload an MP4, WebM, or MOV video clip.');
    }
    if (file.size > 60 * 1024 * 1024) {
      throw new Error('Job-done video clip must be smaller than 60 MB.');
    }
    if (!file.type) {
      contentType = 'video/mp4';
    }
    ext = inferExtension(file, 'mp4');
  }

  const bucketReady = await checkStorageBucketAvailable();
  if (bucketReady) {
    try {
      const storagePath = `${folder}/${Date.now()}_${safeHint}.${ext}`;
      const storageRef = ref(storage, storagePath);

      await uploadBytes(storageRef, uploadBlob, {
        contentType,
        cacheControl: 'public,max-age=31536000',
      });

      const downloadUrl = await getDownloadURL(storageRef);
      if (downloadUrl.length <= 500) {
        return downloadUrl;
      }
    } catch (error) {
      if (!isImageAsset || !isStorageFallbackError(error)) {
        throw error;
      }
    }
  }

  // Seamless fallback for images when Firebase Storage isn't enabled yet:
  // compress tightly to JPEG data URL and save directly inside Firestore!
  if (isImageAsset) {
    const maxChars = folder === 'leaders' ? 155000 : 240000;
    const maxWidth = folder === 'leaders' ? 640 : 1200;
    return compressImageToDataUrl(file, maxWidth, 0.78, maxChars);
  }

  throw new Error(
    'Firebase Storage is not enabled on this project yet. Open Firebase Console → Build → Storage → Get Started (and paste storage.rules) to upload video/audio files, or paste a direct https:// link.',
  );
}

export async function fetchSiteMedia(): Promise<SiteMediaConfig> {
  const path = 'siteConfig/media';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'media'));
    if (!snap.exists()) return DEFAULT_SITE_MEDIA;
    const d = snap.data();
    const heroMediaType: HeroMediaType =
      d.heroMediaType === 'image' || d.heroMediaType === 'video' ? d.heroMediaType : 'none';
    const heroUrl =
      typeof d.heroMediaUrl === 'string'
        ? heroMediaType === 'image'
          ? sanitizeSafeImageUrl(d.heroMediaUrl, 250000)
          : sanitizeSafeUrl(d.heroMediaUrl)
        : '';
    return {
      heroMediaType: heroUrl ? heroMediaType : 'none',
      heroMediaUrl: heroUrl,
      musicTitle:
        typeof d.musicTitle === 'string' && d.musicTitle.trim()
          ? d.musicTitle.trim().slice(0, 80)
          : DEFAULT_SITE_MEDIA.musicTitle,
      musicUrl: typeof d.musicUrl === 'string' ? sanitizeSafeUrl(d.musicUrl) : '',
      leaders: [
        {
          id: 1,
          name:
            typeof d.leader1Name === 'string' && d.leader1Name.trim()
              ? d.leader1Name.trim()
              : DEFAULT_SITE_MEDIA.leaders[0].name,
          role:
            typeof d.leader1Role === 'string' && d.leader1Role.trim()
              ? d.leader1Role.trim()
              : DEFAULT_SITE_MEDIA.leaders[0].role,
          imageUrl:
            typeof d.leader1Image === 'string' ? sanitizeSafeImageUrl(d.leader1Image, 160000) : '',
        },
        {
          id: 2,
          name:
            typeof d.leader2Name === 'string' && d.leader2Name.trim()
              ? d.leader2Name.trim()
              : DEFAULT_SITE_MEDIA.leaders[1].name,
          role:
            typeof d.leader2Role === 'string' && d.leader2Role.trim()
              ? d.leader2Role.trim()
              : DEFAULT_SITE_MEDIA.leaders[1].role,
          imageUrl:
            typeof d.leader2Image === 'string' ? sanitizeSafeImageUrl(d.leader2Image, 160000) : '',
        },
        {
          id: 3,
          name:
            typeof d.leader3Name === 'string' && d.leader3Name.trim()
              ? d.leader3Name.trim()
              : DEFAULT_SITE_MEDIA.leaders[2].name,
          role:
            typeof d.leader3Role === 'string' && d.leader3Role.trim()
              ? d.leader3Role.trim()
              : DEFAULT_SITE_MEDIA.leaders[2].role,
          imageUrl:
            typeof d.leader3Image === 'string' ? sanitizeSafeImageUrl(d.leader3Image, 160000) : '',
        },
      ],
    };
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      return DEFAULT_SITE_MEDIA;
    }
    return DEFAULT_SITE_MEDIA;
  }
}

export async function saveSiteMedia(config: SiteMediaConfig, adminUid: string): Promise<void> {
  const path = 'siteConfig/media';
  const [l1, l2, l3] = config.leaders;
  const resolvedHeroType: HeroMediaType = config.heroMediaUrl
    ? config.heroMediaType === 'video'
      ? 'video'
      : 'image'
    : 'none';
  const heroUrl =
    resolvedHeroType === 'image'
      ? sanitizeSafeImageUrl(config.heroMediaUrl, 250000)
      : sanitizeSafeUrl(config.heroMediaUrl);
  const payload = {
    heroMediaType: heroUrl ? resolvedHeroType : 'none',
    heroMediaUrl: heroUrl,
    musicTitle: clampStr(config.musicTitle || 'HavenNaija Audio', 80),
    musicUrl: sanitizeSafeUrl(config.musicUrl),
    leader1Name: clampStr(l1.name, 80),
    leader1Role: clampStr(l1.role, 80),
    leader1Image: sanitizeSafeImageUrl(l1.imageUrl, 160000),
    leader2Name: clampStr(l2.name, 80),
    leader2Role: clampStr(l2.role, 80),
    leader2Image: sanitizeSafeImageUrl(l2.imageUrl, 160000),
    leader3Name: clampStr(l3.name, 80),
    leader3Role: clampStr(l3.role, 80),
    leader3Image: sanitizeSafeImageUrl(l3.imageUrl, 160000),
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'siteConfig', 'media'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface NewJobClipInput {
  title: string;
  district: DistrictName;
  videoUrl: string;
  completionNote: string;
}

export async function fetchJobClips(): Promise<JobClip[]> {
  const path = 'jobClips';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(24));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        title: String(d.title || ''),
        district: (d.district as DistrictName) || 'Wuse II',
        videoUrl: typeof d.videoUrl === 'string' ? sanitizeSafeUrl(d.videoUrl) : '',
        completionNote: String(d.completionNote || ''),
        completedDate: String(d.completedDate || 'Completed'),
      };
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      return [];
    }
    return [];
  }
}

export async function createJobClip(input: NewJobClipInput, adminUid: string): Promise<string> {
  const docId = `clip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `jobClips/${docId}`;
  const safeVideo = sanitizeSafeUrl(input.videoUrl);
  if (!safeVideo || safeVideo.length < 5) {
    throw new Error('Please provide a valid https:// video URL or upload a video file.');
  }
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  try {
    await setDoc(doc(db, 'jobClips', docId), {
      title: clampStr(input.title, 120),
      district: input.district,
      videoUrl: safeVideo,
      completionNote: clampStr(input.completionNote, 300),
      completedDate: clampStr(todayLabel, 40),
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteJobClip(id: string, videoUrl?: string): Promise<void> {
  const path = `jobClips/${id}`;
  try {
    await deleteDoc(doc(db, 'jobClips', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  if (videoUrl && videoUrl.startsWith('/siteVideos/')) {
    await deleteFirestoreVideo(videoUrl);
  }
}

// -----------------------------------------------------------------------------
// Background Music Upload (Firebase Storage with Firestore Chunk Fallback)
// -----------------------------------------------------------------------------
const MUSIC_CHUNK_CHARS = 400000;
const MAX_MUSIC_CHUNKS = 25; // ~7.5 MB binary MP3/audio max in Firestore fallback
const MAX_FIRESTORE_AUDIO_BYTES = 7 * 1024 * 1024;
const MUSIC_CACHE_NAME = 'havennaija-music-v1';
const MUSIC_CACHE_PREFIX = 'https://havennaija.cache/siteMusic/';

async function readCachedMusicBlob(trackId: string): Promise<Blob | null> {
  if (!trackId || typeof window === 'undefined' || !('caches' in window)) {
    return null;
  }
  try {
    const cache = await window.caches.open(MUSIC_CACHE_NAME);
    const match = await cache.match(`${MUSIC_CACHE_PREFIX}${trackId}`);
    if (!match) return null;
    const blob = await match.blob();
    return blob.size > 0 ? blob : null;
  } catch {
    return null;
  }
}

async function writeCachedMusicBlob(trackId: string, blob: Blob, mimeType: string): Promise<void> {
  if (!trackId || typeof window === 'undefined' || !('caches' in window)) {
    return;
  }
  try {
    const cache = await window.caches.open(MUSIC_CACHE_NAME);
    const cacheUrl = `${MUSIC_CACHE_PREFIX}${trackId}`;
    const existingKeys = await cache.keys();
    await Promise.all(
      existingKeys
        .filter((req) => req.url !== cacheUrl)
        .map((req) => cache.delete(req)),
    );
    await cache.put(
      cacheUrl,
      new Response(blob, {
        headers: {
          'Content-Type': mimeType || 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000',
        },
      }),
    );
  } catch {
    // Cache API may be unavailable in restricted iframes or private mode; ignore gracefully.
  }
}

function uint8ToBase64(bytes: Uint8Array): string {
  const step = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += step) {
    const slice = bytes.subarray(i, i + step);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  const binary = atob(b64);
  const len = binary.length;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function inferAudioMimeType(file: File): string {
  if (file.type && file.type.startsWith('audio/')) {
    return file.type.slice(0, 60);
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.m4a')) return 'audio/mp4';
  if (lower.endsWith('.ogg')) return 'audio/ogg';
  if (lower.endsWith('.aac')) return 'audio/aac';
  return 'audio/mpeg';
}

export async function uploadMusicTrack(
  file: File,
  title: string,
  adminUid: string,
  onProgress?: (label: string) => void,
): Promise<string> {
  if (!ALLOWED_AUDIO_TYPES.has(file.type) && !/\.(mp3|wav|m4a|ogg|aac)$/i.test(file.name)) {
    throw new Error('Please upload an MP3, WAV, M4A, OGG, or AAC audio file.');
  }

  // Try Firebase Storage first if the bucket exists
  const bucketReady = await checkStorageBucketAvailable();
  if (bucketReady) {
    try {
      onProgress?.('Uploading audio to cloud storage…');
      const ext = inferExtension(file, 'mp3');
      const storagePath = `music/${Date.now()}_site-music.${ext}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file, {
        contentType: inferAudioMimeType(file),
        cacheControl: 'public,max-age=31536000',
      });
      const downloadUrl = await getDownloadURL(storageRef);
      if (downloadUrl.length <= 500) {
        return downloadUrl;
      }
    } catch (error) {
      if (!isStorageFallbackError(error)) {
        throw error;
      }
    }
  }

  // Seamless fallback: save audio in Firestore chunks so background music works immediately
  if (file.size > MAX_FIRESTORE_AUDIO_BYTES) {
    throw new Error(
      'Audio file is larger than 7 MB. Please use a shorter/smaller MP3 (under 7 MB), paste a direct https:// audio link, or enable Firebase Storage.',
    );
  }

  const buffer = await file.arrayBuffer();
  const base64 = uint8ToBase64(new Uint8Array(buffer));
  const chunkCount = Math.ceil(base64.length / MUSIC_CHUNK_CHARS);
  if (chunkCount < 1 || chunkCount > MAX_MUSIC_CHUNKS) {
    throw new Error('Audio file is too large for database storage. Please upload an MP3 under 7 MB.');
  }

  const trackId = `track_${Date.now().toString(36)}`;
  const mimeType = inferAudioMimeType(file);
  const safeTitle = clampStr(title || file.name.replace(/\.[^/.]+$/, '') || 'HavenNaija Audio', 80);

  for (let i = 0; i < chunkCount; i++) {
    onProgress?.(`Saving audio to cloud (${i + 1}/${chunkCount})…`);
    const slice = base64.slice(i * MUSIC_CHUNK_CHARS, (i + 1) * MUSIC_CHUNK_CHARS);
    try {
      await setDoc(doc(db, 'siteMusic', `chunk_${i}`), {
        type: 'chunk',
        trackId,
        index: i,
        data: slice,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `siteMusic/chunk_${i}`);
    }
  }

  onProgress?.('Finalizing audio track…');
  try {
    await setDoc(doc(db, 'siteMusic', 'manifest'), {
      type: 'manifest',
      trackId,
      mimeType,
      chunkCount,
      title: safeTitle,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteMusic/manifest');
  }

  // Warm the local audio cache immediately so subsequent playback is instantaneous
  void writeCachedMusicBlob(trackId, new Blob([buffer], { type: mimeType }), mimeType);

  return `/siteMusic/${trackId}`;
}

export async function resolveMusicPlayableUrl(
  musicUrl: string,
): Promise<{ src: string; isBlob: boolean }> {
  const trimmed = musicUrl.trim();
  if (!trimmed) return { src: '', isBlob: false };
  if (!trimmed.startsWith('/siteMusic/')) {
    return { src: trimmed, isBlob: false };
  }

  const expectedTrackId = trimmed.replace('/siteMusic/', '').trim();

  // Check local Cache API first for near-instant startup during the 3s splash
  if (expectedTrackId) {
    const cachedBlob = await readCachedMusicBlob(expectedTrackId);
    if (cachedBlob) {
      return { src: URL.createObjectURL(cachedBlob), isBlob: true };
    }
  }

  try {
    const manifestSnap = await getDoc(doc(db, 'siteMusic', 'manifest'));
    if (!manifestSnap.exists()) return { src: '', isBlob: false };
    const manifest = manifestSnap.data();
    const trackId = String(manifest.trackId || '');
    const chunkCount = Number(manifest.chunkCount || 0);
    const mimeType =
      typeof manifest.mimeType === 'string' && manifest.mimeType.startsWith('audio/')
        ? manifest.mimeType
        : 'audio/mpeg';
    if (!trackId || (expectedTrackId && trackId !== expectedTrackId) || chunkCount < 1 || chunkCount > MAX_MUSIC_CHUNKS) {
      return { src: '', isBlob: false };
    }

    const chunkPromises = Array.from({ length: chunkCount }, (_, i) =>
      getDoc(doc(db, 'siteMusic', `chunk_${i}`)),
    );
    const snaps = await Promise.all(chunkPromises);
    let combined = '';
    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      if (!snap.exists()) return { src: '', isBlob: false };
      const d = snap.data();
      if (d.trackId !== trackId || typeof d.data !== 'string') {
        return { src: '', isBlob: false };
      }
      combined += d.data;
    }

    const bytes = base64ToUint8(combined);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
    void writeCachedMusicBlob(trackId, blob, mimeType);
    return { src: URL.createObjectURL(blob), isBlob: true };
  } catch {
    return { src: '', isBlob: false };
  }
}

// -----------------------------------------------------------------------------
// Video Upload (Firebase Storage with Firestore Chunk Fallback)
// -----------------------------------------------------------------------------
const VIDEO_CHUNK_CHARS = 400000;
const MAX_VIDEO_CHUNKS = 60; // Matches firestore.rules cap (~18 MB max binary)
const MAX_FIRESTORE_VIDEO_BYTES = 12 * 1024 * 1024; // Keep upload snappy (~42 chunks max)
const VIDEO_CACHE_NAME = 'havennaija-video-v1';
const VIDEO_CACHE_PREFIX = 'https://havennaija.cache/siteVideos/';

function inferVideoMimeType(file: File): string {
  if (file.type && file.type.startsWith('video/')) {
    return file.type.slice(0, 60);
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

async function readCachedVideoBlob(videoId: string): Promise<Blob | null> {
  if (!videoId || typeof window === 'undefined' || !('caches' in window)) {
    return null;
  }
  try {
    const cache = await window.caches.open(VIDEO_CACHE_NAME);
    const match = await cache.match(`${VIDEO_CACHE_PREFIX}${videoId}`);
    if (!match) return null;
    const blob = await match.blob();
    return blob.size > 0 ? blob : null;
  } catch {
    return null;
  }
}

async function writeCachedVideoBlob(videoId: string, blob: Blob, mimeType: string): Promise<void> {
  if (!videoId || typeof window === 'undefined' || !('caches' in window)) {
    return;
  }
  try {
    const cache = await window.caches.open(VIDEO_CACHE_NAME);
    await cache.put(
      `${VIDEO_CACHE_PREFIX}${videoId}`,
      new Response(blob, {
        headers: {
          'Content-Type': mimeType || 'video/mp4',
          'Cache-Control': 'public, max-age=31536000',
        },
      }),
    );
  } catch {
    // Cache API may be unavailable in private mode or quota-limited browsers; ignore gracefully.
  }
}

async function removeCachedVideoBlob(videoId: string): Promise<void> {
  if (!videoId || typeof window === 'undefined' || !('caches' in window)) {
    return;
  }
  try {
    const cache = await window.caches.open(VIDEO_CACHE_NAME);
    await cache.delete(`${VIDEO_CACHE_PREFIX}${videoId}`);
  } catch {
    // Ignore cache deletion errors
  }
}

export async function uploadVideoFile(
  file: File,
  folder: 'hero' | 'jobClips',
  title: string,
  adminUid: string,
  onProgress?: (label: string) => void,
): Promise<string> {
  if (!ALLOWED_VIDEO_TYPES.has(file.type) && !/\.(mp4|webm|mov)$/i.test(file.name)) {
    throw new Error('Please upload an MP4, WebM, or MOV video file.');
  }

  const mimeType = inferVideoMimeType(file);
  const ext = inferExtension(file, 'mp4');
  const safeHint = sanitizeId(title.toLowerCase()) || folder;

  // Try Firebase Storage first if the bucket exists
  const bucketReady = await checkStorageBucketAvailable();
  if (bucketReady) {
    try {
      onProgress?.('Uploading video to cloud storage…');
      const storagePath = `${folder}/${Date.now()}_${safeHint}.${ext}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file, {
        contentType: mimeType,
        cacheControl: 'public,max-age=31536000',
      });
      const downloadUrl = await getDownloadURL(storageRef);
      if (downloadUrl.length <= 500) {
        return downloadUrl;
      }
    } catch (error) {
      if (!isStorageFallbackError(error)) {
        throw error;
      }
    }
  }

  // Seamless fallback: save video directly in Firestore chunks so uploads work without Storage setup
  if (file.size > MAX_FIRESTORE_VIDEO_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `This video is ${sizeMb} MB. Please trim or compress it to under 12 MB (short MP4/WebM clip), or paste a direct https:// video link.`,
    );
  }

  onProgress?.('Preparing video for cloud upload…');
  const buffer = await file.arrayBuffer();
  const base64 = uint8ToBase64(new Uint8Array(buffer));
  const chunkCount = Math.ceil(base64.length / VIDEO_CHUNK_CHARS);
  if (chunkCount < 1 || chunkCount > MAX_VIDEO_CHUNKS) {
    throw new Error('Video is too large for database storage. Please upload a clip under 12 MB.');
  }

  const videoId = `vid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const safeTitle = clampStr(title || file.name.replace(/\.[^/.]+$/, '') || 'HavenNaija Video', 120);

  // Upload chunks in small parallel batches of 3 for fast, reliable progress
  let uploaded = 0;
  const BATCH_SIZE = 3;
  for (let start = 0; start < chunkCount; start += BATCH_SIZE) {
    const end = Math.min(chunkCount, start + BATCH_SIZE);
    const batchPromises: Promise<void>[] = [];
    for (let i = start; i < end; i++) {
      const slice = base64.slice(i * VIDEO_CHUNK_CHARS, (i + 1) * VIDEO_CHUNK_CHARS);
      batchPromises.push(
        setDoc(doc(db, 'siteVideos', videoId, 'chunks', `chunk_${i}`), {
          type: 'chunk',
          videoId,
          index: i,
          data: slice,
          updatedBy: adminUid,
          updatedAt: serverTimestamp(),
        }).then(() => {
          uploaded += 1;
          onProgress?.(`Saving video to cloud (${uploaded}/${chunkCount})…`);
        }),
      );
    }
    try {
      await Promise.all(batchPromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `siteVideos/${videoId}/chunks`);
    }
  }

  onProgress?.('Finalizing video…');
  try {
    await setDoc(doc(db, 'siteVideos', videoId), {
      type: 'manifest',
      videoId,
      mimeType,
      chunkCount,
      title: safeTitle,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `siteVideos/${videoId}`);
  }

  void writeCachedVideoBlob(videoId, new Blob([buffer], { type: mimeType }), mimeType);
  return `/siteVideos/${videoId}`;
}

export async function resolveVideoPlayableUrl(
  videoUrl: string,
): Promise<{ src: string; isBlob: boolean }> {
  const trimmed = videoUrl.trim();
  if (!trimmed) return { src: '', isBlob: false };
  if (!trimmed.startsWith('/siteVideos/')) {
    return { src: trimmed, isBlob: false };
  }

  const videoId = trimmed.replace('/siteVideos/', '').trim();
  if (!videoId) return { src: '', isBlob: false };

  const cachedBlob = await readCachedVideoBlob(videoId);
  if (cachedBlob) {
    return { src: URL.createObjectURL(cachedBlob), isBlob: true };
  }

  try {
    const manifestSnap = await getDoc(doc(db, 'siteVideos', videoId));
    if (!manifestSnap.exists()) return { src: '', isBlob: false };
    const manifest = manifestSnap.data();
    const chunkCount = Number(manifest.chunkCount || 0);
    const mimeType =
      typeof manifest.mimeType === 'string' && manifest.mimeType.startsWith('video/')
        ? manifest.mimeType
        : 'video/mp4';
    if (manifest.videoId !== videoId || chunkCount < 1 || chunkCount > MAX_VIDEO_CHUNKS) {
      return { src: '', isBlob: false };
    }

    const snaps = await Promise.all(
      Array.from({ length: chunkCount }, (_, i) =>
        getDoc(doc(db, 'siteVideos', videoId, 'chunks', `chunk_${i}`)),
      ),
    );
    let combined = '';
    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      if (!snap.exists()) return { src: '', isBlob: false };
      const d = snap.data();
      if (d.videoId !== videoId || typeof d.data !== 'string') {
        return { src: '', isBlob: false };
      }
      combined += d.data;
    }

    const bytes = base64ToUint8(combined);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
    void writeCachedVideoBlob(videoId, blob, mimeType);
    return { src: URL.createObjectURL(blob), isBlob: true };
  } catch {
    return { src: '', isBlob: false };
  }
}

export async function deleteFirestoreVideo(videoUrl: string): Promise<void> {
  const videoId = videoUrl.replace('/siteVideos/', '').trim();
  if (!videoId) return;
  try {
    const manifestRef = doc(db, 'siteVideos', videoId);
    const manifestSnap = await getDoc(manifestRef);
    const chunkCount = manifestSnap.exists() ? Number(manifestSnap.data()?.chunkCount || 0) : 0;
    if (chunkCount > 0 && chunkCount <= MAX_VIDEO_CHUNKS) {
      await Promise.all(
        Array.from({ length: chunkCount }, (_, i) =>
          deleteDoc(doc(db, 'siteVideos', videoId, 'chunks', `chunk_${i}`)).catch(() => {}),
        ),
      );
    }
    await deleteDoc(manifestRef).catch(() => {});
    void removeCachedVideoBlob(videoId);
  } catch {
    // Non-fatal cleanup error; clip record is already removed
  }
}
