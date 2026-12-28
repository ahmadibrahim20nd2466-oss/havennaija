import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { DISTRICT_LIST, PROPERTY_LISTINGS } from '../data/properties';
import {
  auth,
  googleProvider,
  INITIAL_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  checkIsAdminUser,
  createListingInFirestore,
  deleteInspectionAdmin,
  deleteListingFromFirestore,
  deleteRequestAdmin,
  fetchInspectionsAdmin,
  fetchListingsFromFirestore,
  fetchRequestsAdmin,
  FirestoreInspection,
  FirestoreRequest,
  InspectionStatus,
  RequestStatus,
  toggleListingFeatured,
  updateInspectionStatus,
  updateRequestStatus,
} from '../lib/firestoreService';
import {
  DistrictName,
  formatNaira,
  ListingType,
  PropertyArchetype,
  PropertyListing,
} from '../types/property';

interface AdminPortalProps {
  onBackToSite: () => void;
  onListingsChanged: (listings: PropertyListing[]) => void;
}

type AdminTab = 'inspections' | 'requests' | 'listings';

const PRESET_PHOTOS = [
  { label: 'Maitama Villa Exterior', value: '/assets/aistudio/image_1_1e5fbb14.png' },
  { label: 'Sunlit Living Salon', value: '/assets/aistudio/image_2_5bf6901b.png' },
  { label: 'Modern Duplex Exterior', value: '/assets/aistudio/image_3_883bbac0.png' },
  { label: 'Guzape Hillside Pool Villa', value: '/assets/aistudio/image_4_5e8e94a1.png' },
  { label: 'Jabi Serviced Apartment', value: '/assets/aistudio/image_5_7c0b3097.png' },
  { label: 'Katampe 1200 sqm Plot', value: '/assets/aistudio/image_6_d05b39dc.png' },
];

const INSPECTION_STATUSES: InspectionStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
const REQUEST_STATUSES: RequestStatus[] = ['new', 'sourcing', 'matched', 'closed'];

