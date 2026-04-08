'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCharacterStore } from '@/store/characterStore';
import { getClassTint, CLASSES } from '@/lib/data/classes';

export default function HPTracker() {
  const character = useCharacterStore((s) => s.character);
  const dealDamage = useCharacterStore((s) => s.dealDamage);
  const heal = useCharacterStore((s) => s.heal);
  const setTempHP = useCharacterStore((s) => s.setTempHP);
  const rollDeathSave = useCharacterStore((s) => s.rollDeathSave);
  const resetDeathSaves = useCharacterStore((s) => s.resetDeathSaves);
  const rollHitDie = useCharacterStore((s) => s.rollHitDie);
  const performLongRest = useCharacterStore((s) => s.performLongRest);

  const [inputValue, setInputValue] = useState('');
  const [tempInput, setTempInput] = useState('');
  const [lastRoll, setLastRoll] = useState<{ value: number; type: string } | null>(null);
  const [restAnimation, setRestAnimation] = useState(false);

  if (!character) return null;

  const tint = getClassTint(character.class);
  const classDef = CLASSES[character.class];
  const hpPercent = character.maxHP > 0 ? (character.currentHP / character.maxHP) * 100 : 0;
  const tempHPPercent = character.maxHP > 0 ? (character.tempHP / character.maxHP) * 100 : 0;
  const isDying = character.currentHP === 0;

  const handleDamage = () => {
    const amount = parseInt(inputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      dealDamage(amount);
      setInputValue('');
    }
  };

  const handleHeal = () => {
    const amount = parseInt(inputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      heal(amount);
      setInputValue('');
    }
  };

  const handleSetTempHP = () => {
    const amount = parseInt(tempInput, 10);
    if (!isNaN(amount) && amount >= 0) {
      setTempHP(amount);
      setTempInput('');
    }
  };

  const handleDeathSave = (roll: number) => {
    rollDeathSave(roll);
    setLastRoll({ value: roll, type: roll >= 10 ? 'Success' : 'Failure' });
    setTimeout(() => setLastRoll(null), 2000);
  };

  const handleRollDeathSave = () => {
    const roll = Math.floor(Math.random() * 20) + 1;
    handleDeathSave(roll);
  };

  const handleLongRest = () => {
    performLongRest();
    setRestAnimation(true);
    setTimeout(() => setRestAnimation(false), 1000);
  };

  const getHPBarColor = () => {
    if (hpPercent > 60) return 'linear-gradient(90deg, #4A8C5C, #5FAD74)';
    if (hpPercent > 30) return 'linear-gradient(90deg, #8C6C4A, #AD8A5F)';
    return 'linear-gradient(90deg, #8C4A4A, #AD5F5F)';
  };

  return (
    <div className="panel-card space-y-4">
      <h2 className="section-header" style={{ color: tint }}>
        Hit Points
      </h2>

      {/* HP Display */}
      <div className="text-center">
        <div className="flex items-baseline justify-center gap-2">
          <span
            className="font-bold font-mono-dice"
            style={{
              fontSize: '3rem',
              color: isDying ? '#B03030' : '#EDE8DC',
              lineHeight: 1,
            }}
          >
            {character.currentHP}
          </span>
          <span className="text-xl font-mono-dice" style={{ color: '#8A8070' }}>/</span>
          <span className="text-xl font-bold font-mono-dice" style={{ color: '#8A8070' }}>
            {character.maxHP}
          </span>
          {character.tempHP > 0 && (
            <span className="text-lg font-bold font-mono-dice" style={{ color: '#4A6FA5' }}>
              +{character.tempHP} tmp
            </span>
          )}
        </div>
        <span className="text-xs font-cinzel uppercase tracking-wider" style={{ color: '#8A8070' }}>
          Current / Maximum HP
        </span>
      </div>

      {/* HP Bar */}
      <div className="relative h-4 rounded-full overflow-hidden" style={{ backgroundColor: '#26231A' }}>
        {/* Temp HP bar (shown on top) */}
        {character.tempHP > 0 && (
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${Math.min(100, hpPercent + tempHPPercent)}%`,
              background: 'linear-gradient(90deg, #3A5A8C, #4A6FA5)',
              opacity: 0.5,
            }}
          />
        )}
        {/* Main HP bar */}
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
          style={{
            width: `${hpPercent}%`,
            background: getHPBarColor(),
          }}
        />
        {/* HP text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-xs font-bold font-mono-dice"
            style={{ color: '#EDE8DC', textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
          >
            {Math.round(hpPercent)}%
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <input
          type="number"
          min={0}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleHeal();
          }}
          placeholder="Amount..."
          className="flex-1 text-sm rounded px-3 py-2 text-center font-mono-dice"
          style={{
            backgroundColor: '#26231A',
            border: '1px solid #3A3528',
            color: '#EDE8DC',
          }}
        />
        <button
          type="button"
          onClick={handleDamage}
          className="px-3 py-2 rounded text-sm font-bold transition-all"
          style={{
            backgroundColor: '#B0303022',
            border: '1px solid #B03030',
            color: '#B03030',
            cursor: 'pointer',
          }}
          title="Deal damage"
        >
          − Dmg
        </button>
        <button
          type="button"
          onClick={handleHeal}
          className="px-3 py-2 rounded text-sm font-bold transition-all"
          style={{
            backgroundColor: '#4A8C5C22',
            border: '1px solid #4A8C5C',
            color: '#4A8C5C',
            cursor: 'pointer',
          }}
          title="Heal"
        >
          + Heal
        </button>
      </div>

      {/* Temp HP */}
      <div className="flex gap-2">
        <input
          type="number"
          min={0}
          value={tempInput}
          onChange={(e) => setTempInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSetTempHP(); }}
          placeholder="Temp HP..."
          className="flex-1 text-sm rounded px-3 py-2 text-center font-mono-dice"
          style={{
            backgroundColor: '#26231A',
            border: '1px solid #3A3528',
            color: '#EDE8DC',
          }}
        />
        <button
          type="button"
          onClick={handleSetTempHP}
          className="px-3 py-2 rounded text-sm font-bold transition-all"
          style={{
            backgroundColor: '#4A6FA522',
            border: '1px solid #4A6FA5',
            color: '#4A6FA5',
            cursor: 'pointer',
          }}
        >
          Set Temp HP
        </button>
      </div>

      {/* Death Saving Throws */}
      <AnimatePresence>
        {isDying && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-lg p-3 space-y-3"
            style={{ backgroundColor: '#200D0D', border: '1px solid #B03030' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-cinzel uppercase tracking-wider" style={{ color: '#B03030' }}>
                ☠ Death Saving Throws
              </h3>
              {(character.deathSaves.stable || character.deathSaves.dead) && (
                <button
                  type="button"
                  onClick={resetDeathSaves}
                  className="text-xs px-2 py-0.5 rounded"
                  style={{ backgroundColor: '#26231A', border: '1px solid #3A3528', color: '#8A8070', cursor: 'pointer' }}
                >
                  Reset
                </button>
              )}
            </div>

            {character.deathSaves.stable ? (
              <div className="text-center text-sm font-bold" style={{ color: '#4A8C5C' }}>
                ✓ Stabilized
              </div>
            ) : character.deathSaves.dead ? (
              <div className="text-center text-sm font-bold" style={{ color: '#B03030' }}>
                ✗ Dead
              </div>
            ) : (
              <>
                {/* Successes */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-cinzel uppercase w-20" style={{ color: '#4A8C5C' }}>Successes</span>
                  <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="rounded-full"
                        style={{
                          width: '20px',
                          height: '20px',
                          border: `2px solid ${i < character.deathSaves.successes ? '#4A8C5C' : '#3A3528'}`,
                          backgroundColor: i < character.deathSaves.successes ? '#4A8C5C' : 'transparent',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Failures */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-cinzel uppercase w-20" style={{ color: '#B03030' }}>Failures</span>
                  <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="rounded-full"
                        style={{
                          width: '20px',
                          height: '20px',
                          border: `2px solid ${i < character.deathSaves.failures ? '#B03030' : '#3A3528'}`,
                          backgroundColor: i < character.deathSaves.failures ? '#B03030' : 'transparent',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Roll buttons */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleRollDeathSave}
                    className="flex-1 py-2 rounded text-sm font-bold"
                    style={{
                      backgroundColor: '#26231A',
                      border: '1px solid #7A6232',
                      color: '#C9A84C',
                      cursor: 'pointer',
                    }}
                  >
                    🎲 Roll d20
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeathSave(20)}
                    className="px-3 py-2 rounded text-xs font-bold"
                    style={{ backgroundColor: '#4A8C5C22', border: '1px solid #4A8C5C', color: '#4A8C5C', cursor: 'pointer' }}
                    title="Natural 20 — return to 1 HP"
                  >
                    Nat 20
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeathSave(1)}
                    className="px-3 py-2 rounded text-xs font-bold"
                    style={{ backgroundColor: '#B0303022', border: '1px solid #B03030', color: '#B03030', cursor: 'pointer' }}
                    title="Natural 1 — 2 failures"
                  >
                    Nat 1
                  </button>
                </div>

                {/* Last roll result */}
                <AnimatePresence>
                  {lastRoll && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center text-sm font-bold"
                      style={{ color: lastRoll.type === 'Success' ? '#4A8C5C' : '#B03030' }}
                    >
                      {lastRoll.value} — {lastRoll.type}
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hit Dice Pool */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-cinzel uppercase tracking-wider" style={{ color: tint }}>
            Hit Dice (d{classDef.hitDie})
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleLongRest}
              className="text-xs px-2 py-0.5 rounded transition-all"
              style={{
                backgroundColor: restAnimation ? '#C9A84C22' : 'transparent',
                border: '1px solid #7A6232',
                color: '#C9A84C',
                cursor: 'pointer',
              }}
              title="Long Rest: restore all hit dice and HP"
            >
              ☽ Long Rest
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {character.hitDice.map((die) => (
            <button
              key={die.id}
              type="button"
              onClick={() => !die.expended && rollHitDie(die.id)}
              disabled={die.expended}
              title={die.expended ? 'Expended' : `Roll d${classDef.hitDie} + CON modifier`}
              className={`dice-chip ${die.expended ? 'expended' : ''}`}
              style={{
                backgroundColor: die.expended ? '#1C1A15' : '#26231A',
                border: `1px solid ${die.expended ? '#3A3528' : '#7A6232'}`,
                color: die.expended ? '#3A3528' : '#C9A84C',
                width: '36px',
                height: '36px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontFamily: 'var(--font-jetbrains), monospace',
                fontWeight: 'bold',
                cursor: die.expended ? 'not-allowed' : 'pointer',
                opacity: die.expended ? 0.5 : 1,
              }}
            >
              d{classDef.hitDie}
            </button>
          ))}
        </div>

        <p className="text-xs mt-2" style={{ color: '#3A3528' }}>
          {character.hitDice.filter((d) => !d.expended).length}/{character.hitDice.length} available •
          Click to roll (adds roll + CON mod, min 1)
        </p>
      </div>
    </div>
  );
}
