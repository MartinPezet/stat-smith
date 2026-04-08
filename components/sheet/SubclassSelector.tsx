'use client';

import { useCharacterStore } from '@/store/characterStore';
import { SUBCLASSES_BY_CLASS } from '@/lib/data/subclasses';

export default function SubclassSelector() {
  const character = useCharacterStore((s) => s.character);
  const setSubclass = useCharacterStore((s) => s.setSubclass);

  if (!character) return null;

  const subclasses = SUBCLASSES_BY_CLASS[character.class] ?? [];
  if (subclasses.length === 0) return null;

  const tint = '#C9A84C';

  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-cinzel uppercase tracking-wide shrink-0" style={{ color: '#8A8070' }}>
        Subclass
      </label>
      <select
        value={character.subclass ?? ''}
        onChange={(e) => setSubclass(e.target.value || null)}
        className="flex-1 rounded text-xs px-2 py-1 outline-none"
        style={{
          backgroundColor: '#26231A',
          border: `1px solid ${character.subclass ? tint : '#3A3528'}`,
          color: character.subclass ? '#EDE8DC' : '#8A8070',
          maxWidth: 200,
        }}
      >
        <option value="">— None —</option>
        {subclasses.map((sub) => (
          <option key={sub.key} value={sub.key}>
            {sub.name}
          </option>
        ))}
      </select>
    </div>
  );
}