export const AdminPortal: React.FC<AdminPortalProps> = ({
  onBackToSite,
  onListingsChanged,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('inspections');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [inspections, setInspections] = useState<FirestoreInspection[]>([]);
  const [requests, setRequests] = useState<FirestoreRequest[]>([]);
  const [listings, setListings] = useState<PropertyListing[]>([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [savingListing, setSavingListing] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Add Listing Form State
  const [refCode, setRefCode] = useState('HN-ABJ-0501');
  const [title, setTitle] = useState('');
  const [district, setDistrict] = useState<DistrictName>('Wuse II');
  const [addressNote, setAddressNote] = useState('');
  const [listingType, setListingType] = useState<ListingType>('rent');
  const [propertyType, setPropertyType] = useState('Terrace Duplex');
  const [archetype, setArchetype] = useState<PropertyArchetype>('terrace');
  const [imageUrl, setImageUrl] = useState(PRESET_PHOTOS[0].value);
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(4);
  const [parking, setParking] = useState(2);
  const [areaSqm, setAreaSqm] = useState(250);
  const [basePrice, setBasePrice] = useState(4500000);
  const [agencyFeePct, setAgencyFeePct] = useState(10);
  const [legalFeePct, setLegalFeePct] = useState(10);
  const [cautionFee, setCautionFee] = useState(400000);
  const [serviceCharge, setServiceCharge] = useState(300000);
  const [titleDocument, setTitleDocument] = useState('AGIS Certificate of Occupancy');
  const [powerProfile, setPowerProfile] = useState('Band A Grid + Estate Backup');
  const [waterProfile, setWaterProfile] = useState('Treated Borehole Supply');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(true);
  const [formError, setFormError] = useState('');

  const flashMessage = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError('');
      if (!currentUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      setCheckingRole(true);
      try {
        const ok = await checkIsAdminUser(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified,
        );
        setIsAdmin(ok);
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [insList, reqList, propList] = await Promise.all([
        fetchInspectionsAdmin(),
        fetchRequestsAdmin(),
        fetchListingsFromFirestore(),
      ]);
      setInspections(insList);
      setRequests(reqList);
      setListings(propList);
      if (propList.length > 0) {
        onListingsChanged(propList);
      }
    } catch (err) {
      setDataError(
        err instanceof Error
          ? 'Could not load admin records from Firestore. Verify your deployed security rules and network connection.'
          : 'Failed to load admin data.',
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, onListingsChanged]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing.');
      } else {
        setAuthError('Google sign-in could not be completed. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setInspections([]);
    setRequests([]);
    setListings([]);
    setIsAdmin(false);
  };

  const handleSeedDefaultCatalog = async () => {
    if (!user) return;
    setSeeding(true);
    setDataError('');
    try {
      for (const item of PROPERTY_LISTINGS) {
        await createListingInFirestore(
          {
            refCode: item.refCode,
            title: item.title,
            district: item.district,
            addressNote: item.addressNote,
            listingType: item.listingType,
            propertyType: item.propertyType,
            archetype: item.archetype,
            imageUrl: item.imageUrl,
            bedrooms: item.bedrooms,
            bathrooms: item.bathrooms,
            parking: item.parking,
            areaSqm: item.areaSqm,
            featured: item.featured,
            titleDocument: item.titleDocument,
            powerProfile: item.powerProfile,
            waterProfile: item.waterProfile,
            description: item.description,
            basePrice: item.fees.basePrice,
            unitLabel: item.fees.unitLabel,
            agencyFeePct: item.fees.agencyFeePct,
            legalFeePct: item.fees.legalFeePct,
            cautionFee: item.fees.cautionFee,
            serviceCharge: item.fees.serviceCharge,
          },
          user.uid,
        );
      }
      flashMessage('Published 8 default Abuja listings to Firestore.');
      await loadAdminData();
    } catch {
      setDataError('Could not publish the default catalog. Please try again.');
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (title.trim().length < 3 || addressNote.trim().length < 3 || description.trim().length < 10) {
      setFormError('Please fill in the title, address note, and a short description (at least 10 characters).');
      return;
    }
    if (!/^[a-zA-Z0-9_-]{3,32}$/.test(refCode.trim())) {
      setFormError('Reference ID may only contain letters, numbers, hyphens, and underscores.');
      return;
    }

    setFormError('');
    setSavingListing(true);
    try {
      const unitLabel = listingType === 'buy' ? 'total' : listingType === 'shortlet' ? '/ night' : '/ yr';
      await createListingInFirestore(
        {
          refCode: refCode.trim(),
          title: title.trim(),
          district,
          addressNote: addressNote.trim(),
          listingType,
          propertyType: propertyType.trim() || 'Residence',
          archetype,
          imageUrl,
          bedrooms,
          bathrooms,
          parking,
          areaSqm,
          featured,
          titleDocument: titleDocument.trim(),
          powerProfile: powerProfile.trim(),
          waterProfile: waterProfile.trim(),
          description: description.trim(),
          basePrice,
          unitLabel,
          agencyFeePct,
          legalFeePct,
          cautionFee,
          serviceCharge,
        },
        user.uid,
      );
      setTitle('');
      setAddressNote('');
      setDescription('');
      setRefCode(`HN-ABJ-${Math.floor(500 + Math.random() * 499)}`);
      setShowAddForm(false);
      flashMessage('Verified listing published to Firestore.');
      await loadAdminData();
    } catch {
      setFormError('Could not save listing. Verify all fields and try again.');
    } finally {
      setSavingListing(false);
    }
  };

  const handleInspectionStatusChange = async (id: string, status: InspectionStatus) => {
    try {
      await updateInspectionStatus(id, status);
      setInspections((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      flashMessage(`Inspection ${id} marked ${status}.`);
    } catch {
      setDataError('Could not update inspection status.');
    }
  };

  const handleDeleteInspection = async (id: string) => {
    try {
      await deleteInspectionAdmin(id);
      setInspections((prev) => prev.filter((i) => i.id !== id));
      flashMessage(`Inspection ${id} removed.`);
    } catch {
      setDataError('Could not remove inspection.');
    }
  };

  const handleRequestStatusChange = async (id: string, status: RequestStatus) => {
    try {
      await updateRequestStatus(id, status);
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      flashMessage(`Request ${id} marked ${status}.`);
    } catch {
      setDataError('Could not update property request status.');
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await deleteRequestAdmin(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
      flashMessage(`Request ${id} removed.`);
    } catch {
      setDataError('Could not remove property request.');
    }
  };

  const handleToggleFeatured = async (item: PropertyListing) => {
    try {
      await toggleListingFeatured(item.id, !item.featured);
      const next = listings.map((l) => (l.id === item.id ? { ...l, featured: !l.featured } : l));
      setListings(next);
      onListingsChanged(next);
      flashMessage(`${item.refCode} ${!item.featured ? 'marked featured' : 'unfeatured'}.`);
    } catch {
      setDataError('Could not update listing featured flag.');
    }
  };

  const handleDeleteListing = async (id: string) => {
    try {
      await deleteListingFromFirestore(id);
      const next = listings.filter((l) => l.id !== id);
      setListings(next);
      onListingsChanged(next);
      flashMessage('Listing removed from Firestore.');
    } catch {
      setDataError('Could not delete listing.');
    }
  };

  // Loading state while auth initializes
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen bg-[#F7F9F7] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="font-display text-2xl font-bold text-[#1B4332]">HavenNaija</p>
          <p className="text-sm text-[#414844] mt-2">Checking administrator session…</p>
        </div>
      </div>
    );
  }

  // Signed-out Admin Login Page
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F9F7] flex flex-col">
        <header className="bg-[#FFFFFF] border-b border-[#C1C8C2]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={onBackToSite}
              className="font-display text-2xl font-bold tracking-tight text-[#1B4332] cursor-pointer"
            >
              HavenNaija
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 text-sm text-[#414844] hover:text-[#1B4332] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Marketplace</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-[460px] bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-8 sm:p-10">
            <div className="inline-flex items-center gap-2 text-xs text-[#0E3727] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
              <span>Protected Admin Portal</span>
            </div>

            <h1 className="font-display text-[32px] font-bold leading-[38px] text-[#1B4332]">
              Admin sign in
            </h1>
            <p className="mt-3 text-sm text-[#414844] leading-[22px]">
              Sign in with your verified Google administrator account to publish Abuja listings, review Physical Inspection bookings, and manage Property Requests.
            </p>

            {authError && (
              <p
                role="alert"
                className="mt-4 text-xs text-[#BA1A1A] bg-[#FFDAD6]/60 px-3.5 py-2.5 rounded-[8px]"
              >
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="mt-7 w-full h-12 inline-flex items-center justify-center gap-3 px-5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:opacity-60 rounded-[8px] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FFFFFF"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                />
              </svg>
              <span>{signingIn ? 'Opening Google Sign-In…' : 'Continue with Google'}</span>
            </button>

            <div className="mt-6 pt-5 border-t border-[#DDE4DE] text-xs text-[#414844] space-y-1.5">
              <p>
                Authorized admin account:{' '}
                <span className="font-mono text-[#1B4332] break-all">
                  {INITIAL_ADMIN_EMAIL}
                </span>
              </p>
              <p className="text-[#717973]">
                Access is verified by Firebase Authentication and Firestore Security Rules.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Signed-in non-admin restriction screen
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F9F7] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#FFEFCC] text-[#735C00] inline-flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1B4332]">
            Access restricted
          </h1>
          <p className="text-sm text-[#414844] mt-3 leading-relaxed">
            You are signed in as{' '}
            <span className="font-mono text-xs text-[#202B25]">{user.email}</span>, which is not listed as an authorized HavenNaija administrator.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-5 py-2.5 text-sm text-[#202B25] border border-[#C1C8C2] rounded-[8px] hover:bg-[#F7F9F7] cursor-pointer"
            >
              Back to Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#F7F9F7] flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#1B4332] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
              HavenNaija
            </span>
            <span className="text-[#D4AF37] text-xs whitespace-nowrap hidden sm:inline">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden lg:inline font-mono text-xs text-[#CFFBE2] truncate max-w-[220px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => void loadAdminData()}
              aria-label="Refresh admin data"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-[8px] bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-[8px] bg-white/10 hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Site</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[8px] bg-[#D4AF37] text-[#241A00] hover:bg-[#c9a32e] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Heading + Status */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[30px] sm:text-[36px] font-bold text-[#1B4332] leading-tight">
              Operations dashboard
            </h1>
            <p className="text-sm text-[#414844] mt-1">
              Manage verified Abuja property mandates, Physical Inspection schedules, and incoming client briefs.
            </p>
          </div>
          {statusMessage && (
            <div className="inline-flex items-center gap-2 text-xs text-[#0E3727] bg-[#CFFBE2] px-3.5 py-2 rounded-[8px]">
              <CheckCircle2 className="w-4 h-4 text-[#1B4332]" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {dataError && (
          <div role="alert" className="text-sm text-[#410002] bg-[#FFDAD6] border border-[#BA1A1A]/30 rounded-[12px] px-4 py-3">
            {dataError}
          </div>
        )}

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-5">
            <div className="flex items-center justify-between text-xs text-[#414844]">
              <span>Physical Inspections</span>
              <Calendar className="w-4 h-4 text-[#1B4332]" />
            </div>
            <p className="font-mono text-3xl font-semibold text-[#1B4332] mt-2 tabular-nums">
              {inspections.length}
            </p>
            <p className="text-xs text-[#717973] mt-1">
              {inspections.filter((i) => i.status === 'pending').length} pending confirmation
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-5">
            <div className="flex items-center justify-between text-xs text-[#414844]">
              <span>Property Requests</span>
              <ClipboardList className="w-4 h-4 text-[#735C00]" />
            </div>
            <p className="font-mono text-3xl font-semibold text-[#1B4332] mt-2 tabular-nums">
              {requests.length}
            </p>
            <p className="text-xs text-[#717973] mt-1">
              {requests.filter((r) => r.status === 'new').length} new sourcing briefs
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-5">
            <div className="flex items-center justify-between text-xs text-[#414844]">
              <span>Firestore Listings</span>
              <Building2 className="w-4 h-4 text-[#1B4332]" />
            </div>
            <p className="font-mono text-3xl font-semibold text-[#1B4332] mt-2 tabular-nums">
              {listings.length}
            </p>
            <p className="text-xs text-[#717973] mt-1">
              {listings.length === 0 ? 'Showing default catalog on site' : 'Synced live with storefront'}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EBF3EC] rounded-[10px]">
          {(
            [
              { id: 'inspections', label: `Inspections (${inspections.length})` },
              { id: 'requests', label: `Property Requests (${requests.length})` },
              { id: 'listings', label: `Listings (${listings.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm rounded-[8px] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#1B4332] text-white'
                  : 'text-[#202B25] hover:bg-[#DDE4DE]/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Inspections */}
        {activeTab === 'inspections' && (
          <section className="space-y-4">
            {inspections.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-10 text-center">
                <p className="font-display text-xl text-[#1B4332]">No inspection bookings yet</p>
                <p className="text-sm text-[#414844] mt-2">
                  When visitors book a Physical Inspection from a listing drawer, their contact info and preferred slot will appear here.
                </p>
              </div>
            ) : (
              <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[720px]">
                  <thead>
                    <tr className="border-b border-[#DDE4DE] text-xs text-[#414844] bg-[#F7F9F7]">
                      <th className="py-3 px-4 font-medium">Ref</th>
                      <th className="py-3 px-4 font-medium">Property</th>
                      <th className="py-3 px-4 font-medium">Client</th>
                      <th className="py-3 px-4 font-medium">Preferred Slot</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE4DE]">
                    {inspections.map((item) => {
                      const waNum = item.phone.replace(/[^\d]/g, '').replace(/^0/, '234');
                      return (
                        <tr key={item.id} className="hover:bg-[#F7F9F7]/60">
                          <td className="py-3.5 px-4 font-mono text-xs text-[#1B4332] whitespace-nowrap">
                            {item.bookingCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[#202B25] font-medium">{item.propertyTitle}</p>
                            <p className="font-mono text-xs text-[#717973]">{item.propertyRef}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[#202B25]">{item.fullName}</p>
                            <p className="font-mono text-xs text-[#414844]">{item.phone}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap tabular-nums text-xs text-[#202B25]">
                            {item.preferredDate} · {item.preferredSlot}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label={`Status for ${item.bookingCode}`}
                              value={item.status}
                              onChange={(e) =>
                                void handleInspectionStatusChange(item.id, e.target.value as InspectionStatus)
                              }
                              className="h-9 px-2.5 text-xs bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] cursor-pointer"
                            >
                              {INSPECTION_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s.charAt(0).toUpperCase() + s.slice(1)}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <a
                                href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                  `Hello ${item.fullName}, this is HavenNaija confirming your Physical Inspection (${item.bookingCode}) for ${item.propertyTitle} on ${item.preferredDate} at ${item.preferredSlot}.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-white bg-[#166534] hover:bg-[#14532D] rounded-[6px]"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => void handleDeleteInspection(item.id)}
                                aria-label={`Delete ${item.bookingCode}`}
                                className="p-1.5 text-[#717973] hover:text-[#BA1A1A] rounded cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: Property Requests */}
        {activeTab === 'requests' && (
          <section className="space-y-4">
            {requests.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-10 text-center">
                <p className="font-display text-xl text-[#1B4332]">No property requests yet</p>
                <p className="text-sm text-[#414844] mt-2">
                  Sourcing briefs submitted via &ldquo;Submit Property Request&rdquo; will appear here for follow-up.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {requests.map((req) => {
                  const waNum = req.phone.replace(/[^\d]/g, '').replace(/^0/, '234');
                  return (
                    <div
                      key={req.id}
                      className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-xs text-[#1B4332]">{req.requestCode}</p>
                            <h3 className="font-display text-lg font-semibold text-[#202B25] mt-0.5">
                              {req.bedrooms} · {req.district}
                            </h3>
                          </div>
                          <select
                            aria-label={`Status for ${req.requestCode}`}
                            value={req.status}
                            onChange={(e) =>
                              void handleRequestStatusChange(req.id, e.target.value as RequestStatus)
                            }
                            className="h-8 px-2 text-xs bg-[#F7F9F7] border border-[#C1C8C2] rounded-[6px] cursor-pointer"
                          >
                            {REQUEST_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <p className="text-xs text-[#414844] mt-2">
                          {req.listingType.toUpperCase()} · Budget:{' '}
                          <span className="font-mono text-[#202B25]">{req.maxBudget}</span>
                        </p>
                        {req.notes && (
                          <p className="text-sm text-[#414844] mt-3 leading-relaxed border-t border-[#DDE4DE] pt-3">
                            {req.notes}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#DDE4DE] flex items-center justify-between gap-3">
                        <div className="text-xs">
                          <p className="text-[#202B25] font-medium">{req.fullName}</p>
                          <p className="font-mono text-[#414844]">{req.phone}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                              `Hello ${req.fullName}, following up on your HavenNaija property brief (${req.requestCode}) for ${req.bedrooms} in ${req.district}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-white bg-[#166534] hover:bg-[#14532D] rounded-[6px]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleDeleteRequest(req.id)}
                            aria-label={`Delete ${req.requestCode}`}
                            className="p-1.5 text-[#717973] hover:text-[#BA1A1A] rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: Listings Manager */}
        {activeTab === 'listings' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showAddForm ? 'Close Form' : 'Add Verified Listing'}</span>
              </button>

              {listings.length === 0 && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedDefaultCatalog()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-[#1B4332] bg-[#FFFFFF] border border-[#1B4332] hover:bg-[#EBF3EC] rounded-[8px] cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-4 h-4" />
                  <span>{seeding ? 'Publishing…' : 'Publish Default Catalog (8 Homes)'}</span>
                </button>
              )}
            </div>

            {showAddForm && (
              <form
                onSubmit={handleCreateListing}
                className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
                  Publish new verified listing
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Reference Code</label>
                    <input
                      value={refCode}
                      onChange={(e) => setRefCode(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#414844] mb-1">Property Title</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Modern 4-Bedroom Terrace Duplex"
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">District</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value as DistrictName)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    >
                      {DISTRICT_LIST.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Listing Type</label>
                    <select
                      value={listingType}
                      onChange={(e) => setListingType(e.target.value as ListingType)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    >
                      <option value="rent">Rent (/ yr)</option>
                      <option value="buy">Buy (total)</option>
                      <option value="shortlet">Shortlet (/ night)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Archetype</label>
                    <select
                      value={archetype}
                      onChange={(e) => setArchetype(e.target.value as PropertyArchetype)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    >
                      {(['duplex', 'terrace', 'apartment', 'villa', 'penthouse', 'bungalow', 'land'] as const).map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Photo Preset</label>
                    <select
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    >
                      {PRESET_PHOTOS.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Address Note</label>
                    <input
                      value={addressNote}
                      onChange={(e) => setAddressNote(e.target.value)}
                      placeholder="Off Aminu Kano Crescent, Wuse II, AMAC"
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Property Label</label>
                    <input
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      placeholder="Terrace Duplex"
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Base Price (₦)</label>
                    <input
                      type="number"
                      min={1}
                      value={basePrice}
                      onChange={(e) => setBasePrice(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Beds</label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={bedrooms}
                      onChange={(e) => setBedrooms(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Baths</label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={bathrooms}
                      onChange={(e) => setBathrooms(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Parking</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={parking}
                      onChange={(e) => setParking(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Area (m²)</label>
                    <input
                      type="number"
                      min={0}
                      value={areaSqm}
                      onChange={(e) => setAreaSqm(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Agency Fee (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={agencyFeePct}
                      onChange={(e) => setAgencyFeePct(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Legal Fee (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={legalFeePct}
                      onChange={(e) => setLegalFeePct(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Caution Fee (₦)</label>
                    <input
                      type="number"
                      min={0}
                      value={cautionFee}
                      onChange={(e) => setCautionFee(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Service Charge (₦)</label>
                    <input
                      type="number"
                      min={0}
                      value={serviceCharge}
                      onChange={(e) => setServiceCharge(Number(e.target.value))}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Title Document</label>
                    <input
                      value={titleDocument}
                      onChange={(e) => setTitleDocument(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Power Setup</label>
                    <input
                      value={powerProfile}
                      onChange={(e) => setPowerProfile(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#414844] mb-1">Water Supply</label>
                    <input
                      value={waterProfile}
                      onChange={(e) => setWaterProfile(e.target.value)}
                      className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#414844] mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Concise, verified summary of condition, access road, and key highlights..."
                    className="w-full p-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-[#202B25] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-[#1B4332]"
                  />
                  <span>Mark as Featured listing</span>
                </label>

                {formError && (
                  <p role="alert" className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/60 px-3 py-2 rounded-[8px]">
                    {formError}
                  </p>
                )}

                <div className="flex gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={savingListing}
                    className="px-6 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] cursor-pointer disabled:opacity-60"
                  >
                    {savingListing ? 'Saving…' : 'Publish Listing'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-5 py-2.5 text-sm text-[#202B25] border border-[#C1C8C2] rounded-[8px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {listings.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-10 text-center">
                <p className="font-display text-xl text-[#1B4332]">No listings published in Firestore yet</p>
                <p className="text-sm text-[#414844] mt-2">
                  Click &ldquo;Publish Default Catalog (8 Homes)&rdquo; above to migrate your verified Abuja catalog into Firestore, or add a new mandate directly.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {listings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] overflow-hidden flex flex-col"
                  >
                    <div className="h-36 bg-[#EBF3EC] overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#414844]">
                          {item.district} · {item.propertyType}
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs text-[#717973]">
                          {item.refCode} · {item.district}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-[#202B25] mt-0.5 leading-snug">
                          {item.title}
                        </h3>
                        <p className="font-mono text-sm font-semibold text-[#1B4332] mt-1 tabular-nums">
                          {formatNaira(item.fees.basePrice)} {item.fees.unitLabel}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#DDE4DE] flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => void handleToggleFeatured(item)}
                          className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-[6px] border cursor-pointer ${
                            item.featured
                              ? 'bg-[#FFEFCC] text-[#3C2F00] border-[#D4AF37]'
                              : 'bg-[#F7F9F7] text-[#414844] border-[#C1C8C2]'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
                          <span>{item.featured ? 'Featured' : 'Standard'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteListing(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex items-center gap-1 text-xs text-[#BA1A1A] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
