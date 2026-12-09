import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Repeat, RepeatOnce, Shuffle, SkipNext, SkipPrev, SoundHigh, SoundOff } from 'iconoir-react';
import { Pause as PauseSolid, Play as PlaySolid } from 'iconoir-react/solid';
import Rail from './Rail';

export type RepeatMode = 'off' | 'one' | 'all';

interface Props {
  isPlaying: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onVolumeChange: (v: number) => void;
}

// Wheel-to-volume (Spotify style): about 5% per mouse-wheel notch, smooth on trackpads.
const PX_PER_PERCENT = 20;
const LINE_PX = 40;
const PAGE_PX = 800;

function useWheelVolume(volume: number, onChange: (v: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const volumeRef = useRef(volume);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    volumeRef.current = volume;
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let acc = 0;
    let lastAt = 0;
    function onWheel(e: WheelEvent) {
      // Dominant axis: vertical wheel, or horizontal swipe on a trackpad
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? -e.deltaY : e.deltaX;
      if (!raw) return;
      e.preventDefault(); // keep the page from scrolling under the pointer
      const px = raw * (e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? PAGE_PX : 1);
      const now = performance.now();
      if (now - lastAt > 200) acc = 0;
      lastAt = now;
      acc += px;
      let steps = Math.trunc(acc / PX_PER_PERCENT);
      // A fresh tiny tick (some mice report a few px per notch) still moves 1%
      if (steps === 0 && Math.abs(acc) === Math.abs(px)) {
        steps = Math.sign(px);
        acc = 0;
      } else {
        acc -= steps * PX_PER_PERCENT;
      }
      if (!steps) return;
      const next = Math.max(0, Math.min(100, Math.round(volumeRef.current + steps)));
      if (next !== volumeRef.current) {
        volumeRef.current = next;
        onChangeRef.current(next);
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return ref;
}

/** Secondary transport button — 44px hit area, hairline underline marks state. */
function GhostBtn({
  onClick, label, active, pressed, children,
}: {
  onClick: () => void;
  label: string;
  active?: boolean;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className={`relative flex h-11 w-11 items-center justify-center transition-colors duration-150
        ${active ? 'text-accent' : 'text-faint hover:text-paper'}`}
    >
      {children}
      {/* Non-colour state cue: a lit hairline under the glyph */}
      <span
        aria-hidden="true"
        className={`absolute bottom-2 h-px w-3.5 transition-opacity duration-150
          ${active ? 'bg-accent opacity-100' : 'opacity-0'}`}
      />
    </button>
  );
}

export default function Controls({
  isPlaying, shuffle, repeat, volume,
  onTogglePlay, onNext, onPrev, onToggleShuffle, onCycleRepeat, onVolumeChange,
}: Props) {
  const volumeRowRef = useWheelVolume(volume, onVolumeChange);
  const repeatLabel =
    repeat === 'off' ? 'Repeat off' : repeat === 'one' ? 'Repeat one track' : 'Repeat all';

  return (
    <div className="w-full">
      {/* ── transport ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-0.5 py-4">
        <GhostBtn
          onClick={onToggleShuffle}
          label={shuffle ? 'Shuffle on' : 'Shuffle off'}
          pressed={shuffle}
          active={shuffle}
        >
          <Shuffle width={15} height={15} strokeWidth={1.8} aria-hidden="true" />
        </GhostBtn>

        <GhostBtn onClick={onPrev} label="Previous track">
          <SkipPrev width={18} height={18} strokeWidth={1.8} aria-hidden="true" />
        </GhostBtn>

        {/* The one filled block in the whole interface */}
        <motion.button
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.12 }}
          className="mx-2 flex h-12 w-12 items-center justify-center bg-accent text-ink
                     transition-[filter] duration-200 hover:brightness-110"
        >
          {isPlaying ? (
            <PauseSolid width={19} height={19} aria-hidden="true" />
          ) : (
            <PlaySolid
              width={19} height={19}
              aria-hidden="true"
              className="translate-x-px"
            />
          )}
        </motion.button>

        <GhostBtn onClick={onNext} label="Next track">
          <SkipNext width={18} height={18} strokeWidth={1.8} aria-hidden="true" />
        </GhostBtn>

        <GhostBtn
          onClick={onCycleRepeat}
          label={repeatLabel}
          pressed={repeat !== 'off'}
          active={repeat !== 'off'}
        >
          {repeat === 'one' ? (
            <RepeatOnce width={15} height={15} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Repeat width={15} height={15} strokeWidth={1.8} aria-hidden="true" />
          )}
        </GhostBtn>
      </div>

      {/* ── volume ─────────────────────────────────────────────────────────── */}
      <div
        ref={volumeRowRef}
        className="flex items-center gap-3 border-t border-line pt-1"
      >
        <button
          onClick={() => onVolumeChange(volume === 0 ? 80 : 0)}
          aria-label={volume === 0 ? 'Unmute' : 'Mute'}
          className="flex h-6 items-center gap-2 text-faint transition-colors duration-150 hover:text-paper"
        >
          {volume === 0 ? (
            <SoundOff width={13} height={13} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <SoundHigh width={13} height={13} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span className="label">Vol</span>
        </button>

        <Rail
          value={volume}
          max={100}
          onChange={onVolumeChange}
          ariaLabel="Volume"
          valueText={`${volume} percent`}
          compact
        />

        <span className="w-7 text-right font-mono text-meta tabular-nums text-faint">
          {String(volume).padStart(3, '0')}
        </span>
      </div>
    </div>
  );
}
