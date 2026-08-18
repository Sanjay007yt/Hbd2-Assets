import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Music2, Volume2, VolumeX } from 'lucide-react';
import { letterPages, type LetterPage } from '@/data/letter';
import birthdayPhotoOne from '@assets/0_1000335625_1787047519033.jpg';
import birthdayPhotoTwo from '@assets/2_1000336327_1787047519056.jpg';
import birthdayPhotoThree from '@assets/5_1000336319_1787047519105.jpg';
import birthdayPhotoFour from '@assets/3_1000336339_1787047519067.jpg';
import birthdayPhotoFive from '@assets/1_1000336306_1787047519045.jpg';
import birthdayPhotoSix from '@assets/4_1000336213_1787047519091.jpg';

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
const YOUTUBE_VIDEO_ID = 'L8V3ylj4NUA';
const celebrationPhotos = [
  { src: birthdayPhotoOne, alt: 'A cherished birthday memory of Ammu Kutty' },
  { src: birthdayPhotoTwo, alt: 'A beautiful memory shared with Ammu Kutty' },
  { src: birthdayPhotoThree, alt: 'A favorite moment with Ammu Kutty' },
  { src: birthdayPhotoFour, alt: 'A joyful memory with Ammu Kutty' },
  { src: birthdayPhotoFive, alt: 'A memory I will always keep close' },
  { src: birthdayPhotoSix, alt: 'Another beautiful chapter with Ammu Kutty' },
];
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
    zIndex: letterPages.length + 1 - index,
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

