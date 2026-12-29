export type HeroMediaType = 'none' | 'image' | 'video';

export interface CoreLeader {
  id: 1 | 2 | 3;
  name: string;
  role: string;
  imageUrl: string;
}

export interface SiteMediaConfig {
  heroMediaType: HeroMediaType;
  heroMediaUrl: string;
  musicTitle: string;
  musicUrl: string;
  leaders: [CoreLeader, CoreLeader, CoreLeader];
}

export interface JobClip {
  id: string;
  title: string;
  district:
    | 'Wuse II'
    | 'Maitama'
    | 'Guzape'
    | 'Gwarinpa'
    | 'Jabi'
    | 'Katampe'
    | 'Lugbe'
    | 'Lokogoma';
  videoUrl: string;
  completionNote: string;
  completedDate: string;
}

export const DEFAULT_SITE_MEDIA: SiteMediaConfig = {
  heroMediaType: 'none',
  heroMediaUrl: '',
  musicTitle: 'HavenNaija Lounge Audio',
  musicUrl: '',
  leaders: [
    {
      id: 1,
      name: 'Founder & Managing Lead',
      role: 'Chief Executive Officer',
      imageUrl: '',
    },
    {
      id: 2,
      name: 'Head of Verification',
      role: 'Director of Legal & AGIS Audit',
      imageUrl: '',
    },
    {
      id: 3,
      name: 'Head of Inspections',
      role: 'Operations & Client Experience Lead',
      imageUrl: '',
    },
  ],
};
