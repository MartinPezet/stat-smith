'use client';

import { useState } from 'react';
import { Moon, Sun, X, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCharacterStore } from '@/store/characterStore';
import { getClassTint } from '@/lib/data/classes';
import { CLASSES } from '@/lib/data/classes';
import {
  getAbilityModifier,
  getActionSurgeMax,
  getRageChargesMax,
  getLayOnHandsMax,
  getKiPointsMax,
} from '@/lib/calculations';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ShortRestDialogProps {
  onClose: () => void;
}

interface LongRestDialogProps {
  onClose: () => void;
}

// ─── Short Rest Dialog ────────────────────────────────────────────────────────

function ShortRestDialog({ onClose }: ShortRestDialogProps) {
  const character = useCharacterStore((s) => s.character);
  const performShortRest = useCharacterStore((s) => s.performShortRest);

  const [numDice, setNumDice] = useState(1);
  const [hasRested, setHasRested] = useState(false);
  const [healingGained, setHealingGained] = useState(0);

  if (!character) return null;

  const availableDice = character.hitDice.filter((d) => !d.expended).length;
  const classDef = CLASSES[character.class];
  const conMod = getAbilityModifier(character.abilityScores.con);
  const noDiceAvailable = availableDice === 0;

  function estimateHealing(): string {
    const die = classDef.hitDie;
    const minPerDie = Math.max(1, 1 + conMod);
    const maxPerDie = Math.max(1, die + conMod);
    const totalMin = numDice * minPerDie;
    const totalMax = numDice * maxPerDie;
    return `${totalMin}–${totalMax} HP`;
  }

  function handleRest() {
    if (!character || noDiceAvailable) return;
    performShortRest(numDice);
    setHasRested(true);
  }

  // Short rest recovers: Fighter (Action Surge + Second Wind), Monk (Ki), Warlock (placeholder)
  function getRecoveredResources(): string[] {
    if (!character) return [];
    const recovered: string[] = [];
    if (character.class === 'fighter') {
      recovered.push('Action Surge', 'Second Wind');
    }
    if (character.class === 'monk' && character.level >= 2) {
      recovered.push('Ki Points');
    }
    if (character.class === 'warlock') {
      recovered.push('Pact Magic slots (Sprint 3)');
    }
    return recovered;
  }

  const recoveredResources = getRecoveredResources();

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md rounded-lg p-6"
        style={{ backgroundColor: '#1C1A15', border: '1px solid #3A3528' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Moon size={18} style={{ color: '#4A6FA5' }} />
            <h2 className="font-cinzel text-base" style={{ color: '#EDE8DC' }}>
              Short Rest
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded"
            style={{ color: '#8A8070', background: 'none', border: 'none', cursor: 'pointer', minWidth: '44px', minHeight: '44px' }}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {hasRested ? (
          <div className="text-center py-4">
            <div className="text-3xl mb-2">🌙</div>
            <p className="text-sm" style={{ color: '#4A8C5C' }}>
              You took a short rest and spent {numDice} hit {numDice === 1 ? 'die' : 'dice'}.
            </p>
            {recoveredResources.length > 0 && (
              <p className="text-sm mt-2" style={{ color: '#C9A84C' }}>
                Recovered: {recoveredResources.join(', ')}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-4 px-6 py-2 rounded text-sm"
              style={{ backgroundColor: '#C9A84C', color: '#0F0E0C', minHeight: '44px' }}
            >
              Done
            </button>
          </div>
        ) : noDiceAvailable ? (
          <div>
            <div
              className="flex items-center gap-2 p-3 rounded mb-4"
              style={{ backgroundColor: '#B0303022', border: '1px solid #B03030' }}
            >
              <AlertCircle size={14} style={{ color: '#B03030' }} />
              <p className="text-sm" style={{ color: '#B03030' }}>
                No hit dice remaining. Take a long rest to recover hit dice.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 rounded text-sm"
              style={{
                backgroundColor: '#26231A',
                border: '1px solid #3A3528',
                color: '#8A8070',
                minHeight: '44px',
              }}
            >
              Close
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className="p-3 rounded"
              style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
            >
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: '#8A8070' }}>Available hit dice</span>
                <span style={{ color: '#EDE8DC' }}>
                  {availableDice}d{classDef.hitDie}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span style={{ color: '#8A8070' }}>Current HP</span>
                <span style={{ color: '#EDE8DC' }}>
                  {character.currentHP}/{character.maxHP}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span style={{ color: '#8A8070' }}>CON modifier</span>
                <span style={{ color: '#EDE8DC' }}>
                  {conMod >= 0 ? '+' : ''}{conMod}
                </span>
              </div>
            </div>

            {/* Dice stepper */}
            <div>
              <label className="block text-xs mb-2" style={{ color: '#8A8070' }}>
                Hit dice to spend (1–{availableDice})
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNumDice((n) => Math.max(1, n - 1))}
                  className="w-10 h-10 rounded font-bold text-lg"
                  style={{
                    backgroundColor: '#26231A',
                    border: '1px solid #3A3528',
                    color: '#EDE8DC',
                    minWidth: '44px',
                    minHeight: '44px',
                  }}
                  aria-label="Decrease dice count"
                >
                  −
                </button>
                <span
                  className="font-mono-dice font-bold text-xl flex-1 text-center"
                  style={{ color: '#C9A84C' }}
                >
                  {numDice}d{classDef.hitDie}
                </span>
                <button
                  type="button"
                  onClick={() => setNumDice((n) => Math.min(availableDice, n + 1))}
                  className="w-10 h-10 rounded font-bold text-lg"
                  style={{
                    backgroundColor: '#26231A',
                    border: '1px solid #3A3528',
                    color: '#EDE8DC',
                    minWidth: '44px',
                    minHeight: '44px',
                  }}
                  aria-label="Increase dice count"
                >
                  +
                </button>
              </div>
              <p className="text-xs mt-2 text-center" style={{ color: '#8A8070' }}>
                Estimated healing: {estimateHealing()}
                {conMod !== 0 && ` (min 1 per die)`}
              </p>
            </div>

            {/* Resources that will be recovered */}
            {recoveredResources.length > 0 && (
              <div
                className="flex items-start gap-2 p-3 rounded text-xs"
                style={{ backgroundColor: '#4A8C5C22', border: '1px solid #4A8C5C' }}
              >
                <Info size={12} style={{ color: '#4A8C5C', flexShrink: 0, marginTop: 2 }} />
                <span style={{ color: '#4A8C5C' }}>
                  Also recovers: {recoveredResources.join(', ')}
                </span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 rounded text-sm"
                style={{
                  backgroundColor: '#26231A',
                  border: '1px solid #3A3528',
                  color: '#8A8070',
                  minHeight: '44px',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRest}
                className="flex-1 py-2 rounded text-sm font-medium"
                style={{ backgroundColor: '#4A6FA5', color: '#EDE8DC', minHeight: '44px' }}
              >
                Rest ({numDice} {numDice === 1 ? 'die' : 'dice'})
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ─── Long Rest Dialog ─────────────────────────────────────────────────────────

function LongRestDialog({ onClose }: LongRestDialogProps) {
  const character = useCharacterStore((s) => s.character);
  const performLongRest = useCharacterStore((s) => s.performLongRest);

  const [hasRested, setHasRested] = useState(false);
  const [wasAlreadyFull, setWasAlreadyFull] = useState(false);

  if (!character) return null;

  const expiredDice = character.hitDice.filter((d) => d.expended).length;
  const totalDice = character.hitDice.length;
  const diceToRestore = Math.max(1, Math.floor(totalDice / 2));
  const actualDiceToRestore = Math.min(diceToRestore, expiredDice);
  const classDef = CLASSES[character.class];

  // Check if already at full
  function checkAlreadyFull(): boolean {
    if (!character) return false;
    const isFullHP = character.currentHP >= character.maxHP;
    const allResourcesFull = (() => {
      const cr = character.classResources;
      if (character.class === 'fighter') {
        return (
          !cr.secondWindUsed &&
          cr.actionSurgeUsed === 0
        );
      }
      if (character.class === 'barbarian') {
        return cr.rageChargesUsed === 0;
      }
      if (character.class === 'paladin') {
        return cr.layOnHandsUsed === 0;
      }
      if (character.class === 'monk') {
        return cr.kiPointsUsed === 0;
      }
      return true;
    })();
    return isFullHP && allResourcesFull && expiredDice === 0;
  }

  function handleConfirm() {
    const alreadyFull = checkAlreadyFull();
    setWasAlreadyFull(alreadyFull);
    performLongRest();
    setHasRested(true);
  }

  // Build summary of what will be restored
  function getRestoreSummary(): string[] {
    if (!character) return [];
    const items: string[] = [];
    if (character.currentHP < character.maxHP) {
      items.push(`HP restored to ${character.maxHP}`);
    }
    if (actualDiceToRestore > 0) {
      items.push(`${actualDiceToRestore}d${classDef.hitDie} hit ${actualDiceToRestore === 1 ? 'die' : 'dice'} restored`);
    }
    const cr = character.classResources;
    const cls = character.class;
    if (cls === 'fighter') {
      if (cr.secondWindUsed) items.push('Second Wind restored');
      if (cr.actionSurgeUsed > 0) items.push('Action Surge restored');
    }
    if (cls === 'barbarian' && cr.rageChargesUsed > 0) {
      items.push(`${cr.rageChargesUsed} Rage charge${cr.rageChargesUsed > 1 ? 's' : ''} restored`);
    }
    if (cls === 'paladin' && cr.layOnHandsUsed > 0) {
      items.push(`${cr.layOnHandsUsed} HP restored to Lay on Hands pool`);
    }
    if (cls === 'monk' && cr.kiPointsUsed > 0) {
      items.push(`${cr.kiPointsUsed} Ki point${cr.kiPointsUsed > 1 ? 's' : ''} restored`);
    }
    return items;
  }

  const restoreSummary = getRestoreSummary();

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md rounded-lg p-6"
        style={{ backgroundColor: '#1C1A15', border: '1px solid #3A3528' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sun size={18} style={{ color: '#C9A84C' }} />
            <h2 className="font-cinzel text-base" style={{ color: '#EDE8DC' }}>
              Long Rest
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded"
            style={{ color: '#8A8070', background: 'none', border: 'none', cursor: 'pointer', minWidth: '44px', minHeight: '44px' }}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {hasRested ? (
          <div className="text-center py-4">
            <div className="text-3xl mb-2">☀️</div>
            {wasAlreadyFull ? (
              <p className="text-sm mb-2" style={{ color: '#8A8070' }}>
                You were already at full HP and resources. Rest taken — no changes needed.
              </p>
            ) : (
              <>
                <p className="text-sm mb-3" style={{ color: '#4A8C5C' }}>
                  Long rest complete! All resources restored.
                </p>
                {restoreSummary.length > 0 && (
                  <ul className="text-xs space-y-1 mb-3 text-left" style={{ color: '#8A8070' }}>
                    {restoreSummary.map((item, i) => (
                      <li key={i} className="flex items-center gap-1">
                        <span style={{ color: '#4A8C5C' }}>✓</span> {item}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2 rounded text-sm"
              style={{ backgroundColor: '#C9A84C', color: '#0F0E0C', minHeight: '44px' }}
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: '#8A8070' }}>
              Take a Long Rest? This will restore HP and all resources.
            </p>

            {/* Preview of what gets restored */}
            {restoreSummary.length > 0 ? (
              <div
                className="rounded p-3"
                style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
              >
                <p className="text-xs mb-2 font-cinzel uppercase tracking-wider" style={{ color: '#8A8070' }}>
                  Will Restore:
                </p>
                <ul className="space-y-1">
                  {restoreSummary.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs">
                      <span style={{ color: '#4A8C5C' }}>✓</span>
                      <span style={{ color: '#EDE8DC' }}>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs mt-2" style={{ color: '#8A8070' }}>
                  Hit dice restored: {actualDiceToRestore > 0 ? actualDiceToRestore : 0} of {totalDice} (floor(level/2), min 1)
                </p>
              </div>
            ) : (
              <div
                className="flex items-center gap-2 p-3 rounded"
                style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
              >
                <Info size={14} style={{ color: '#8A8070' }} />
                <p className="text-sm" style={{ color: '#8A8070' }}>
                  You are already at full HP and resources.
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 rounded text-sm"
                style={{
                  backgroundColor: '#26231A',
                  border: '1px solid #3A3528',
                  color: '#8A8070',
                  minHeight: '44px',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 py-2 rounded text-sm font-medium"
                style={{ backgroundColor: '#C9A84C', color: '#0F0E0C', minHeight: '44px' }}
              >
                Take Long Rest
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RestSystem() {
  const character = useCharacterStore((s) => s.character);

  const [showShortRest, setShowShortRest] = useState(false);
  const [showLongRest, setShowLongRest] = useState(false);

  if (!character) return null;

  const tint = getClassTint(character.class);
  const availableDice = character.hitDice.filter((d) => !d.expended).length;
  const totalDice = character.hitDice.length;
  const classDef = CLASSES[character.class];

  return (
    <>
      <div className="panel-card">
        <h2 className="section-header mb-4" style={{ color: tint }}>
          Rest
        </h2>

        {/* Hit Dice info */}
        <div
          className="flex items-center justify-between p-3 rounded mb-4"
          style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
        >
          <div>
            <p className="text-xs" style={{ color: '#8A8070' }}>Hit Dice Pool</p>
            <p className="font-mono-dice text-sm" style={{ color: '#EDE8DC' }}>
              {availableDice}d{classDef.hitDie} available
            </p>
            <p className="text-xs" style={{ color: '#8A8070' }}>
              {totalDice - availableDice} expended
            </p>
          </div>
          <div
            className="flex flex-col items-center justify-center rounded-full border-2 w-12 h-12"
            style={{
              borderColor: availableDice > 0 ? '#C9A84C' : '#3A3528',
              backgroundColor: '#1C1A15',
            }}
          >
            <span
              className="font-mono-dice font-bold text-sm"
              style={{ color: availableDice > 0 ? '#C9A84C' : '#8A8070' }}
            >
              {availableDice}
            </span>
          </div>
        </div>

        {/* Rest Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowShortRest(true)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded text-sm font-medium transition-all"
            style={{
              backgroundColor: '#4A6FA522',
              border: '1px solid #4A6FA5',
              color: '#4A6FA5',
              minHeight: '52px',
            }}
          >
            <Moon size={16} />
            Short Rest
          </button>
          <button
            type="button"
            onClick={() => setShowLongRest(true)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded text-sm font-medium transition-all"
            style={{
              backgroundColor: '#C9A84C22',
              border: '1px solid #C9A84C',
              color: '#C9A84C',
              minHeight: '52px',
            }}
          >
            <Sun size={16} />
            Long Rest
          </button>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showShortRest && (
          <ShortRestDialog onClose={() => setShowShortRest(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLongRest && (
          <LongRestDialog onClose={() => setShowLongRest(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
