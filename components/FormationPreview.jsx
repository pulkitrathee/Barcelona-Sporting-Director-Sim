'use client';

import { useState } from 'react';

const formations = {
  '4-3-3': [
    [50, 89],
    [15, 70],
    [38, 74],
    [62, 74],
    [85, 70],
    [50, 54],
    [28, 43],
    [72, 43],
    [18, 22],
    [50, 17],
    [82, 22],
  ],
  '4-2-3-1': [
    [50, 89],
    [15, 70],
    [38, 74],
    [62, 74],
    [85, 70],
    [34, 55],
    [66, 55],
    [18, 35],
    [50, 35],
    [82, 35],
    [50, 16],
  ],
  '3-5-2': [
    [50, 89],
    [24, 73],
    [50, 75],
    [76, 73],
    [13, 45],
    [32, 51],
    [50, 43],
    [68, 51],
    [87, 45],
    [35, 20],
    [65, 20],
  ],
};

export default function FormationPreview() {
  const [formation, setFormation] = useState('4-3-3');
  return (
    <figure className="tactics" aria-labelledby="tactics-title">
      <div className="tactics-header">
        <span className="eyebrow" id="tactics-title">
          The drawing board
        </span>
        <span className="tactics-status">Your starting XI</span>
      </div>
      <svg className="pitch" viewBox="0 0 360 420" role="img" aria-labelledby="pitch-title pitch-desc">
        <title id="pitch-title">{formation + ' formation preview'}</title>
        <desc id="pitch-desc">
          Eleven numbered players on a football pitch. Use the formation buttons below to explore different
          systems.
        </desc>
        <g className="pitch-lines" fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="24" y="22" width="312" height="376" rx="1" />
          <path d="M24 210H336 M100 22V85H260V22 M143 22V47H217V22 M100 398V335H260V398 M143 398V373H217V398" />
          <circle cx="180" cy="210" r="43" />
          <path d="M147 85 A39 39 0 0 0 213 85 M147 335 A39 39 0 0 1 213 335" />
        </g>
        <g className="pitch-spots" fill="currentColor">
          <circle cx="180" cy="210" r="2" />
          <circle cx="180" cy="65" r="2" />
          <circle cx="180" cy="355" r="2" />
        </g>
        <g id="formation-players">
          {formations[formation].map(([x, y], i) => (
            <g
              key={i}
              className={i === 0 ? 'player player-keeper' : 'player'}
              transform={`translate(${x * 3.6}, ${y * 4.2})`}
            >
              <circle r="13" />
              <text>{i + 1}</text>
            </g>
          ))}
        </g>
      </svg>
      <figcaption className="tactics-footer">
        <div className="formation-options" role="group" aria-label="Preview a formation">
          {Object.keys(formations).map((name) => (
            <button
              key={name}
              type="button"
              className="formation-option"
              aria-pressed={formation === name}
              onClick={() => setFormation(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <span className="formation-hint">Your system. Your call.</span>
      </figcaption>
    </figure>
  );
}
