import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { VERIFICATION_STEPS } from '../data/properties';

export const VerificationSection: React.FC = () => {
  return (
    <section id="verification" className="bg-[#F7F9F7] py-14 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs text-[#414844] mb-2">
            Our standard <span aria-hidden="true" className="mx-1.5 text-[#C1C8C2]">·</span> Zero guesswork
          </p>
          <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-[34px] sm:leading-[44px] tracking-[-0.015em] text-[#1B4332]">
            How every HavenNaija home gets verified
          </h2>
          <p className="mt-3 text-base text-[#414844] leading-[25px]">
            We only use the word &ldquo;Verified&rdquo; after a property passes legal, physical, and fee-transparency checks conducted by our Abuja field team.
          </p>
        </div>

        {/* Clean 4-column editorial steps separated by hairline top rules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {VERIFICATION_STEPS.map((step) => (
            <div key={step.number} className="border-t-2 border-[#1B4332] pt-5">
              <span className="font-mono text-sm font-medium text-[#735C00] tabular-nums">
                {step.number}.
              </span>
              <h3 className="font-display text-[20px] font-semibold text-[#202B25] mt-2 leading-snug">
                {step.title}
              </h3>
              <p className="text-sm text-[#414844] mt-2.5 leading-[22px]">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Claim-to-Proof Client Testimonial resting cleanly beside standard */}
        <div className="mt-14 bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-2 text-xs text-[#0E3727] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
              <span>Verified tenant story · Wuse II relocation</span>
            </div>
            <blockquote className="font-display text-[22px] sm:text-[26px] leading-[32px] sm:leading-[36px] text-[#202B25]">
              &ldquo;Before HavenNaija, we lost two weekends viewing apartments whose agents doubled the service charge at signing. Here, the exact ₦6.1M Total Package matched our invoice to the last kobo.&rdquo;
            </blockquote>
          </div>
          <div className="lg:col-span-4 lg:border-l lg:border-[#DDE4DE] lg:pl-8 space-y-1">
            <p className="text-base font-medium text-[#1B4332]">Chidinma &amp; Tunde Okafor</p>
            <p className="text-sm text-[#414844]">Senior Product Manager &amp; Civil Engineer</p>
            <p className="text-xs text-[#717973] pt-1 font-mono">
              Moved into Wuse II · Ref HN-ABJ-0389
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
