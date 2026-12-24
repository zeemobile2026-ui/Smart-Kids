import type { CSSProperties } from 'react';
import { Check, Crown, Star } from 'lucide-react';
import { KHMER_CONSONANTS } from '../data/consonants';
import type { ProgressState } from '../types';

interface AlphabetGridPageProps {
  selectedId: string;
  progress: ProgressState;
  onSelectLetter: (id: string) => void;
}

interface CandyPalette {
  fill: string;
  edge: string;
  edgeDeep: string;
  border: string;
  cardLip: string;
  tint: string;
  shadow: string;
}

// Vibrant picture-book candy palette cycling smoothly like the reference chart
const CANDY_PALETTES: CandyPalette[] = [
  {
    fill: '#FF362E',
    edge: '#DF1D18',
    edgeDeep: '#B31210',
    border: '#FF857D',
    cardLip: '#F5ABA6',
    tint: '#FFF5F3',
    shadow: 'rgba(235, 76, 68, 0.22)',
  },
  {
    fill: '#FF9900',
    edge: '#E07400',
    edgeDeep: '#B55500',
    border: '#FFC05E',
    cardLip: '#F5CB84',
    tint: '#FFF9EC',
    shadow: 'rgba(235, 145, 20, 0.22)',
  },
  {
    fill: '#1EC93B',
    edge: '#149E2C',
    edgeDeep: '#0D7820',
    border: '#72DF80',
    cardLip: '#9BE0A0',
    tint: '#F3FFF3',
    shadow: 'rgba(34, 178, 58, 0.22)',
  },
  {
    fill: '#139BFF',
    edge: '#0075E0',
    edgeDeep: '#0056AD',
    border: '#6AC3FF',
    cardLip: '#9CD2FA',
    tint: '#F2FAFF',
    shadow: 'rgba(18, 138, 240, 0.22)',
  },
  {
    fill: '#FF2E97',
    edge: '#D9147A',
    edgeDeep: '#AD0B60',
    border: '#F98BC3',
    cardLip: '#F5AED2',
    tint: '#FFF4FA',
    shadow: 'rgba(232, 46, 140, 0.22)',
  },
  {
    fill: '#8E2DE2',
    edge: '#6F1CC2',
    edgeDeep: '#521194',
    border: '#C494F7',
    cardLip: '#D4B0FA',
    tint: '#FAF5FF',
    shadow: 'rgba(136, 42, 218, 0.22)',
  },
];

const TITLE_SEGMENTS: Array<{ text: string; color: string; deep: string }> = [
  { text: 'ជ្រើស', color: '#148BFF', deep: '#0B5BB3' },
  { text: 'រើស', color: '#FF362E', deep: '#B31914' },
  { text: 'អក្សរ ', color: '#FF9900', deep: '#B85F00' },
  { text: 'ក', color: '#1EC93B', deep: '#107D23' },
  { text: ' ដល់ ', color: '#FF2E97', deep: '#B01262' },
  { text: 'អ', color: '#8E2DE2', deep: '#591696' },
];

