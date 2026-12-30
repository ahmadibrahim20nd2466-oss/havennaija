import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { AdminPortal } from './components/AdminPortal';
import { CoreLeadersSection } from './components/CoreLeadersSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSearch } from './components/HeroSearch';
import { JobClipsSection } from './components/JobClipsSection';
import { Navbar } from './components/Navbar';
import { NeighborhoodsSection } from './components/NeighborhoodsSection';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDrawer } from './components/PropertyDrawer';
import { RequestFormSection } from './components/RequestFormSection';
import { SplashScreen } from './components/SplashScreen';
import { VerificationSection } from './components/VerificationSection';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { DISTRICT_LIST, PROPERTY_LISTINGS } from './data/properties';
import {
  fetchJobClips,
  fetchListingsFromFirestore,
  fetchSiteMedia,
  resolveMusicPlayableUrl,
  submitInspectionToFirestore,
  submitRequestToFirestore,
} from './lib/firestoreService';
import {
  DistrictName,
  InspectionBooking,
  ListingType,
  PropertyListing,
  PropertyRequest,
} from './types/property';
import { DEFAULT_SITE_MEDIA, JobClip, SiteMediaConfig } from './types/siteMedia';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const STORAGE_SAVED = 'havennaija_saved_ids_v1';
const STORAGE_REQUESTS = 'havennaija_requests_v1';
const STORAGE_BOOKINGS = 'havennaija_bookings_v1';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'admin'>(() =>
    window.location.hash === '#admin' || window.location.pathname.replace(/\/+$/, '') === '/admin'
      ? 'admin'
      : 'home',
  );
  const [catalog, setCatalog] = useState<PropertyListing[]>(PROPERTY_LISTINGS);
  const [listingType, setListingType] = useState<ListingType | 'all'>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName | 'all'>('all');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [activeListing, setActiveListing] = useState<PropertyListing | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() => readStored(STORAGE_SAVED, []));
  const [requests, setRequests] = useState<PropertyRequest[]>(() =>
    readStored(STORAGE_REQUESTS, []),
  );
  const [bookings, setBookings] = useState<InspectionBooking[]>(() =>
    readStored(STORAGE_BOOKINGS, []),
  );
  const [siteMedia, setSiteMedia] = useState<SiteMediaConfig>(DEFAULT_SITE_MEDIA);
  const [resolvedMusicSrc, setResolvedMusicSrc] = useState('');
  const [jobClips, setJobClips] = useState<JobClip[]>([]);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [soundUnlocked, setSoundUnlocked] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const listingsRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedMusicRef = useRef(false);
  const hasStartedAudiblyRef = useRef(false);
  const soundUnlockedRef = useRef(false);
  const showSplashRef = useRef(true);

  useEffect(() => {
    showSplashRef.current = showSplash;
  }, [showSplash]);

  // Show branded logo loading screen for 3 seconds on every visit
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync #admin hash and /admin path routing
  useEffect(() => {
    const syncRoute = () => {
      const isAdminRoute =
        window.location.hash === '#admin' || window.location.pathname.replace(/\/+$/, '') === '/admin';
      setRoute(isAdminRoute ? 'admin' : 'home');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Hydrate public catalog, site media & job clips; retry automatically when connectivity returns
  useEffect(() => {
    let mounted = true;

    const hydrateRemoteData = async () => {
      void fetchListingsFromFirestore()
        .then((remoteListings) => {
          if (mounted && remoteListings.length > 0) {
            setCatalog(remoteListings);
          }
        })
        .catch(() => {
          // Keep bundled catalog gracefully if remote catalog is empty/unreachable
        });

      void fetchSiteMedia()
        .then((cfg) => {
          if (mounted) setSiteMedia(cfg);
        })
        .catch(() => {
          // Keep defaults gracefully
        });

      void fetchJobClips()
        .then((clips) => {
          if (mounted) setJobClips(clips);
        })
        .catch(() => {
          // Keep empty list gracefully
        });
    };

    void hydrateRemoteData();

    const handleOnline = () => {
      void hydrateRemoteData();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      mounted = false;
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // Resolve musicUrl (supports direct https:// URLs and Firestore-stored /siteMusic/... tracks)
  useEffect(() => {
    let active = true;
    let createdBlob = '';
    if (!siteMedia.musicUrl) {
      setResolvedMusicSrc('');
      setIsMusicPlaying(false);
      return;
    }
    resolveMusicPlayableUrl(siteMedia.musicUrl)
      .then((res) => {
        if (!active) {
          if (res.isBlob && res.src) URL.revokeObjectURL(res.src);
          return;
        }
        if (res.isBlob && res.src) createdBlob = res.src;
        setResolvedMusicSrc(res.src);
      })
      .catch(() => {
        if (active) setResolvedMusicSrc('');
      });
    return () => {
      active = false;
      if (createdBlob) URL.revokeObjectURL(createdBlob);
    };
  }, [siteMedia.musicUrl]);

  // Pre-buffer audio immediately during the 3-second splash without triggering redundant reloads
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!resolvedMusicSrc) {
      audio.pause();
      setIsMusicPlaying(false);
      setAutoplayBlocked(false);
      hasStartedAudiblyRef.current = false;
      return;
    }
    audio.volume = 0.5;
    audio.preload = 'auto';
    if (audio.readyState === 0) {
      audio.load();
    }
  }, [resolvedMusicSrc]);

  // Allow any user tap/click/key during the 3s splash to unlock the browser audio element early
  // so unmuted music starts the exact millisecond the dashboard appears.
  const handleUnlockAudioEarly = useCallback(() => {
    if (soundUnlockedRef.current) return;
    const audio = audioRef.current;
    if (!audio || !resolvedMusicSrc) return;
    soundUnlockedRef.current = true;
    setSoundUnlocked(true);
    if (showSplashRef.current) {
      // Prime the element silently inside this user gesture, then pause at 0 so it launches cleanly at t=3000ms.
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (audioRef.current && showSplashRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current.muted = false;
          }
        }).catch(() => {
          soundUnlockedRef.current = false;
          setSoundUnlocked(false);
        });
      }
    }
  }, [resolvedMusicSrc]);

  // Start background music automatically & immediately when the dashboard appears (right as the 3s splash ends)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !resolvedMusicSrc || showSplash) return;

    let removed = false;
    let cancelled = false;

    const syncPlayingState = () => {
      const el = audioRef.current;
      const audible = Boolean(el && !el.paused && !el.muted);
      setIsMusicPlaying(audible);
      if (audible) {
        hasStartedAudiblyRef.current = true;
        soundUnlockedRef.current = true;
        setSoundUnlocked(true);
        setAutoplayBlocked(false);
      }
    };

    const cleanupUnlockListeners = () => {
      if (removed) return;
      removed = true;
      window.removeEventListener('pointerdown', tryUnmuteOnInteraction, true);
      window.removeEventListener('click', tryUnmuteOnInteraction, true);
      window.removeEventListener('touchstart', tryUnmuteOnInteraction, true);
      window.removeEventListener('keydown', tryUnmuteOnInteraction, true);
      elRemoveCanPlay();
    };

    const handleCanPlay = () => {
      if (cancelled || userPausedMusicRef.current || hasStartedAudiblyRef.current) return;
      attemptUnmutedPlay(false);
    };

    const elRemoveCanPlay = () => {
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('loadeddata', handleCanPlay);
    };

    const attemptUnmutedPlay = (fromUserGesture: boolean) => {
      const el = audioRef.current;
      if (cancelled || userPausedMusicRef.current || !el) return;
      if (!hasStartedAudiblyRef.current && el.currentTime > 0 && el.muted) {
        el.currentTime = 0;
      }
      el.muted = false;
      el.volume = 0.5;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (cancelled) return;
            syncPlayingState();
            cleanupUnlockListeners();
          })
          .catch((err) => {
            if (cancelled) return;
            const errName = err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
            if (errName === 'NotAllowedError' || !fromUserGesture) {
              setAutoplayBlocked(true);
            }
            // Keep muted buffer warm if browser only blocks unmuted autoplay
            if (!userPausedMusicRef.current && audioRef.current && errName === 'NotAllowedError') {
              audioRef.current.muted = true;
              const mutedPromise = audioRef.current.play();
              if (mutedPromise && typeof mutedPromise.catch === 'function') {
                mutedPromise.catch(() => {
                  // Ignore if browser also blocks muted playback
                });
              }
            }
            syncPlayingState();
          });
      }
    };

    function tryUnmuteOnInteraction(event: Event) {
      if (userPausedMusicRef.current) {
        cleanupUnlockListeners();
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target && typeof target.closest === 'function' && target.closest('[data-music-toggle="true"]')) {
        return;
      }
      attemptUnmutedPlay(true);
    }

    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('loadeddata', handleCanPlay);

    // Fire immediately on dashboard display
    attemptUnmutedPlay(soundUnlockedRef.current);

    // Stay armed for the first gesture in case the browser strictly blocks unmuted autoplay on a fresh load
    window.addEventListener('pointerdown', tryUnmuteOnInteraction, { capture: true, passive: true });
    window.addEventListener('click', tryUnmuteOnInteraction, { capture: true, passive: true });
    window.addEventListener('touchstart', tryUnmuteOnInteraction, { capture: true, passive: true });
    window.addEventListener('keydown', tryUnmuteOnInteraction, { capture: true, passive: true });

    return () => {
      cancelled = true;
      cleanupUnlockListeners();
    };
  }, [resolvedMusicSrc, showSplash]);

  const handleToggleMusic = () => {
    if (!siteMedia.musicUrl) {
      showToast('Upload a background music track in Admin Portal → Site Media & Team.');
      return;
    }
    if (!resolvedMusicSrc) {
      showToast('Loading background music track…');
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    const isAudiblyPlaying = !audio.paused && !audio.muted;
    if (isAudiblyPlaying) {
      userPausedMusicRef.current = true;
      audio.pause();
      setIsMusicPlaying(false);
    } else {
      userPausedMusicRef.current = false;
      soundUnlockedRef.current = true;
      setSoundUnlocked(true);
      setAutoplayBlocked(false);
      if (!hasStartedAudiblyRef.current && audio.currentTime > 0 && audio.muted) {
        audio.currentTime = 0;
      }
      audio.muted = false;
      audio.volume = 0.5;
      audio
        .play()
        .then(() => {
          hasStartedAudiblyRef.current = true;
          setIsMusicPlaying(true);
        })
        .catch(() => {
          setIsMusicPlaying(false);
          showToast('Could not play audio track. Check the file format or link.');
        });
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_REQUESTS, JSON.stringify(requests));
    } catch {
      // ignore storage quota errors
    }
  }, [requests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(bookings));
    } catch {
      // ignore storage quota errors
    }
  }, [bookings]);

  const openAdmin = () => {
    window.location.hash = 'admin';
    setRoute('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const backToHome = () => {
    if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      window.history.replaceState(null, '', '/');
    } else {
      window.location.hash = '';
    }
    setRoute('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = catalog.filter((item) => {
      if (showSavedOnly && !savedIds.includes(item.id)) return false;
      if (listingType !== 'all' && item.listingType !== listingType) return false;
      if (selectedDistrict !== 'all' && item.district !== selectedDistrict) return false;
      if (minBeds > 0 && item.bedrooms < minBeds) return false;
      if (q) {
        const haystack =
          `${item.title} ${item.district} ${item.addressNote} ${item.refCode} ${item.propertyType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'featured') {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.fees.basePrice - b.fees.basePrice);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.fees.basePrice - a.fees.basePrice);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.verifiedDate.localeCompare(a.verifiedDate));
    }
    return sorted;
  }, [catalog, listingType, selectedDistrict, minBeds, searchQuery, sortBy, showSavedOnly, savedIds]);

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Removed from shortlist.' : 'Saved to your shortlist.');
      return next;
    });
  };

  const handleResetFilters = () => {
    setListingType('all');
    setSelectedDistrict('all');
    setMinBeds(0);
    setSearchQuery('');
    setShowSavedOnly(false);
    setSortBy('featured');
  };

  const scrollToListings = () => {
    listingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectDistrictFromGuide = (district: DistrictName) => {
    setSelectedDistrict(district);
    setShowSavedOnly(false);
    scrollToListings();
  };

  const handleConfirmBooking = (booking: InspectionBooking) => {
    setBookings((prev) => [booking, ...prev]);
    void submitInspectionToFirestore(booking)
      .then(() => {
        showToast(`Inspection ${booking.id} saved for ${booking.preferredDate}.`);
      })
      .catch(() => {
        showToast(`Inspection ${booking.id} saved locally. Please also tap WhatsApp to confirm.`);
      });
  };

  const handleAddRequest = (req: PropertyRequest) => {
    setRequests((prev) => [req, ...prev]);
    void submitRequestToFirestore(req)
      .then(() => {
        showToast(`Property request ${req.id} submitted to HavenNaija.`);
      })
      .catch(() => {
        showToast(`Property request ${req.id} saved locally. You can follow up on WhatsApp.`);
      });
  };

  const hasActiveFilters =
    listingType !== 'all' ||
    selectedDistrict !== 'all' ||
    minBeds > 0 ||
    searchQuery.trim().length > 0 ||
    showSavedOnly;

  const handleListingsChanged = useCallback((nextListings: PropertyListing[]) => {
    setCatalog(nextListings.length > 0 ? nextListings : PROPERTY_LISTINGS);
  }, []);

  return (
    <ErrorBoundary>
      {showSplash && (
        <SplashScreen
          hasMusic={Boolean(resolvedMusicSrc || siteMedia.musicUrl)}
          soundUnlocked={soundUnlocked}
          onUnlockAudio={handleUnlockAudioEarly}
        />
      )}
      <audio
        ref={audioRef}
        src={resolvedMusicSrc || undefined}
        loop
        playsInline
        preload="auto"
        onPause={() => setIsMusicPlaying(false)}
        onPlay={() => {
          const el = audioRef.current;
          setIsMusicPlaying(Boolean(el && !el.paused && !el.muted));
        }}
        onVolumeChange={() => {
          const el = audioRef.current;
          setIsMusicPlaying(Boolean(el && !el.paused && !el.muted));
        }}
      />
      {route === 'admin' ? (
        <AdminPortal
          onBackToSite={backToHome}
          onListingsChanged={handleListingsChanged}
          onSiteMediaChanged={setSiteMedia}
          onJobClipsChanged={setJobClips}
        />
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F7F9F7] text-[#202B25]">
          <Navbar
            onBookInspectionClick={() => {
              const target = filteredListings[0] ?? catalog[0];
              setActiveListing(target);
            }}
            onOpenAdmin={openAdmin}
            hasMusic={Boolean(resolvedMusicSrc || siteMedia.musicUrl)}
            isMusicPlaying={isMusicPlaying}
            musicTitle={siteMedia.musicTitle}
            onToggleMusic={handleToggleMusic}
          />

          <main className="flex-1">
            <HeroSearch
              listingType={listingType}
              onListingTypeChange={setListingType}
              selectedDistrict={selectedDistrict}
              onDistrictChange={setSelectedDistrict}
              minBeds={minBeds}
              onMinBedsChange={setMinBeds}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              onSubmitSearch={scrollToListings}
              verifiedCount={filteredListings.length}
              heroMediaType={siteMedia.heroMediaType}
              heroMediaUrl={siteMedia.heroMediaUrl}
            />

            {/* Verified Listings Section */}
            <section
              id="listings"
              ref={listingsRef}
              className="scroll-mt-20 py-14 lg:py-20"
            >
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs text-[#414844] mb-1.5">
                      Abuja AMAC catalog <span aria-hidden="true" className="mx-1.5 text-[#C1C8C2]">·</span> Verified mandates
                    </p>
                    <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-[34px] sm:leading-[44px] tracking-[-0.015em] text-[#1B4332]">
                      Available verified properties
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowSavedOnly((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 h-10 px-3.5 text-xs sm:text-sm rounded-[8px] border transition-colors cursor-pointer whitespace-nowrap ${
                        showSavedOnly
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-[#FFFFFF] text-[#202B25] border-[#C1C8C2] hover:border-[#1B4332]'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          showSavedOnly ? 'fill-[#D4AF37] text-[#D4AF37]' : ''
                        }`}
                      />
                      <span>Shortlist ({savedIds.length})</span>
                    </button>

                    <div className="inline-flex items-center gap-2 h-10 px-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px]">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#717973]" />
                      <label htmlFor="sort-listings" className="sr-only">
                        Sort listings
                      </label>
                      <select
                        id="sort-listings"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="bg-transparent text-xs sm:text-sm text-[#202B25] focus:outline-none cursor-pointer"
                      >
                        <option value="featured">Sort: Featured</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="newest">Newest Verified</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Interactive District Filter Strip */}
                <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7">
                  <button
                    type="button"
                    onClick={() => setSelectedDistrict('all')}
                    className={`px-3.5 py-2 text-xs sm:text-sm rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedDistrict === 'all'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-[#FFFFFF] text-[#414844] border-[#C1C8C2] hover:border-[#1B4332] hover:text-[#1B4332]'
                    }`}
                  >
                    All Districts
                  </button>
                  {DISTRICT_LIST.map((district) => {
                    const active = selectedDistrict === district;
                    return (
                      <button
                        key={district}
                        type="button"
                        onClick={() => setSelectedDistrict(district)}
                        className={`px-3.5 py-2 text-xs sm:text-sm rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#1B4332] text-white border-[#1B4332]'
                            : 'bg-[#FFFFFF] text-[#414844] border-[#C1C8C2] hover:border-[#1B4332] hover:text-[#1B4332]'
                        }`}
                      >
                        {district}
                      </button>
                    );
                  })}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs text-[#735C00] hover:text-[#1B4332] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {/* Listings Grid or Empty State */}
                {filteredListings.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-10 text-center max-w-xl mx-auto">
                    <h3 className="font-display text-2xl font-semibold text-[#1B4332]">
                      No matching verified homes
                    </h3>
                    <p className="text-sm text-[#414844] mt-2 leading-relaxed">
                      {showSavedOnly
                        ? 'Your shortlist is currently empty. Save homes using the heart button while browsing to compare Total Packages side by side.'
                        : 'Try broadening your district or bedroom filter, or submit a private Property Request and we will source a verified match.'}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors cursor-pointer"
                      >
                        Show All Listings
                      </button>
                      <a
                        href="#request"
                        className="px-5 py-2.5 text-sm text-[#1B4332] border border-[#C1C8C2] rounded-[8px] hover:bg-[#F7F9F7] transition-colors"
                      >
                        Submit Property Request
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredListings.map((listing) => (
                      <PropertyCard
                        key={listing.id}
                        listing={listing}
                        isSaved={savedIds.includes(listing.id)}
                        onToggleSave={handleToggleSave}
                        onSelect={setActiveListing}
                      />
                    ))}
                  </div>
                )}

                {/* Recent Scheduled Inspections Summary (if any) */}
                {bookings.length > 0 && (
                  <div className="mt-10 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm text-[#202B25]">
                      <span className="font-medium text-[#1B4332]">
                        {bookings.length} Physical Inspection{bookings.length > 1 ? 's' : ''} scheduled:
                      </span>{' '}
                      <span className="text-[#414844]">
                        Latest is{' '}
                        <span className="font-mono text-xs text-[#202B25]">{bookings[0].propertyRef}</span>{' '}
                        on {bookings[0].preferredDate} ({bookings[0].preferredSlot}).
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#717973] shrink-0">
                      Ref {bookings[0].id}
                    </span>
                  </div>
                )}
              </div>
            </section>

            <NeighborhoodsSection onSelectDistrict={handleSelectDistrictFromGuide} />
            <VerificationSection />
            <JobClipsSection clips={jobClips} onOpenAdmin={openAdmin} />
            <RequestFormSection onSubmitRequest={handleAddRequest} savedRequests={requests} />
            <CoreLeadersSection leaders={siteMedia.leaders} />
          </main>

          <Footer onOpenAdmin={openAdmin} />

          <PropertyDrawer
            listing={activeListing}
            isSaved={activeListing ? savedIds.includes(activeListing.id) : false}
            onToggleSave={handleToggleSave}
            onClose={() => setActiveListing(null)}
            onConfirmBooking={handleConfirmBooking}
          />

          {/* Bottom-right floating dock: optional Turn on music prompt + WhatsApp online widget */}
          {!showSplash && (
            <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
              {resolvedMusicSrc && autoplayBlocked && !isMusicPlaying && !userPausedMusicRef.current && (
                <button
                  type="button"
                  data-music-toggle="true"
                  onClick={handleToggleMusic}
                  className="inline-flex items-center gap-2.5 bg-[#1B4332] hover:bg-[#143326] text-white border border-[#D4AF37]/60 text-xs sm:text-sm font-medium px-4 py-2.5 rounded-[10px] shadow-[var(--shadow-card-hover)] transition-colors cursor-pointer animate-reveal"
                >
                  <span className="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
                    <span className="w-[2.5px] h-full bg-[#D4AF37] rounded-[1px] eq-bar eq-bar-playing-1" />
                    <span className="w-[2.5px] h-full bg-[#D4AF37] rounded-[1px] eq-bar eq-bar-playing-2" />
                    <span className="w-[2.5px] h-full bg-[#D4AF37] rounded-[1px] eq-bar eq-bar-playing-3" />
                  </span>
                  <span>Turn on music</span>
                </button>
              )}

              <WhatsAppWidget />
            </div>
          )}

          {/* Non-blocking subtle confirmation toast */}
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#1B4332] text-white text-sm px-5 py-2.5 rounded-[10px] shadow-[var(--shadow-card-hover)] animate-reveal whitespace-nowrap"
            >
              {notice}
            </div>
          )}
        </div>
      )}
    </ErrorBoundary>
  );
}
