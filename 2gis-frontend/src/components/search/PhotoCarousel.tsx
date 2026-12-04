import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { MOTION, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/utils/cn";

interface PhotoCarouselProps {
  photos: string[];
  name: string;
}

export function PhotoCarousel({ photos, name }: PhotoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (!el || prefersReducedMotion()) return;
    animate(el, {
      opacity: [0.35, 1],
      scale: [1.03, 1],
      duration: MOTION.duration.normal,
      ease: MOTION.ease.out,
    });
  }, [currentIndex]);

  if (!photos || photos.length === 0) return null;

  const prev = () => {
    setCurrentIndex((i) => (i - 1 + photos.length) % photos.length);
  };

  const next = () => {
    setCurrentIndex((i) => (i + 1) % photos.length);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-t-2xl group bg-[hsl(var(--secondary))]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          ref={imgRef}
          key={photos[currentIndex]}
          src={photos[currentIndex]}
          alt={`${name} — фото ${currentIndex + 1}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
          <Images className="h-3 w-3" />
          {currentIndex + 1} / {photos.length}
        </div>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Предыдущее фото"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Следующее фото"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
          {photos.slice(0, 6).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Фото ${i + 1}`}
              aria-pressed={i === currentIndex}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(i);
              }}
              className={cn(
                "rounded-full transition-all cursor-pointer",
                i === currentIndex
                  ? "w-4 h-1.5 bg-white"
                  : "w-1.5 h-1.5 bg-white/60 hover:bg-white/85"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
