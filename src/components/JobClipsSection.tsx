import React from 'react';
import { Clapperboard, MapPin, Upload } from 'lucide-react';
import { JobClip } from '../types/siteMedia';
import { ResolvedVideo } from './ResolvedVideo';

interface JobClipsSectionProps {
  clips: JobClip[];
  onOpenAdmin: () => void;
}

export const JobClipsSection: React.FC<JobClipsSectionProps> = ({ clips, onOpenAdmin }) => {
  return (
    <section id="handovers" className="py-14 lg:py-20 bg-[#FFFFFF] border-t border-[#DDE4DE]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs text-[#414844] mb-1.5 tracking-[0.01em]">
              Completed jobs <span aria-hidden="true" className="mx-1.5 text-[#C1C8C2]">·</span> Field evidence
            </p>
            <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-[34px] sm:leading-[44px] tracking-[-0.015em] text-[#1B4332]">
              Job done video clips
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#414844] leading-relaxed">
              Short walkthroughs from completed Abuja key handovers, site inspections, and verified client moves.
            </p>
          </div>
          {clips.length > 0 && (
            <p className="font-mono text-xs text-[#717973] tabular-nums shrink-0">
              {clips.length} clip{clips.length === 1 ? '' : 's'} published
            </p>
          )}
        </div>

        {clips.length === 0 ? (
          <div className="bg-[#F7F9F7] border border-dashed border-[#C1C8C2] rounded-[16px] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[#EBF3EC] text-[#1B4332] inline-flex items-center justify-center shrink-0">
                <Clapperboard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-[#1B4332]">
                  Handover video clips ready to upload
                </h3>
                <p className="text-sm text-[#414844] mt-1 max-w-xl leading-relaxed">
                  Share short MP4, WebM, or MOV walkthrough clips of completed jobs and verified handovers. Published clips play right here for prospective clients.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#1B4332] bg-[#FFFFFF] border border-[#1B4332] hover:bg-[#EBF3EC] rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload in Admin Portal</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clips.map((clip) => (
              <article
                key={clip.id}
                className="bg-[#F7F9F7] border border-[#C1C8C2] rounded-[16px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#143326] overflow-hidden">
                  <ResolvedVideo
                    videoUrl={clip.videoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#414844] mb-1.5">
                      <span className="inline-flex items-center gap-1 text-[#1B4332] font-medium">
                        <MapPin className="w-3.5 h-3.5" />
                        {clip.district}
                      </span>
                      <span className="font-mono text-[11px] text-[#717973] tabular-nums">
                        {clip.completedDate}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#202B25] leading-snug">
                      {clip.title}
                    </h3>
                    {clip.completionNote && (
                      <p className="text-sm text-[#414844] mt-2 leading-relaxed">
                        {clip.completionNote}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
