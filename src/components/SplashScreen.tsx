import React from 'react';

export const HAVEN_LOGO_SRC = '/assets/aistudio/HavenNaija_Verified_Homes_Logo_7f7d0316.png';

interface SplashScreenProps {
  hasMusic?: boolean;
  soundUnlocked?: boolean;
  onUnlockAudio?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  hasMusic = false,
  soundUnlocked = false,
  onUnlockAudio,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading HavenNaija"
      onClick={onUnlockAudio}
      onTouchStart={onUnlockAudio}
      className="fixed inset-0 z-[100] bg-[#FFFFFF] flex flex-col items-center justify-center px-6 cursor-pointer"
    >
      <div className="flex flex-col items-center gap-7 w-full max-w-[380px]">
        <img
          src={HAVEN_LOGO_SRC}
          alt="HavenNaija — Verified Homes, Zero Stress"
          className="w-[260px] sm:w-[340px] h-auto object-contain animate-splash-logo select-none"
        />

        <div
          aria-hidden="true"
          className="w-52 sm:w-64 h-[3px] rounded-full bg-[#EBF3EC] overflow-hidden"
        >
          <div className="h-full w-full bg-gradient-to-r from-[#1B4332] via-[#1B4332] to-[#D4AF37] animate-splash-progress" />
        </div>

        {hasMusic && !soundUnlocked && (
          <p className="text-xs tracking-[0.04em] text-[#414844]/80 select-none">
            Tap anywhere to start with sound
          </p>
        )}
      </div>
    </div>
  );
};
