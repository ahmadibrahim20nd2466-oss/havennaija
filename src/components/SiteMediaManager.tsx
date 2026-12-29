import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Image as ImageIcon,
  Link2,
  Music,
  Save,
  Trash2,
  Upload,
  UserRound,
  Video,
  X,
} from 'lucide-react';
import { DISTRICT_LIST } from '../data/properties';
import {
  createJobClip,
  deleteJobClip,
  saveSiteMedia,
  uploadSiteAsset,
} from '../lib/firestoreService';
import { DistrictName } from '../types/property';
import {
  CoreLeader,
  HeroMediaType,
  JobClip,
  SiteMediaConfig,
} from '../types/siteMedia';

interface SiteMediaManagerProps {
  adminUid: string;
  initialMedia: SiteMediaConfig;
  initialClips: JobClip[];
  onSiteMediaChanged: (next: SiteMediaConfig) => void;
  onJobClipsChanged: (next: JobClip[]) => void;
  onFlashMessage: (msg: string) => void;
}

export const SiteMediaManager: React.FC<SiteMediaManagerProps> = ({
  adminUid,
  initialMedia,
  initialClips,
  onSiteMediaChanged,
  onJobClipsChanged,
  onFlashMessage,
}) => {
  const [heroMediaType, setHeroMediaType] = useState<HeroMediaType>(initialMedia.heroMediaType);
  const [heroMediaUrl, setHeroMediaUrl] = useState(initialMedia.heroMediaUrl);
  const [musicTitle, setMusicTitle] = useState(initialMedia.musicTitle);
  const [musicUrl, setMusicUrl] = useState(initialMedia.musicUrl);
  const [leaders, setLeaders] = useState<[CoreLeader, CoreLeader, CoreLeader]>(initialMedia.leaders);
  const [clips, setClips] = useState<JobClip[]>(initialClips);

  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [savingMedia, setSavingMedia] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [mediaSavedNote, setMediaSavedNote] = useState('');

  // Job Done Video Clip creation form state
  const [clipTitle, setClipTitle] = useState('');
  const [clipDistrict, setClipDistrict] = useState<DistrictName>('Maitama');
  const [clipNote, setClipNote] = useState('');
  const [clipVideoUrl, setClipVideoUrl] = useState('');
  const [clipFile, setClipFile] = useState<File | null>(null);
  const [savingClip, setSavingClip] = useState(false);
  const [clipError, setClipError] = useState('');

  useEffect(() => {
    setHeroMediaType(initialMedia.heroMediaType);
    setHeroMediaUrl(initialMedia.heroMediaUrl);
    setMusicTitle(initialMedia.musicTitle);
    setMusicUrl(initialMedia.musicUrl);
    setLeaders(initialMedia.leaders);
  }, [initialMedia]);

  useEffect(() => {
    setClips(initialClips);
  }, [initialClips]);

  const formatUploadError = (err: unknown, fallback: string): string => {
    const msg = err instanceof Error ? err.message : '';
    if (msg && !msg.includes('storage/')) return msg;
    return `${fallback} Check Firebase Storage rules in your console, or paste a direct https:// link.`;
  };

  const handleHeroFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setMediaError('');
    setUploadingSlot('hero');
    try {
      const detectedType: HeroMediaType = file.type.startsWith('video/') ? 'video' : 'image';
      const url = await uploadSiteAsset(file, 'hero', 'hero-backdrop');
      setHeroMediaType(detectedType);
      setHeroMediaUrl(url);
      onFlashMessage(`Hero ${detectedType} uploaded. Click "Save Site Media & Team" to publish.`);
    } catch (err) {
      setMediaError(formatUploadError(err, 'Hero media upload could not complete.'));
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleMusicFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setMediaError('');
    setUploadingSlot('music');
    try {
      const url = await uploadSiteAsset(file, 'music', 'site-music');
      setMusicUrl(url);
      if (!musicTitle.trim() || musicTitle === 'HavenNaija Lounge Audio') {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 60);
        if (cleanTitle) setMusicTitle(cleanTitle);
      }
      onFlashMessage('Audio track uploaded. Click "Save Site Media & Team" to publish.');
    } catch (err) {
      setMediaError(formatUploadError(err, 'Music upload could not complete.'));
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleLeaderPhotoUpload = async (leaderIndex: 0 | 1 | 2, file: File | undefined) => {
    if (!file) return;
    setMediaError('');
    setUploadingSlot(`leader-${leaderIndex + 1}`);
    try {
      const url = await uploadSiteAsset(file, 'leaders', `leader-${leaderIndex + 1}`);
      setLeaders((prev) => {
        const copy: [CoreLeader, CoreLeader, CoreLeader] = [
          { ...prev[0] },
          { ...prev[1] },
          { ...prev[2] },
        ];
        copy[leaderIndex].imageUrl = url;
        return copy;
      });
      onFlashMessage(`Leader ${leaderIndex + 1} portrait uploaded. Click Save to publish.`);
    } catch (err) {
      setMediaError(formatUploadError(err, 'Leader portrait upload could not complete.'));
    } finally {
      setUploadingSlot(null);
    }
  };

  const updateLeaderField = (
    leaderIndex: 0 | 1 | 2,
    field: 'name' | 'role' | 'imageUrl',
    value: string,
  ) => {
    setLeaders((prev) => {
      const copy: [CoreLeader, CoreLeader, CoreLeader] = [
        { ...prev[0] },
        { ...prev[1] },
        { ...prev[2] },
      ];
      copy[leaderIndex][field] = value;
      return copy;
    });
  };

  const handleSaveSiteMedia = async () => {
    setMediaError('');
    setMediaSavedNote('');

    const trimmedHero = heroMediaUrl.trim();
    if (trimmedHero && !trimmedHero.startsWith('https://') && !trimmedHero.startsWith('/')) {
      setMediaError('Hero media URL must start with https://.');
      return;
    }
    const trimmedMusic = musicUrl.trim();
    if (trimmedMusic && !trimmedMusic.startsWith('https://') && !trimmedMusic.startsWith('/')) {
      setMediaError('Background music URL must start with https://.');
      return;
    }
    for (let i = 0; i < 3; i++) {
      const img = leaders[i].imageUrl.trim();
      if (img && !img.startsWith('https://') && !img.startsWith('/')) {
        setMediaError(`Core Leader ${i + 1} portrait URL must start with https://.`);
        return;
      }
    }

    const nextConfig: SiteMediaConfig = {
      heroMediaType: trimmedHero ? (heroMediaType === 'none' ? 'image' : heroMediaType) : 'none',
      heroMediaUrl: trimmedHero,
      musicTitle: musicTitle.trim() || 'HavenNaija Lounge Audio',
      musicUrl: trimmedMusic,
      leaders: [
        { ...leaders[0], imageUrl: leaders[0].imageUrl.trim() },
        { ...leaders[1], imageUrl: leaders[1].imageUrl.trim() },
        { ...leaders[2], imageUrl: leaders[2].imageUrl.trim() },
      ],
    };

    setSavingMedia(true);
    try {
      await saveSiteMedia(nextConfig, adminUid);
      onSiteMediaChanged(nextConfig);
      setMediaSavedNote('Published live to homepage.');
      onFlashMessage('Site media and 3 Core Leaders updated live.');
    } catch {
      setMediaError('Could not save site media settings. Verify your Firestore rules and try again.');
    } finally {
      setSavingMedia(false);
    }
  };

  const handleAddJobClip = async (e: React.FormEvent) => {
    e.preventDefault();
    setClipError('');
    if (clipTitle.trim().length < 3) {
      setClipError('Please enter a short title for this completed job clip.');
      return;
    }
    if (!clipFile && !clipVideoUrl.trim()) {
      setClipError('Please upload a video file (MP4, WebM, MOV) or paste an https:// video URL.');
      return;
    }

    setSavingClip(true);
    try {
      let finalVideoUrl = clipVideoUrl.trim();
      if (clipFile) {
        setUploadingSlot('jobClip');
        try {
          finalVideoUrl = await uploadSiteAsset(clipFile, 'jobClips', clipDistrict);
        } catch (err) {
          setClipError(formatUploadError(err, 'Video clip upload could not complete.'));
          return;
        } finally {
          setUploadingSlot(null);
        }
      } else if (!finalVideoUrl.startsWith('https://') && !finalVideoUrl.startsWith('/')) {
        setClipError('Video URL must start with https://.');
        return;
      }

      const id = await createJobClip(
        {
          title: clipTitle.trim(),
          district: clipDistrict,
          videoUrl: finalVideoUrl,
          completionNote: clipNote.trim(),
        },
        adminUid,
      );

      const newClip: JobClip = {
        id,
        title: clipTitle.trim(),
        district: clipDistrict,
        videoUrl: finalVideoUrl,
        completionNote: clipNote.trim(),
        completedDate: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      };
      const nextClips = [newClip, ...clips];
      setClips(nextClips);
      onJobClipsChanged(nextClips);
      setClipTitle('');
      setClipNote('');
      setClipVideoUrl('');
      setClipFile(null);
      onFlashMessage('Job done video clip published to homepage.');
    } catch {
      setClipError('Could not save job done video clip. Please try again.');
    } finally {
      setUploadingSlot(null);
      setSavingClip(false);
    }
  };

  const handleDeleteClip = async (id: string) => {
    try {
      await deleteJobClip(id);
      const nextClips = clips.filter((c) => c.id !== id);
      setClips(nextClips);
      onJobClipsChanged(nextClips);
      onFlashMessage('Job done video clip removed.');
    } catch {
      setClipError('Could not delete video clip.');
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Hero Background Media */}
      <section className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1B4332] flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              <span>Hero background image or video</span>
            </h2>
            <p className="text-sm text-[#414844] mt-1">
              Appears behind &ldquo;Verified Abuja homes, with every naira disclosed upfront.&rdquo; with a clean light veil so the headline remains sharp.
            </p>
          </div>
          {heroMediaUrl && (
            <button
              type="button"
              onClick={() => {
                setHeroMediaUrl('');
                setHeroMediaType('none');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#BA1A1A] border border-[#C1C8C2] hover:border-[#BA1A1A] rounded-[8px] cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Backdrop</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'none', label: 'No Backdrop (Plain White)' },
              { id: 'image', label: 'Background Image' },
              { id: 'video', label: 'Looping Video' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setHeroMediaType(opt.id)}
              className={`px-3.5 py-2 text-xs rounded-[8px] border cursor-pointer transition-colors ${
                heroMediaType === opt.id
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-[#F7F9F7] text-[#202B25] border-[#C1C8C2] hover:border-[#1B4332]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="space-y-3">
            <label className="flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-[#1B4332] bg-[#EBF3EC] border border-[#1B4332]/30 hover:bg-[#DDE4DE] rounded-[8px] cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>
                {uploadingSlot === 'hero'
                  ? 'Uploading hero media…'
                  : 'Upload Image or Video (JPG/PNG/WebP/MP4/WebM)'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                className="sr-only"
                onChange={(e) => {
                  void handleHeroFileUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>

            <div className="relative">
              <Link2 className="w-4 h-4 text-[#717973] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={heroMediaUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setHeroMediaUrl(val);
                  if (val.trim() && heroMediaType === 'none') {
                    setHeroMediaType(/\.(mp4|webm|mov)(\?|$)/i.test(val) ? 'video' : 'image');
                  }
                }}
                placeholder="Or paste direct https:// image or video URL..."
                className="w-full h-10 pl-9 pr-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
              />
            </div>
          </div>

          {/* Live Headline Contrast Preview */}
          <div className="relative rounded-[12px] overflow-hidden border border-[#C1C8C2] h-40 bg-[#FFFFFF] flex items-center px-5">
            {heroMediaType !== 'none' && heroMediaUrl && (
              <div className="absolute inset-0 pointer-events-none">
                {heroMediaType === 'video' ? (
                  <video
                    src={heroMediaUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={heroMediaUrl}
                    alt="Hero backdrop preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/94 via-[#FFFFFF]/84 to-[#FFFFFF]/55" />
              </div>
            )}
            <div className="relative z-10 max-w-xs">
              <p className="text-[11px] text-[#414844]">Abuja AMAC · Preview</p>
              <p className="font-display text-xl font-bold text-[#1B4332] leading-tight mt-0.5">
                Verified Abuja homes, with every naira disclosed upfront.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Background Music Track */}
      <section className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1B4332] flex items-center gap-2">
              <Music className="w-5 h-5" />
              <span>Background music player</span>
            </h2>
            <p className="text-sm text-[#414844] mt-1">
              Powers the small booming equalizer button at the top of the menu bar so visitors can play or pause your soundtrack.
            </p>
          </div>
          {musicUrl && (
            <button
              type="button"
              onClick={() => setMusicUrl('')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#BA1A1A] border border-[#C1C8C2] hover:border-[#BA1A1A] rounded-[8px] cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remove Track</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[#414844] mb-1">Track Title</label>
              <input
                type="text"
                value={musicTitle}
                onChange={(e) => setMusicTitle(e.target.value)}
                placeholder="e.g. Abuja Sunset Afro-Lounge"
                className="w-full h-10 px-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
              />
            </div>

            <label className="flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-[#1B4332] bg-[#EBF3EC] border border-[#1B4332]/30 hover:bg-[#DDE4DE] rounded-[8px] cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>
                {uploadingSlot === 'music'
                  ? 'Uploading audio…'
                  : 'Upload Audio File (MP3, WAV, M4A, OGG)'}
              </span>
              <input
                type="file"
                accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/m4a,audio/ogg,audio/aac,.mp3,.wav,.m4a,.ogg,.aac"
                className="sr-only"
                onChange={(e) => {
                  void handleMusicFileUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>

            <div className="relative">
              <Link2 className="w-4 h-4 text-[#717973] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={musicUrl}
                onChange={(e) => setMusicUrl(e.target.value)}
                placeholder="Or paste direct https:// MP3 / audio link..."
                className="w-full h-10 pl-9 pr-3 bg-[#F7F9F7] border border-[#C1C8C2] rounded-[8px] text-sm"
              />
            </div>
          </div>

          <div className="bg-[#F7F9F7] border border-[#DDE4DE] rounded-[12px] p-4 flex flex-col justify-center gap-2">
            <p className="text-xs font-medium text-[#1B4332]">Preview track</p>
            {musicUrl ? (
              <audio src={musicUrl} controls className="w-full" />
            ) : (
              <p className="text-xs text-[#717973] leading-relaxed">
                No audio track uploaded yet. Upload an MP3/WAV/M4A file (under 20 MB) or paste an HTTPS audio link, then save below.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 3. Three Core Leaders */}
      <section className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1B4332] flex items-center gap-2">
            <UserRound className="w-5 h-5" />
            <span>3 core leaders</span>
          </h2>
          <p className="text-sm text-[#414844] mt-1">
            Displayed near the bottom of your homepage with portrait photo, full name, and post held.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {leaders.map((leader, idx) => {
            const leaderIdx = idx as 0 | 1 | 2;
            const slotId = `leader-${idx + 1}`;
            return (
              <div
                key={leader.id}
                className="bg-[#F7F9F7] border border-[#C1C8C2] rounded-[12px] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#1B4332] font-medium">
                    Leader 0{idx + 1}
                  </span>
                  {leader.imageUrl && (
                    <button
                      type="button"
                      onClick={() => updateLeaderField(leaderIdx, 'imageUrl', '')}
                      className="text-xs text-[#BA1A1A] hover:underline cursor-pointer"
                    >
                      Clear Photo
                    </button>
                  )}
                </div>

                <div className="aspect-[4/3] rounded-[10px] overflow-hidden bg-[#EBF3EC] border border-[#DDE4DE] flex items-center justify-center">
                  {leader.imageUrl ? (
                    <img
                      src={leader.imageUrl}
                      alt={leader.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="text-center text-[#414844] px-3">
                      <UserRound className="w-8 h-8 mx-auto text-[#1B4332]/60 mb-1" />
                      <p className="text-[11px]">No portrait uploaded</p>
                    </div>
                  )}
                </div>

                <label className="flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-medium text-[#1B4332] bg-[#FFFFFF] border border-[#1B4332]/40 hover:bg-[#EBF3EC] rounded-[8px] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingSlot === slotId ? 'Uploading…' : 'Upload Portrait Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      void handleLeaderPhotoUpload(leaderIdx, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>

                <input
                  type="url"
                  value={leader.imageUrl}
                  onChange={(e) => updateLeaderField(leaderIdx, 'imageUrl', e.target.value)}
                  placeholder="Or https:// portrait URL"
                  className="w-full h-9 px-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-xs"
                />

                <div>
                  <label className="block text-[11px] text-[#414844] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={leader.name}
                    onChange={(e) => updateLeaderField(leaderIdx, 'name', e.target.value)}
                    placeholder="e.g. Ibrahim Ahmad"
                    className="w-full h-9 px-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#414844] mb-1">Post Held / Role</label>
                  <input
                    type="text"
                    value={leader.role}
                    onChange={(e) => updateLeaderField(leaderIdx, 'role', e.target.value)}
                    placeholder="e.g. Managing Director"
                    className="w-full h-9 px-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-sm"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {mediaError && (
          <p role="alert" className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/60 px-3.5 py-2.5 rounded-[8px]">
            {mediaError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#DDE4DE]">
          <button
            type="button"
            disabled={savingMedia || uploadingSlot !== null}
            onClick={() => void handleSaveSiteMedia()}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] cursor-pointer disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{savingMedia ? 'Saving…' : 'Save Site Media & Team'}</span>
          </button>
          {mediaSavedNote && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#0E3727]">
              <CheckCircle2 className="w-4 h-4 text-[#1B4332]" />
              {mediaSavedNote}
            </span>
          )}
        </div>
      </section>

      {/* 4. Job Done Video Clips */}
      <section className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1B4332] flex items-center gap-2">
            <Clapperboard className="w-5 h-5" />
            <span>Job done video clips</span>
          </h2>
          <p className="text-sm text-[#414844] mt-1">
            Upload short walkthrough or key-handover video clips to showcase completed Abuja jobs directly on the homepage.
          </p>
        </div>

        <form onSubmit={handleAddJobClip} className="bg-[#F7F9F7] border border-[#DDE4DE] rounded-[12px] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#414844] mb-1">Clip Title</label>
              <input
                type="text"
                value={clipTitle}
                onChange={(e) => setClipTitle(e.target.value)}
                placeholder="e.g. Maitama 5-Bedroom Villa Key Handover"
                className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#414844] mb-1">Abuja District</label>
              <select
                value={clipDistrict}
                onChange={(e) => setClipDistrict(e.target.value as DistrictName)}
                className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-sm"
              >
                {DISTRICT_LIST.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#414844] mb-1">Short Completion Note (Optional)</label>
            <textarea
              rows={2}
              value={clipNote}
              onChange={(e) => setClipNote(e.target.value)}
              placeholder="e.g. AGIS title deed verified and keys handed over within 5 days."
              className="w-full p-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <label className="flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-[#1B4332] bg-[#EBF3EC] border border-[#1B4332]/30 hover:bg-[#DDE4DE] rounded-[8px] cursor-pointer transition-colors">
              <Video className="w-4 h-4" />
              <span className="truncate">
                {clipFile ? clipFile.name : 'Choose Video File (MP4, WebM, MOV)'}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setClipFile(f);
                  if (f) setClipVideoUrl('');
                }}
              />
            </label>

            <div className="relative">
              <Link2 className="w-4 h-4 text-[#717973] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={clipVideoUrl}
                onChange={(e) => {
                  setClipVideoUrl(e.target.value);
                  if (e.target.value) setClipFile(null);
                }}
                placeholder="Or paste direct https:// MP4 video URL..."
                className="w-full h-11 pl-9 pr-3 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[8px] text-sm"
              />
            </div>
          </div>

          {clipError && (
            <p role="alert" className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/60 px-3 py-2 rounded-[8px]">
              {clipError}
            </p>
          )}

          <button
            type="submit"
            disabled={savingClip || uploadingSlot === 'jobClip'}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] cursor-pointer disabled:opacity-60 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>
              {uploadingSlot === 'jobClip'
                ? 'Uploading Video…'
                : savingClip
                ? 'Publishing…'
                : 'Publish Video Clip'}
            </span>
          </button>
        </form>

        {clips.length === 0 ? (
          <p className="text-sm text-[#717973]">
            No job done video clips published yet. Upload your first completed handover above.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clips.map((clip) => (
              <div
                key={clip.id}
                className="bg-[#F7F9F7] border border-[#C1C8C2] rounded-[12px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#143326]">
                  <video
                    src={clip.videoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] text-[#717973]">
                      {clip.district} · {clip.completedDate}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#202B25] leading-snug mt-0.5">
                      {clip.title}
                    </h3>
                    {clip.completionNote && (
                      <p className="text-xs text-[#414844] mt-1">{clip.completionNote}</p>
                    )}
                  </div>
                  <div className="pt-2 border-t border-[#DDE4DE] flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleDeleteClip(clip.id)}
                      className="inline-flex items-center gap-1 text-xs text-[#BA1A1A] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Clip</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
