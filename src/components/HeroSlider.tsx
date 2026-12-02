import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/initialStoreData';
import { ImageWithFallback } from './BrandMark';

interface HeroSliderProps {
  onSelectCategory: (category: string) => void;
  onExploreOffers: () => void;
}

export function HeroSlider({ onSelectCategory, onExploreOffers }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      aria-label="Featured Collections Slider"
      className="relative w-full overflow-hidden bg-[#0E4D2D]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Full-Width Slide Stage */}
      <div className="relative w-full h-[380px] sm:h-[470px] lg:h-[540px]">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <ImageWithFallback
                src={slide.image}
                alt={slide.headline}
                className="w-full h-full object-cover"
              />

              <div className={`absolute inset-0 bg-gradient-to-r ${slide.accentGradient}`} />

              {/* Compact Editorial Copy Inside Banner */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-14 pb-10 sm:pb-8">
                  <div className="max-w-lg text-white">
                    <p className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#F2B705]">
                      {slide.kicker}
                    </p>

                    <h1
                      className="font-display font-bold mt-2 leading-[1.06] text-white"
                      style={{
                        fontSize: 'clamp(1.9rem, 4vw, 3.6rem)',
                        textWrap: 'balance',
                      }}
                    >
                      {slide.headline}
                    </h1>

                    <p className="mt-2.5 text-xs sm:text-sm text-white/90 leading-relaxed max-w-md line-clamp-2">
                      {slide.subtext}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectCategory(slide.targetCategory)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 bg-[#F2B705] text-[#0E2417] text-[11px] sm:text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#DFA700] transition-colors cursor-pointer shadow-md whitespace-nowrap"
                      >
                        {slide.ctaLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={onExploreOffers}
                        className="inline-flex items-center px-4 py-2 sm:px-5 sm:py-2.5 bg-white/15 backdrop-blur-sm border border-white/35 text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Offers
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Bottom Footer Controls Bar inside Banner (Indicators + Prev/Next Arrows at bottom) */}
        <div className="absolute bottom-3.5 sm:bottom-5 left-0 right-0 z-20">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 flex items-center justify-between">
            {/* Slide Dots */}
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex ? 'w-8 bg-[#F2B705]' : 'w-2 bg-white/55 hover:bg-white'
                  }`}
                />
              ))}
            </div>

            {/* Bottom Prev / Next Arrows */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 text-[#0E4D2D] hover:bg-[#F2B705] hover:text-[#0E2417] flex items-center justify-center shadow transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 text-[#0E4D2D] hover:bg-[#F2B705] hover:text-[#0E2417] flex items-center justify-center shadow transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
