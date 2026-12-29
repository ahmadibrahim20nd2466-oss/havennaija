import React from 'react';
import { UserRound } from 'lucide-react';
import { CoreLeader } from '../types/siteMedia';

interface CoreLeadersSectionProps {
  leaders: [CoreLeader, CoreLeader, CoreLeader];
}

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && /[a-zA-Z]/.test(w[0]));
  if (words.length === 0) return 'HN';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export const CoreLeadersSection: React.FC<CoreLeadersSectionProps> = ({ leaders }) => {
  return (
    <section id="leadership" className="py-14 lg:py-20 bg-[#F7F9F7] border-t border-[#DDE4DE]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs text-[#414844] mb-1.5 tracking-[0.01em]">
            HavenNaija Abuja <span aria-hidden="true" className="mx-1.5 text-[#C1C8C2]">·</span> Leadership
          </p>
          <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-[34px] sm:leading-[44px] tracking-[-0.015em] text-[#1B4332]">
            Our 3 core leaders
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#414844] leading-relaxed">
            The leadership team overseeing title verification, on-site inspections, and transparent Abuja property transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {leaders.map((leader, idx) => {
            const hasPhoto = Boolean(leader.imageUrl);
            const initials = getInitials(leader.name);
            return (
              <article
                key={leader.id}
                className="bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/5] bg-[#EBF3EC] overflow-hidden relative">
                  {hasPhoto ? (
                    <img
                      src={leader.imageUrl}
                      alt={`${leader.name}, ${leader.role}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#EBF3EC] to-[#DDE4DE]/80 text-[#1B4332] px-6 text-center">
                      <div className="w-20 h-20 rounded-full border border-[#1B4332]/20 bg-[#FFFFFF]/80 inline-flex items-center justify-center mb-3">
                        <UserRound className="w-9 h-9 text-[#1B4332]/75 stroke-[1.5]" />
                      </div>
                      <span className="font-display text-2xl font-bold tracking-wide text-[#1B4332]">
                        {initials}
                      </span>
                      <span className="font-mono text-[11px] text-[#414844] mt-1">
                        Leader 0{idx + 1} · Upload portrait in Admin
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="w-8 h-[2px] bg-[#D4AF37] mb-3" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-semibold text-[#1B4332] leading-snug">
                      {leader.name || `Core Leader ${idx + 1}`}
                    </h3>
                    <p className="text-sm text-[#414844] mt-1.5 leading-relaxed">
                      {leader.role || 'Executive Leadership'}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
