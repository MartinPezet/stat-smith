'use client';

import { useState } from 'react';
import { useCharacterStore } from '@/store/characterStore';
import { CLASSES, getClassTint } from '@/lib/data/classes';
import { RACES } from '@/lib/data/races';
import { BACKGROUNDS } from '@/lib/data/backgrounds';
import { getXPProgress, getProficiencyBonus } from '@/lib/calculations';
import type { Alignment } from '@/lib/types';

const ALIGNMENTS: Alignment[] = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil',
  'Unaligned',
];

const XP_THRESHOLDS_NEXT = [300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

export default function CharacterHeader() {
  const character = useCharacterStore((s) => s.character);
  const setName = useCharacterStore((s) => s.setName);
  const setLevel = useCharacterStore((s) => s.setLevel);
  const setXP = useCharacterStore((s) => s.setXP);
  const setAlignment = useCharacterStore((s) => s.setAlignment);
  const resetCharacter = useCharacterStore((s) => s.resetCharacter);
  const levelUp = useCharacterStore((s) => s.levelUp);

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [editingXP, setEditingXP] = useState(false);
  const [xpValue, setXpValue] = useState('');
  const [editingLevel, setEditingLevel] = useState(false);
  const [levelValue, setLevelValue] = useState('');

  if (!character) return null;

  const classDef = CLASSES[character.class];
  const raceDef = RACES.find((r) => r.key === character.race);
  const backgroundDef = BACKGROUNDS.find((b) => b.key === character.background);
  const tint = getClassTint(character.class);
  const profBonus = getProficiencyBonus(character.level);

  const { percentage, canLevelUp, nextLevelXP } = getXPProgress(character.xp, character.level);

  const handleNameSubmit = () => {
    if (nameValue.trim().length > 0) {
      setName(nameValue.trim());
    }
    setEditingName(false);
  };

  const handleXPSubmit = () => {
    const num = parseInt(xpValue, 10);
    if (!isNaN(num) && num >= 0) {
      setXP(num);
    }
    setEditingXP(false);
  };

  const handleLevelSubmit = () => {
    const num = parseInt(levelValue, 10);
    if (!isNaN(num)) {
      // setLevel clamps to 1-20 internally
      setLevel(num);
    }
    setEditingLevel(false);
  };

  return (
    <div
      className="panel-card mb-4"
      style={{
        '--class-tint': tint,
        background: `linear-gradient(135deg, #1C1A15 0%, #201D16 100%)`,
        borderColor: '#3A3528',
        borderBottomColor: tint,
        borderBottomWidth: '2px',
      } as React.CSSProperties}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div
          className="text-4xl flex items-center justify-center rounded-full flex-shrink-0"
          style={{
            width: '72px',
            height: '72px',
            backgroundColor: '#26231A',
            border: `2px solid ${tint}`,
          }}
        >
          {character.avatar}
        </div>

        {/* Main Identity */}
        <div className="flex-1 min-w-0">
          {/* Name */}
          <div className="mb-1">
            {editingName ? (
              <input
                autoFocus
                type="text"
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={handleNameSubmit}
                onKeyDown={(e) => { if (e.key === 'Enter') handleNameSubmit(); if (e.key === 'Escape') setEditingName(false); }}
                className="text-2xl font-cinzel font-bold bg-transparent border-b-2 border-yellow-500 outline-none w-full"
                style={{ color: '#EDE8DC' }}
              />
            ) : (
              <h1
                className="text-2xl font-cinzel font-bold cursor-pointer hover:opacity-80 transition-opacity truncate"
                style={{ color: '#EDE8DC' }}
                onClick={() => { setNameValue(character.name); setEditingName(true); }}
                title="Click to edit name"
              >
                {character.name}
              </h1>
            )}
          </div>

          {/* Class, Race, Background row */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className="px-2 py-0.5 rounded text-xs font-semibold font-cinzel uppercase tracking-wider"
              style={{ backgroundColor: tint + '22', color: tint, border: `1px solid ${tint}` }}
            >
              {classDef.name}
            </span>
            <span className="text-xs" style={{ color: '#8A8070' }}>•</span>
            <span className="text-xs" style={{ color: '#EDE8DC' }}>
              {raceDef?.name ?? character.race}
            </span>
            <span className="text-xs" style={{ color: '#8A8070' }}>•</span>
            <span className="text-xs" style={{ color: '#EDE8DC' }}>
              {backgroundDef?.name ?? character.background}
            </span>
            <span className="text-xs" style={{ color: '#8A8070' }}>•</span>
            <select
              value={character.alignment}
              onChange={(e) => setAlignment(e.target.value as Alignment)}
              className="text-xs bg-transparent border-none outline-none cursor-pointer"
              style={{ color: '#8A8070' }}
            >
              {ALIGNMENTS.map((a) => (
                <option key={a} value={a} style={{ backgroundColor: '#1C1A15' }}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Level */}
            <div className="flex items-center gap-1">
              <span className="text-xs font-cinzel uppercase tracking-wider" style={{ color: '#8A8070' }}>Level</span>
              {editingLevel ? (
                <input
                  autoFocus
                  type="number"
                  min={1}
                  max={20}
                  value={levelValue}
                  onChange={(e) => setLevelValue(e.target.value)}
                  onBlur={handleLevelSubmit}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleLevelSubmit(); if (e.key === 'Escape') setEditingLevel(false); }}
                  className="w-10 text-center text-sm font-bold bg-transparent border-b outline-none font-mono-dice"
                  style={{ color: '#C9A84C', borderColor: '#C9A84C' }}
                />
              ) : (
                <span
                  className="text-lg font-bold font-cinzel cursor-pointer hover:opacity-80"
                  style={{ color: '#C9A84C' }}
                  onClick={() => { setLevelValue(String(character.level)); setEditingLevel(true); }}
                  title="Click to edit level"
                >
                  {character.level}
                </span>
              )}
            </div>

            {/* Prof Bonus */}
            <div className="flex items-center gap-1">
              <span className="text-xs font-cinzel uppercase tracking-wider" style={{ color: '#8A8070' }}>Prof</span>
              <span className="text-sm font-bold font-mono-dice" style={{ color: '#C9A84C' }}>
                +{profBonus}
              </span>
            </div>

            {/* Hit Die */}
            <div className="flex items-center gap-1">
              <span className="text-xs font-cinzel uppercase tracking-wider" style={{ color: '#8A8070' }}>Hit Die</span>
              <span className="text-sm font-bold font-mono-dice" style={{ color: '#C9A84C' }}>
                d{classDef.hitDie}
              </span>
            </div>
          </div>
        </div>

        {/* Reset button */}
        <button
          type="button"
          onClick={() => {
            if (confirm('Start over and create a new character?')) {
              resetCharacter();
            }
          }}
          className="text-xs px-2 py-1 rounded transition-all flex-shrink-0"
          style={{
            backgroundColor: 'transparent',
            border: '1px solid #3A3528',
            color: '#8A8070',
            cursor: 'pointer',
          }}
          title="New character"
        >
          New
        </button>
      </div>

      {/* XP Bar */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-cinzel uppercase tracking-wider" style={{ color: '#8A8070' }}>
            Experience Points
          </span>
          <div className="flex items-center gap-2">
            {canLevelUp && character.level < 20 && (
              <button
                type="button"
                onClick={levelUp}
                className="text-xs font-bold px-2 py-0.5 rounded animate-level-up transition-all"
                style={{
                  backgroundColor: '#C9A84C22',
                  color: '#C9A84C',
                  border: '1px solid #C9A84C',
                  cursor: 'pointer',
                }}
                title="Click to level up (rolls hit die for HP gain)"
              >
                ✨ Level Up!
              </button>
            )}
            {editingXP ? (
              <input
                autoFocus
                type="number"
                min={0}
                value={xpValue}
                onChange={(e) => setXpValue(e.target.value)}
                onBlur={handleXPSubmit}
                onKeyDown={(e) => { if (e.key === 'Enter') handleXPSubmit(); if (e.key === 'Escape') setEditingXP(false); }}
                className="w-24 text-right text-xs bg-transparent border-b outline-none font-mono-dice"
                style={{ color: '#EDE8DC', borderColor: '#C9A84C' }}
              />
            ) : (
              <span
                className="text-xs cursor-pointer hover:opacity-80 font-mono-dice"
                style={{ color: '#EDE8DC' }}
                onClick={() => { setXpValue(String(character.xp)); setEditingXP(true); }}
                title="Click to edit XP"
              >
                {character.xp.toLocaleString()}
                {nextLevelXP !== null ? ` / ${nextLevelXP.toLocaleString()} XP` : ' XP (Max)'}
              </span>
            )}
          </div>
        </div>
        <div
          className="h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: '#26231A' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${tint}88, ${tint})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
