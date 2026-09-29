'use client';

import React from 'react';

interface SevenSegmentTimerProps {
  value: string; // Ex: "15:00"
  className?: string;
}

const DIGIT_SEGMENTS: Record<string, string[]> = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'g', 'e', 'd'],
  '3': ['a', 'b', 'g', 'c', 'd'],
  '4': ['f', 'g', 'b', 'c'],
  '5': ['a', 'f', 'g', 'c', 'd'],
  '6': ['a', 'f', 'e', 'd', 'c', 'g'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
};

const SEGMENT_PATHS: Record<string, string> = {
  a: 'M 8 2 L 52 2 L 41 13.5 L 19 13.5 Z',
  b: 'M 53.5 3.5 L 59 9 L 59 42 L 50.5 46.5 L 47.5 43.5 L 47.5 15 Z',
  c: 'M 50.5 49.5 L 59 54 L 59 87 L 53.5 92.5 L 47.5 81 L 47.5 52.5 Z',
  d: 'M 19 82.5 L 41 82.5 L 52 94 L 8 94 Z',
  e: 'M 13.5 49.5 L 16.5 52.5 L 16.5 81 L 10.5 92.5 L 5 87 L 5 54 Z',
  f: 'M 10.5 3.5 L 16.5 15 L 16.5 43.5 L 13.5 46.5 L 5 42 L 5 9 Z',
  g: 'M 11 48 L 16 43 L 44 43 L 49 48 L 44 53 L 16 53 Z',
};

function SegmentDigit({ char, xOffset }: { char: string; xOffset: number }) {
  const activeSegments = new Set(DIGIT_SEGMENTS[char] || []);

  return (
    <g transform={`translate(${xOffset}, 0)`}>
      {Object.entries(SEGMENT_PATHS).map(([segKey, pathD]) => {
        const isLit = activeSegments.has(segKey);
        return (
          <path
            key={segKey}
            d={pathD}
            fill={isLit ? '#FF9500' : 'rgba(255, 149, 0, 0.04)'}
            style={
              isLit
                ? {
                    filter: 'drop-shadow(0 0 4px rgba(255, 149, 0, 0.75))',
                  }
                : undefined
            }
          />
        );
      })}
    </g>
  );
}

export function SevenSegmentTimer({ value, className = '' }: SevenSegmentTimerProps) {
  // Garante formato MM:SS
  const parts = value.split(':');
  const mm = (parts[0] || '00').padStart(2, '0');
  const ss = (parts[1] || '00').padStart(2, '0');

  const char1 = mm[0] || '0';
  const char2 = mm[1] || '0';
  const char3 = ss[0] || '0';
  const char4 = ss[1] || '0';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 320 120"
        className="h-20 sm:h-24 w-auto max-w-full drop-shadow-[0_0_20px_rgba(255,149,0,0.25)] select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="translate(8, 12) skewX(-8.5)">
          {/* Minutos - Dígito 1 */}
          <SegmentDigit char={char1} xOffset={10} />

          {/* Minutos - Dígito 2 */}
          <SegmentDigit char={char2} xOffset={80} />

          {/* Dois Pontos (Colon) */}
          <g transform="translate(151, 0)" fill="#FF9500">
            <rect
              x="2"
              y="32"
              width="12"
              height="12"
              style={{ filter: 'drop-shadow(0 0 4px rgba(255, 149, 0, 0.75))' }}
            />
            <rect
              x="2"
              y="60"
              width="12"
              height="12"
              style={{ filter: 'drop-shadow(0 0 4px rgba(255, 149, 0, 0.75))' }}
            />
          </g>

          {/* Segundos - Dígito 1 */}
          <SegmentDigit char={char3} xOffset={176} />

          {/* Segundos - Dígito 2 */}
          <SegmentDigit char={char4} xOffset={246} />
        </g>
      </svg>
    </div>
  );
}
