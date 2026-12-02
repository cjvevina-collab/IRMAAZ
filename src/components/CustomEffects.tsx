import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[3px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full transition-[width] duration-75"
        style={{
          width: `${progress}%`,
          background:
            'linear-gradient(90deg, #0E4D2D 0%, #0D9488 28%, #F2B705 58%, #E11D48 82%, #7C3AED 100%)',
        }}
      />
    </div>
  );
}

/**
 * Ambient Lightning / Soft Spotlight Cursor Aura
 * Replaces the ring cursor with a soft luminous radial glow trailing behind the cursor.
 */
export function AmbientCursorGlow() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let targetX = -400;
    let targetY = -400;
    let curX = -400;
    let curY = -400;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const onLeave = () => {
      targetX = -500;
      targetY = -500;
    };

    const loop = () => {
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden hidden lg:block"
    >
      <div
        ref={glowRef}
        className="fixed top-0 left-0 w-[420px] h-[420px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(242,183,5,0.16) 0%, rgba(14,77,45,0.10) 38%, rgba(13,148,136,0.04) 62%, transparent 75%)',
          filter: 'blur(18px)',
        }}
      />
    </div>
  );
}

export function FloatingWhatsAppButton({ phone }: { phone: string }) {
  const cleanDigits = phone.replace(/\D/g, '').replace(/^0/, '92');
  const waUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
    'Assalam-o-Alaikum IRMAAZ STORE, I need assistance with a product.'
  )}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-[#128C7E] text-white text-xs font-bold shadow-[0_10px_25px_rgba(18,140,126,0.38)] hover:bg-[#0E4D2D] hover:-translate-y-0.5 transition-all"
    >
      <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 fill-white/20" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
