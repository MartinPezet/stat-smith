'use client';

import { type Alignment } from '@/lib/types';

const ALIGNMENTS: Alignment[] = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil',
  'Unaligned',
];

const AVATAR_EMOJIS = [
  '⚔️', '🧙', '🏹', '🛡️', '🗡️', '🔮', '📿', '🐉',
  '🦅', '🐺', '🌙', '🌟', '🔥', '❄️', '⚡', '🌿',
];

interface NameStepProps {
  name: string;
  alignment: Alignment;
  avatar: string;
  onChangeName: (v: string) => void;
  onChangeAlignment: (v: Alignment) => void;
  onChangeAvatar: (v: string) => void;
}

export default function NameStep({
  name,
  alignment,
  avatar,
  onChangeName,
  onChangeAlignment,
  onChangeAvatar,
}: NameStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-xs font-cinzel uppercase tracking-widest mb-2" style={{ color: '#C9A84C' }}>
          Character Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => onChangeName(e.target.value)}
          placeholder="Enter your character's name..."
          className="dnd-input text-sm"
          style={{
            backgroundColor: '#26231A',
            border: '1px solid #3A3528',
            borderRadius: '4px',
            color: '#EDE8DC',
            padding: '10px 14px',
            width: '100%',
            fontSize: '1rem',
          }}
        />
        {name.trim().length === 0 && name.length > 0 && (
          <p className="text-xs mt-1" style={{ color: '#B03030' }}>
            Name cannot be only whitespace.
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-cinzel uppercase tracking-widest mb-2" style={{ color: '#C9A84C' }}>
          Alignment
        </label>
        <div className="grid grid-cols-3 gap-2">
          {ALIGNMENTS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => onChangeAlignment(a)}
              className="text-xs py-2 px-1 rounded transition-all text-center"
              style={{
                backgroundColor: alignment === a ? '#26231A' : 'transparent',
                border: `1px solid ${alignment === a ? '#C9A84C' : '#3A3528'}`,
                color: alignment === a ? '#C9A84C' : '#8A8070',
                cursor: 'pointer',
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-cinzel uppercase tracking-widest mb-2" style={{ color: '#C9A84C' }}>
          Avatar
        </label>
        <div className="flex flex-wrap gap-2">
          {AVATAR_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onChangeAvatar(emoji)}
              className="text-2xl p-2 rounded transition-all"
              style={{
                backgroundColor: avatar === emoji ? '#26231A' : 'transparent',
                border: `2px solid ${avatar === emoji ? '#C9A84C' : '#3A3528'}`,
                cursor: 'pointer',
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
