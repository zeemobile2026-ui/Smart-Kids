import { useState } from 'react';
import { Star, Volume2, VolumeX } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  muted: boolean;
  stars: number;
  masteredCount: number;
  onToggleMute: () => void;
  onGoHome?: () => void;
}

function SmartKidsLogoMark() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <>
      <span className="smart-kids-logo-frame relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden sm:h-12 sm:w-12">
        {!imgFailed ? (
          <img
            src="/assets/storybook/smart-kids-logo.gif"
            alt="Smart Kids cartoon owl logo"
            width={48}
            height={48}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="smart-kids-logo-gif h-full w-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="smart-kids-wordmark flex h-full w-full items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#4DB8FF] via-[#FF7A70] to-[#FFC83B] text-base font-bold text-white"
          >
            SK
          </span>
        )}
      </span>
      <span className="flex flex-col leading-none">
        <span className="smart-kids-wordmark whitespace-nowrap text-lg font-bold sm:text-[22px]">
          <span className="text-[#167CD2]">Smart</span>{' '}
          <span className="text-[#E8523F]">Kids</span>
        </span>
        <span className="smart-kids-khmer-sub mt-0.5 whitespace-nowrap text-[11.5px] text-[#1D827C] sm:text-[13.5px]">
          រៀនអក្សរវៃឆ្លាត
        </span>
      </span>
    </>
  );
}

export function Header({ muted, stars, masteredCount, onToggleMute, onGoHome }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#EDE4D8] bg-[#FFFBF5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:px-4 md:px-6">
        {onGoHome ? (
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Smart Kids - រៀនអក្សរវៃឆ្លាត"
            className="smart-kids-brand-btn group flex shrink-0 items-center gap-2.5 rounded-2xl py-0.5 pr-2 text-left transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8FE6] sm:gap-3"
          >
            <SmartKidsLogoMark />
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-2.5 py-0.5 sm:gap-3">
            <SmartKidsLogoMark />
          </div>
        )}

        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <div
            aria-label={`ផ្កាយ ${stars} និងគូរត្រូវ ${masteredCount} លើ 33`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EBD6AE] bg-[#FEF9EE] px-3 py-1.5 text-sm font-bold text-[#8E5B10]"
          >
            <Star className="h-4 w-4 fill-[#CF8314] text-[#CF8314]" />
            <span className="tabular-nums">{stars}</span>
            <span className="text-[#C8B28E]">·</span>
            <span className="tabular-nums text-[#1D827C]">{`${masteredCount}/33`}</span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'បើកសំឡេង (Unmute)' : 'បិទសំឡេង (Mute)'}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D827C] ${
              muted
                ? 'border-[#E6C3BC] bg-[#FDF1EE] text-[#B83B2A] hover:bg-[#F9E3DE]'
                : 'border-[#C8DFDC] bg-[#EEF7F6] text-[#1D827C] hover:bg-[#DFEFED]'
            }`}
          >
            {muted ? <VolumeX className="h-4 w-4 shrink-0" /> : <Volume2 className="h-4 w-4 shrink-0" />}
            <span className="hidden sm:inline">{muted ? 'បិទសំឡេង' : 'សំឡេង'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