export function AlphabetGridPage({
  selectedId,
  progress,
  onSelectLetter,
}: AlphabetGridPageProps) {
  const masteredSet = new Set(progress.drawnMasteredIds);

  return (
    <div className="mx-auto max-w-3xl px-2.5 py-4 sm:px-4 sm:py-6 md:px-6 md:py-8">
      <section
        aria-labelledby="consonant-grid-title"
        className="storybook-alphabet-section candy-khmer-font relative overflow-hidden rounded-[28px] px-3 pt-4 pb-28 sm:rounded-[34px] sm:px-5 sm:pt-5 sm:pb-36 md:px-7 md:pt-6 md:pb-44"
      >
        {/* Full sky, fluffy clouds & rainbow backdrop */}
        <img
          src="/assets/storybook/sky-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-full w-full object-cover object-top opacity-95 hover:scale-100 hover:rotate-0 hover:filter-none"
          style={{ borderRadius: 0, transition: 'none', filter: 'none', transform: 'none' }}
        />

        {/* Rolling green meadow, daisies, stacked books & yellow pencil */}
        <img
          src="/assets/storybook/meadow.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] w-full select-none object-cover object-bottom hover:scale-100 hover:rotate-0 hover:filter-none"
          style={{ borderRadius: 0, transition: 'none', filter: 'none', transform: 'none' }}
        />

        {/* Cute waving kitten perched cleanly on the bottom-right meadow */}
        <img
          src="/assets/storybook/kitten.png"
          alt="កូនឆ្មាគួរឱ្យស្រឡាញ់"
          className="storybook-mascot pointer-events-none absolute bottom-3 right-[12%] z-[4] w-24 select-none sm:bottom-4 sm:right-[14%] sm:w-32 md:bottom-5 md:right-[15%] md:w-36"
          style={{ borderRadius: 0 }}
        />

        {/* Little decorative golden stars twinkling near the kitten */}
        <Star
          aria-hidden="true"
          className="pointer-events-none absolute bottom-24 right-[30%] z-[3] h-5 w-5 fill-[#FFD93D] text-[#E6A200] drop-shadow-sm sm:bottom-28 sm:right-[33%] sm:h-7 sm:w-7"
        />
        <Star
          aria-hidden="true"
          className="pointer-events-none absolute bottom-28 right-[8%] z-[3] h-4 w-4 fill-[#FFE066] text-[#E6A200] drop-shadow-sm sm:bottom-32 sm:right-[10%] sm:h-5 sm:w-5"
        />

        {/* Header Scene: Boy mascot | Cloud title plaque + wood sign | Girl mascot + 33/33 */}
        <div className="relative z-10 mb-4 sm:mb-6">
          {/* Top-right floating 33 / 33 cloud counter above the rainbow & girl */}
          <div className="mb-1.5 flex justify-end sm:mb-1">
            <span
              className="storybook-counter-cloud inline-flex items-center rounded-full px-3.5 py-1 text-base font-bold tabular-nums sm:px-4 sm:py-1 sm:text-lg"
              aria-label={`គូរត្រូវ ${masteredSet.size} លើ 33`}
            >
              {`${masteredSet.size} / 33`}
            </span>
          </div>

          <div className="flex items-end justify-center gap-1 sm:gap-3">
            {/* Left mascot: smiling boy giving thumbs up */}
            <img
              src="/assets/storybook/boy.png"
              alt="កុមារារីករាយ"
              className="storybook-mascot hidden h-24 w-auto shrink-0 select-none sm:block md:h-28"
              style={{ borderRadius: 0 }}
            />

            {/* Center: Fluffy white cloud title plaque + wooden instruction banner */}
            <div className="flex min-w-0 flex-1 flex-col items-center">
              <div className="storybook-cloud-banner relative inline-flex max-w-full flex-wrap items-center justify-center rounded-[36px] px-4 py-2 sm:rounded-[44px] sm:px-7 sm:py-3">
                {/* Tiny golden crown tilted on top-left corner of title cloud */}
                <Crown
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-2 -top-4 h-7 w-7 -rotate-12 fill-[#FFD43B] text-[#C97B00] drop-shadow-sm sm:-left-3 sm:-top-5 sm:h-9 sm:w-9"
                />

                <h1
                  id="consonant-grid-title"
                  className="text-center text-[23px] font-bold leading-tight sm:text-[29px] md:text-[33px]"
                >
                  {TITLE_SEGMENTS.map((seg, idx) => (
                    <span
                      key={idx}
                      className="storybook-title-glyph"
                      style={
                        {
                          color: seg.color,
                          '--title-deep': seg.deep,
                        } as CSSProperties
                      }
                    >
                      {seg.text}
                    </span>
                  ))}
                </h1>
              </div>

              {/* Wooden signpost subtitle banner */}
              <div className="storybook-wood-sign -mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-2xl px-3.5 py-2 sm:-mt-2 sm:gap-2 sm:px-5 sm:py-2">
                <Star
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 fill-[#FFE066] text-[#8C4F00] sm:h-4 sm:w-4"
                />
                <p className="storybook-wood-text text-center font-khmer text-xs font-bold leading-relaxed sm:text-[13px]">
                  ចុចលើតួអក្សរណាមួយ ដើម្បីមើលមេរៀន គំនូរ រូបភាព និងស្តាប់សំឡេង
                </p>
                <Star
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 fill-[#FFE066] text-[#8C4F00] sm:h-4 sm:w-4"
                />
              </div>
            </div>

            {/* Right mascot: smiling girl waving happily */}
            <img
              src="/assets/storybook/girl.png"
              alt="កុមារីរីករាយ"
              className="storybook-mascot hidden h-24 w-auto shrink-0 select-none sm:block md:h-28"
              style={{ borderRadius: 0 }}
            />
          </div>
        </div>

        {/* 5-column storybook chart grid (rows 1–6 full, row 7 has ហ ឡ អ beside the waving kitten!) */}
        <div className="relative z-10 grid grid-cols-5 gap-2 sm:gap-3 md:gap-3.5">
          {KHMER_CONSONANTS.map((c, index) => {
            const active = c.id === selectedId;
            const mastered = masteredSet.has(c.id);
            const palette = CANDY_PALETTES[index % CANDY_PALETTES.length];
            const cardVars = {
              '--candy-fill': palette.fill,
              '--candy-edge': palette.edge,
              '--candy-edge-deep': palette.edgeDeep,
              '--candy-border': palette.border,
              '--candy-card-lip': palette.cardLip,
              '--candy-tint': palette.tint,
              '--candy-shadow': palette.shadow,
            } as CSSProperties;

            return (
              <button
                key={c.id}
                type="button"
                aria-label={`អក្សរ ${c.char} (${c.word})`}
                onClick={() => onSelectLetter(c.id)}
                className={`candy-letter-card group relative flex min-h-[68px] items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5BB3] sm:min-h-[82px] md:min-h-[90px] ${
                  mastered
                    ? 'candy-letter-card-mastered'
                    : active
                      ? 'candy-letter-card-active'
                      : ''
                }`}
                style={cardVars}
              >
                {/* Top glossy specular curve */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[17px]"
                >
                  <span className="candy-card-gloss absolute inset-x-1.5 top-1 h-[38%] rounded-t-[14px] rounded-b-[50%]" />
                </span>

                {/* Juicy 3D glossy Khmer letter */}
                <span className="candy-letter-glyph relative z-10 select-none text-[32px] leading-none transition-transform duration-150 group-hover:scale-110 sm:text-[42px] md:text-[48px]">
                  {c.char}
                </span>

                {/* Cute solid green circular checkmark badge */}
                {mastered && (
                  <span
                    aria-hidden="true"
                    className="candy-check-badge absolute -right-1.5 -top-1.5 z-20 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white sm:h-6 sm:w-6"
                  >
                    <Check className="h-3 w-3 text-white sm:h-3.5 sm:w-3.5" strokeWidth={3.5} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
