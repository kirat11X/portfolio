import { useRef } from 'react';
import type { ResumeTrack } from '@/types';
import { cn } from '@/lib/cn';
import { useSlidingIndicator } from './useResumeChoreography';

interface TrackSwitcherProps {
  tracks: ResumeTrack[];
  activeTrack: ResumeTrack;
  onSelect: (id: ResumeTrack['id']) => void;
}

/**
 * Tasteskill-inspired floating segmented pill bar with a gliding active pill
 * indicator that smoothly tracks across tracks and responsive row wraps.
 */
export function TrackSwitcher({ tracks, activeTrack, onSelect }: TrackSwitcherProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const indicator = useSlidingIndicator(groupRef, activeTrack.id);

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Resume version"
      className="resume-tabs grid grid-cols-1 gap-1.5 rounded-[1.2rem] p-1.5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {indicator.ready && (
        <span
          aria-hidden="true"
          className="resume-tab-indicator"
          style={{
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          }}
        />
      )}

      {tracks.map((option) => {
        const selected = option.id === activeTrack.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.id)}
            className={cn(
              'resume-tab-btn flex min-h-11 flex-col items-start justify-center gap-0.5 rounded-[0.9rem] px-3.5 py-2.5 text-left',
              selected ? 'text-[#140a05]' : 'text-fg-muted hover:text-fg',
              selected && !indicator.ready && 'bg-white shadow-sm',
            )}
          >
            <span className="text-[13.5px] font-semibold tracking-[-0.01em]">{option.label}</span>
            <span
              className={cn(
                'text-[11.5px] leading-snug transition-colors duration-200',
                selected ? 'text-[#5b3524]' : 'text-fg-subtle',
              )}
            >
              {option.focus}
            </span>
          </button>
        );
      })}
    </div>
  );
}