function CelebrationPage({ currentPage, dragX, isDragging }: {
  currentPage: number;
  dragX: number;
  isDragging: boolean;
}) {
  const celebrationIndex = letterPages.length;
  const [photoIndex, setPhotoIndex] = useState(0);
  const isFlipped = celebrationIndex < currentPage;
  const isActive = celebrationIndex === currentPage || (celebrationIndex === currentPage - 1 && dragX > 0);
  let transform = isFlipped ? 'rotateY(-180deg)' : 'rotateY(0deg)';
  if (isDragging && celebrationIndex === currentPage && dragX < 0) {
    transform = `rotateY(${dragX * 180}deg)`;
  }
  if (isDragging && celebrationIndex === currentPage - 1 && dragX > 0) {
    transform = `rotateY(${-180 + dragX * 180}deg)`;
  }

  useEffect(() => {
    if (currentPage !== celebrationIndex) {
      setPhotoIndex(0);
      return;
    }
    const slideshowTimer = window.setInterval(() => {
      setPhotoIndex((current) => (current + 1) % celebrationPhotos.length);
    }, 4200);
    return () => window.clearInterval(slideshowTimer);
  }, [currentPage, celebrationIndex]);

  return (
    <article
      className={`book-page celebration-page ${isFlipped ? 'is-flipped' : ''} ${isActive ? 'is-active' : ''} ${isDragging ? 'is-dragging' : ''} ${currentPage === celebrationIndex ? 'page-transition' : ''}`}
      style={{ zIndex: 1, transform } as CSSProperties}
      aria-hidden={currentPage !== celebrationIndex}
      data-testid="celebration-page"
    >
      <div className="celebration-content">
        <div className="celebration-sparkles" aria-hidden="true">
          <span>✦</span>
          <span>·</span>
          <span>✧</span>
          <span>·</span>
          <span>✦</span>
        </div>
        <p className="celebration-eyebrow">A new chapter begins</p>
        <h1 className="celebration-title">
          <span>Happy</span>
          <em>Birthday</em>
        </h1>
        <p className="celebration-name">My Ammu Kutty</p>
        <div className="celebration-photo-frame">
          <div className="celebration-photo-halo" aria-hidden="true" />
          <div className="celebration-photo-slideshow" aria-live="polite">
            {celebrationPhotos.map((photo, index) => (
              <img
                className={index === photoIndex ? 'is-visible' : ''}
                key={photo.src}
                src={photo.src}
                alt={index === photoIndex ? photo.alt : ''}
                aria-hidden={index !== photoIndex}
              />
            ))}
          </div>
          <span className="celebration-photo-caption">A memory I’ll keep choosing</span>
          <span className="celebration-photo-dots" aria-hidden="true">
            {celebrationPhotos.map((photo, index) => (
              <i className={index === photoIndex ? 'is-active' : ''} key={photo.src} />
            ))}
          </span>
        </div>
        <p className="celebration-note">Today is yours. Every beautiful thing in it is brighter because you are here.</p>
        <div className="celebration-signoff">
          <span>With love, always</span>
          <span className="celebration-heart" aria-hidden="true">♡</span>
        </div>
      </div>
      <div className="celebration-confetti" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => <i key={index} style={{ '--i': index } as CSSProperties} />)}
      </div>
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
  const [youtubeReady, setYoutubeReady] = useState(false);
  const [finalLineVisible, setFinalLineVisible] = useState(false);
  const giftTimer = useRef<number | null>(null);
  const animationTimer = useRef<number | null>(null);
  const dragStartX = useRef(0);
  const audioContext = useRef<AudioContext | null>(null);
  const musicFrame = useRef<HTMLIFrameElement>(null);
  const bookStageRef = useRef<HTMLDivElement>(null);

  const sendYoutubeCommand = useCallback((func: 'playVideo' | 'pauseVideo') => {
    musicFrame.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args: [] }),
      'https://www.youtube.com',
    );
  }, []);

  const startMusic = useCallback(() => {
    if (audioEnabled) return;
    if (window.AudioContext && !audioContext.current) {
      audioContext.current = new window.AudioContext();
    }
    setAudioEnabled(true);
  }, [audioEnabled]);

  const stopMusic = useCallback(() => {
    sendYoutubeCommand('pauseVideo');
    audioContext.current?.close();
    audioContext.current = null;
    setAudioEnabled(false);
  }, [sendYoutubeCommand]);

  useEffect(() => {
    if (youtubeReady && audioEnabled) sendYoutubeCommand('playVideo');
  }, [audioEnabled, sendYoutubeCommand, youtubeReady]);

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
    if (animationTimer.current) window.clearTimeout(animationTimer.current);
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
    if (nextPage < 0 || nextPage > letterPages.length) return;
    setCurrentPage(nextPage);
    setDragX(0);
    setIsDragging(false);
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
      setFinalLineVisible(false);
      return;
    }
    setFinalLineVisible(false);
    const finalTimer = window.setTimeout(() => {
      setFinalLineVisible(true);
    }, reducedMotion ? 120 : 850);
    return () => {
      window.clearTimeout(finalTimer);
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
      <iframe
        ref={musicFrame}
        className="music-player"
        title="Birthday music"
        src={`https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?enablejsapi=1&autoplay=0&controls=0&loop=1&playlist=${YOUTUBE_VIDEO_ID}&playsinline=1&rel=0`}
        allow="autoplay; encrypted-media"
        onLoad={() => setYoutubeReady(true)}
      />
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
          className="book-stage"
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
            <CelebrationPage currentPage={currentPage} dragX={dragX} isDragging={isDragging} />
          </div>
        </div>

        <nav className="book-controls" aria-label="Letter navigation">
          <button type="button" className="nav-button" onClick={() => navigate('previous')} disabled={currentPage === 0 || isAnimating} aria-label="Previous page" data-testid="button-previous-page">
            <ArrowLeft size={17} strokeWidth={1.4} />
          </button>
          <div className="page-indicator" aria-live="polite" data-testid="page-indicator">
            <strong>{String(currentPage + 1).padStart(2, '0')}</strong> / {String(letterPages.length + 1).padStart(2, '0')}
          </div>
          <span className="book-hint">Drag · tap the page · arrow keys</span>
          <button type="button" className="nav-button" onClick={() => navigate('next')} disabled={currentPage === letterPages.length || isAnimating} aria-label="Next page" data-testid="button-next-page">
            <ArrowRight size={17} strokeWidth={1.4} />
          </button>
        </nav>
        <div className="sr-only" data-testid="text-current-page">Reading page {currentPage + 1} of {letterPages.length + 1}</div>
        <Music2 className="sr-only" aria-hidden="true" />
      </section>
    </main>
  );
}