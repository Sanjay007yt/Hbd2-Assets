import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Music2, Volume2, VolumeX } from 'lucide-react';
import { letterPages, type LetterPage } from '@/data/letter';

type Phase = 'gift' | 'opening' | 'book';

const DUST = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 37) % 101}%`,
  delay: `${(index % 9) * 0.75}s`,
  duration: `${10 + (index % 7) * 2.2}s`,
  drift: `${(index % 2 ? -1 : 1) * (12 + (index % 6) * 8)}px`,
  opacity: `${0.22 + (index % 5) * 0.09}`,
  size: `${index % 4 === 0 ? 3 : 2}px`,
}));

const PAGE_FLIP_PROVIDER = 'css-fallback';
// Integration boundary: when the React Bits Pro package is licensed and installed,
// this provider can be swapped without changing the letter data or navigation API.

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

function BookPage({ page, index, currentPage, dragX, isDragging, finalLineVisible }: {
  page: LetterPage;
  index: number;
  currentPage: number;
  dragX: number;
  isDragging: boolean;
  finalLineVisible: boolean;
}) {
  const isFlipped = index < currentPage;
  const isActive = index === currentPage || (index === currentPage - 1 && dragX > 0);
  let transform = isFlipped ? 'rotateY(-180deg)' : 'rotateY(0deg)';
  if (isDragging && index === currentPage && dragX < 0) {
    transform = `rotateY(${dragX * 180}deg)`;
  }
  if (isDragging && index === currentPage - 1 && dragX > 0) {
    transform = `rotateY(${-180 + dragX * 180}deg)`;
  }
  const pageStyle = {
    zIndex: letterPages.length - index,
    transform,
  } as CSSProperties;

  return (
    <article
      className={`book-page page-${page.id} ${isFlipped ? 'is-flipped' : ''} ${isActive ? 'is-active' : ''} ${isDragging ? 'is-dragging' : ''} ${index === currentPage ? 'page-transition' : ''}`}
      style={pageStyle}
      aria-hidden={index !== currentPage}
      data-testid={`letter-page-${page.id}`}
    >
      <div className="page-content">
        <p className="page-eyebrow">{page.eyebrow}</p>
        <h1 className="page-title">{page.heading}</h1>
        {page.subtitle && <p className="page-subtitle">{page.subtitle}</p>}
        <div className="page-body">
          {page.blocks.map((block, blockIndex) => {
            if (block.type === 'emphasis') {
              return (
                <p className={`page-paragraph ${page.id === 8 ? 'page-focus' : ''}`} key={`${page.id}-block-${blockIndex}`}>
                  {block.text}
                </p>
              );
            }
            return <p className="page-paragraph" key={`${page.id}-block-${blockIndex}`}>{block.text}</p>;
          })}
        </div>
        {page.focus && page.id !== 8 && <p className="page-focus">{page.focus}</p>}
        {page.id === 8 && page.finalLine && finalLineVisible && (
          <p className="page-focus final-line">{page.finalLine}</p>
        )}
        <footer className="page-footer">
          <span>With all my heart</span>
          <span className="page-mark">A.</span>
        </footer>
      </div>
      <span className={`page-decoration decoration-${page.decoration}`} aria-hidden="true" />
    </article>
  );
}

export default function LoveLetterExperience() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('gift');
  const [currentPage, setCurrentPage] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [finalLineVisible, setFinalLineVisible] = useState(false);
  const [finalReveal, setFinalReveal] = useState(false);
  const giftTimer = useRef<number | null>(null);
  const finalTimer = useRef<number | null>(null);
  const animationTimer = useRef<number | null>(null);
  const dragStartX = useRef(0);
  const audioContext = useRef<AudioContext | null>(null);
  const musicGain = useRef<GainNode | null>(null);
  const bookStageRef = useRef<HTMLDivElement>(null);

  const startMusic = useCallback(() => {
    if (audioEnabled || !window.AudioContext) return;
    const context = new window.AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0.018;
    gain.connect(context.destination);
    const low = context.createOscillator();
    const high = context.createOscillator();
    low.type = 'sine';
    high.type = 'sine';
    low.frequency.value = 196;
    high.frequency.value = 293.66;
    low.connect(gain);
    high.connect(gain);
    low.start();
    high.start();
    audioContext.current = context;
    musicGain.current = gain;
    setAudioEnabled(true);
  }, [audioEnabled]);

  const stopMusic = useCallback(() => {
    musicGain.current?.disconnect();
    audioContext.current?.close();
    musicGain.current = null;
    audioContext.current = null;
    setAudioEnabled(false);
  }, []);

  const playTurnSound = useCallback(() => {
    if (!audioEnabled || !audioContext.current) return;
    const context = audioContext.current;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(132, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(88, context.currentTime + 0.13);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.16);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.18);
  }, [audioEnabled]);

  useEffect(() => () => {
    if (giftTimer.current) window.clearTimeout(giftTimer.current);
    if (finalTimer.current) window.clearTimeout(finalTimer.current);
    if (animationTimer.current) window.clearTimeout(animationTimer.current);
    musicGain.current?.disconnect();
    audioContext.current?.close();
  }, []);

  const openGift = () => {
    if (phase !== 'gift') return;
    startMusic();
    setPhase('opening');
    giftTimer.current = window.setTimeout(() => setPhase('book'), reducedMotion ? 200 : 2900);
  };

  const navigate = useCallback((direction: 'next' | 'previous') => {
    if (phase !== 'book' || isAnimating) return;
    const nextPage = direction === 'next' ? currentPage + 1 : currentPage - 1;
    if (nextPage < 0 || nextPage >= letterPages.length) return;
    setCurrentPage(nextPage);
    setDragX(0);
    setIsDragging(false);
    setFinalReveal(false);
    setFinalLineVisible(false);
    setIsAnimating(true);
    playTurnSound();
    animationTimer.current = window.setTimeout(() => setIsAnimating(false), reducedMotion ? 90 : 780);
  }, [currentPage, isAnimating, phase, playTurnSound, reducedMotion]);

  useEffect(() => {
    if (phase !== 'book') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        navigate('next');
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        navigate('previous');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, phase]);

  useEffect(() => {
    if (phase !== 'book' || currentPage !== letterPages.length - 1) {
      setFinalReveal(false);
      return;
    }
    setFinalLineVisible(false);
    finalTimer.current = window.setTimeout(() => {
      setFinalLineVisible(true);
      finalTimer.current = window.setTimeout(() => setFinalReveal(true), reducedMotion ? 300 : 1500);
    }, reducedMotion ? 120 : 850);
    return () => {
      if (finalTimer.current) window.clearTimeout(finalTimer.current);
    };
  }, [currentPage, phase, reducedMotion]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== 'book' || isAnimating) return;
    dragStartX.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging || phase !== 'book') return;
    const width = bookStageRef.current?.getBoundingClientRect().width || 1;
    const distance = (event.clientX - dragStartX.current) / width;
    setDragX(Math.max(-1, Math.min(1, distance)));
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const distance = event.clientX - dragStartX.current;
    const width = bookStageRef.current?.getBoundingClientRect().width || 1;
    const ratio = distance / width;
    setIsDragging(false);
    if (Math.abs(ratio) > 0.18) {
      navigate(ratio < 0 ? 'next' : 'previous');
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width;
    setDragX(0);
    navigate(position > .62 ? 'next' : 'previous');
  };

  return (
    <main className={`experience phase-${phase}`} data-testid="birthday-experience">
      <div className="dust-field" aria-hidden="true">
        {DUST.map((dust, index) => (
          <span
            className="dust"
            key={`dust-${index}`}
            style={{
              left: dust.left,
              bottom: `${-5 - (index % 6) * 7}%`,
              width: dust.size,
              height: dust.size,
              '--delay': dust.delay,
              '--duration': dust.duration,
              '--drift': dust.drift,
              '--opacity': dust.opacity,
            } as CSSProperties}
          />
        ))}
      </div>

      {phase !== 'book' && (
        <section className={`gift-screen ${phase === 'opening' ? 'is-opening' : ''}`} aria-label="Birthday gift opening">
          <div className="gift-wrap">
            <div className="gift-light" aria-hidden="true" />
            <button className="gift-button" type="button" onClick={openGift} aria-label="Open your birthday gift" data-testid="button-open-gift">
              <div className="gift-candle" aria-hidden="true" />
              <div className="gift-box" aria-hidden="true">
                <div className="gift-lid" />
                <div className="gift-ribbon-v" />
                <div className="gift-ribbon-h" />
                <div className="gift-bow"><span /></div>
              </div>
            </button>
            <div className="gift-copy">
              <p className="gift-kicker" data-testid="text-gift-message">A little something for you…</p>
              <p className="gift-instruction" data-testid="text-gift-instruction">Tap the gift ❤️</p>
            </div>
          </div>
        </section>
      )}

      <section className={`book-screen ${phase === 'book' ? 'is-visible' : ''}`} aria-label="A birthday love letter">
        <header className="book-header">
          <span className="book-name">For Ammu Kutty</span>
          <button
            type="button"
            className="audio-toggle"
            onClick={audioEnabled ? stopMusic : startMusic}
            aria-label={audioEnabled ? 'Mute gentle music' : 'Play gentle music'}
            data-testid="button-toggle-music"
          >
            {audioEnabled ? <Volume2 size={13} strokeWidth={1.6} /> : <VolumeX size={13} strokeWidth={1.6} />}
            <span>{audioEnabled ? 'Sound on' : 'Sound off'}</span>
          </button>
        </header>

        <div
          className={`book-stage ${finalReveal ? 'final-mode' : ''}`}
          ref={bookStageRef}
          data-page-flip-provider={PAGE_FLIP_PROVIDER}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { setIsDragging(false); setDragX(0); }}
          role="region"
          aria-label="Interactive love-letter notebook. Drag or tap either side to turn the page."
          tabIndex={0}
          data-testid="interactive-book"
        >
          <div className="book-pages">
            {letterPages.map((page, index) => (
              <BookPage
                key={page.id}
                page={page}
                index={index}
                currentPage={currentPage}
                dragX={dragX}
                isDragging={isDragging}
                finalLineVisible={finalLineVisible}
              />
            ))}
          </div>
          {finalReveal && (
            <div className="final-reveal" aria-live="polite" data-testid="final-reveal">
              <h2 className="final-reveal-title">Our Story Has Only Just Begun…</h2>
              <p className="final-reveal-note">❤️ Forever &amp; Always ❤️</p>
            </div>
          )}
        </div>

        <nav className="book-controls" aria-label="Letter navigation">
          <button type="button" className="nav-button" onClick={() => navigate('previous')} disabled={currentPage === 0 || isAnimating} aria-label="Previous page" data-testid="button-previous-page">
            <ArrowLeft size={17} strokeWidth={1.4} />
          </button>
          <div className="page-indicator" aria-live="polite" data-testid="page-indicator">
            <strong>{String(currentPage + 1).padStart(2, '0')}</strong> / {String(letterPages.length).padStart(2, '0')}
          </div>
          <span className="book-hint">Drag · tap the page · arrow keys</span>
          <button type="button" className="nav-button" onClick={() => navigate('next')} disabled={currentPage === letterPages.length - 1 || isAnimating} aria-label="Next page" data-testid="button-next-page">
            <ArrowRight size={17} strokeWidth={1.4} />
          </button>
        </nav>
        <div className="sr-only" data-testid="text-current-page">Reading page {currentPage + 1} of {letterPages.length}</div>
        <Music2 className="sr-only" aria-hidden="true" />
      </section>
    </main>
  );
}