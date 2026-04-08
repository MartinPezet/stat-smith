'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Sparkles,
  X,
  AlertTriangle,
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { useCharacterStore } from '@/store/characterStore';
import { SPELLS } from '@/lib/data/spells';
import type { SpellData } from '@/lib/data/spells';
import { getStandardSlots, getPactMagicSlots, getSpellcastingType } from '@/lib/data/spellSlots';
import {
  getSubclassBonusSpellIds,
  getSpellcastingTint,
} from '@/lib/data/subclasses';
import {
  getPreparationModel,
  getPreparedSpellCap,
  getSpellsKnownMax,
} from '@/lib/data/spellsKnownTable';
import { CLASSES } from '@/lib/data/classes';
import { getAbilityModifier, getProficiencyBonus, formatModifier } from '@/lib/calculations';
import type { ClassKey, AbilityScores } from '@/lib/types';

// ─── Helper: spell save DC / attack bonus ─────────────────────────────────────

function getSpellcastingStats(
  classKey: ClassKey,
  subclassKey: string | null,
  level: number,
  abilityScores: AbilityScores
): {
  ability: string;
  abilityLabel: string;
  modifier: number | null;
  saveDC: number | null;
  attackBonus: number | null;
} {
  const classDef = CLASSES[classKey];
  let abilityKey: string | null = classDef.spellcastingAbility ?? null;

  // Override for Eldritch Knight / Arcane Trickster
  if (classKey === 'fighter' && subclassKey === 'eldritchKnight') abilityKey = 'int';
  if (classKey === 'rogue' && subclassKey === 'arcaneTrickster') abilityKey = 'int';

  if (!abilityKey) {
    return { ability: '', abilityLabel: '—', modifier: null, saveDC: null, attackBonus: null };
  }

  const score = (abilityScores as unknown as Record<string, number>)[abilityKey] ?? 0;
  if (score === 0) {
    return { ability: abilityKey, abilityLabel: abilityKey.toUpperCase(), modifier: null, saveDC: null, attackBonus: null };
  }

  const mod = getAbilityModifier(score);
  const prof = getProficiencyBonus(level);
  return {
    ability: abilityKey,
    abilityLabel: abilityKey.toUpperCase(),
    modifier: mod,
    saveDC: 8 + prof + mod,
    attackBonus: prof + mod,
  };
}

// ─── Spell Slot Pips ──────────────────────────────────────────────────────────

interface SpellSlotRowProps {
  levelLabel: string;
  total: number;
  expended: number;
  onToggle: (pipIndex: number) => void;
  tint: string;
}

function SpellSlotRow({ levelLabel, total, expended, onToggle, tint }: SpellSlotRowProps) {
  if (total === 0) return null;

  return (
    <div className="flex items-center gap-2 py-1">
      <span
        className="text-xs font-cinzel uppercase tracking-wide w-12 shrink-0 text-right"
        style={{ color: '#8A8070' }}
      >
        {levelLabel}
      </span>
      <div className="flex gap-1.5 flex-wrap">
        {Array.from({ length: total }, (_, i) => {
          const isExpended = i < expended;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onToggle(i)}
              aria-label={`${levelLabel} slot ${i + 1}: ${isExpended ? 'expended, click to restore' : 'available, click to expend'}`}
              className="rounded-full border-2 transition-all"
              style={{
                width: 18,
                height: 18,
                backgroundColor: isExpended ? 'transparent' : tint,
                borderColor: isExpended ? '#3A3528' : tint,
                opacity: isExpended ? 0.4 : 1,
                cursor: 'pointer',
                minWidth: 18,
                minHeight: 18,
              }}
            />
          );
        })}
      </div>
      <span className="text-xs ml-auto" style={{ color: '#8A8070' }}>
        {total - expended}/{total}
      </span>
    </div>
  );
}

// ─── Standard Spell Slots Section ─────────────────────────────────────────────

function StandardSlotSection({ tint }: { tint: string }) {
  const character = useCharacterStore((s) => s.character);
  const toggleSpellSlot = useCharacterStore((s) => s.toggleSpellSlot);

  if (!character) return null;

  const slots = getStandardSlots(character.class, character.level, character.subclass);
  const hasAnySlots = slots.some((s) => s > 0);

  if (!hasAnySlots) {
    return (
      <p className="text-xs" style={{ color: '#8A8070' }}>
        No spell slots available at this level.
      </p>
    );
  }

  const LEVEL_LABELS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'];

  return (
    <div className="space-y-0.5">
      {slots.map((total, i) => (
        <SpellSlotRow
          key={i}
          levelLabel={LEVEL_LABELS[i]}
          total={total}
          expended={character.spellSlotsExpended[i] ?? 0}
          onToggle={(pipIndex) => toggleSpellSlot(i, pipIndex)}
          tint={tint}
        />
      ))}
    </div>
  );
}

// ─── Pact Magic Section (Warlock) ─────────────────────────────────────────────

function PactMagicSection() {
  const character = useCharacterStore((s) => s.character);
  const togglePactMagicSlot = useCharacterStore((s) => s.togglePactMagicSlot);

  if (!character || character.class !== 'warlock') return null;

  const { slots, slotLevel } = getPactMagicSlots(character.level);
  const expended = character.pactMagicExpended;

  return (
    <div
      className="rounded-lg p-3 mt-3"
      style={{
        backgroundColor: '#1A1520',
        border: '2px solid #5A3A8B',
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Sparkles size={14} style={{ color: '#5A3A8B' }} />
        <span className="text-xs font-cinzel uppercase tracking-widest" style={{ color: '#5A3A8B' }}>
          Pact Magic
        </span>
        <span className="text-xs ml-auto" style={{ color: '#8A8070' }}>
          {slots - expended}/{slots} slots · {slotLevel === 1 ? '1st' : slotLevel === 2 ? '2nd' : slotLevel === 3 ? '3rd' : `${slotLevel}th`} level
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex gap-2">
          {Array.from({ length: slots }, (_, i) => {
            const isExpended = i < expended;
            return (
              <button
                key={i}
                type="button"
                onClick={() => togglePactMagicSlot(i)}
                aria-label={`Pact Magic slot ${i + 1}: ${isExpended ? 'expended' : 'available'}`}
                className="rounded-full border-2 transition-all"
                style={{
                  width: 22,
                  height: 22,
                  backgroundColor: isExpended ? 'transparent' : '#5A3A8B',
                  borderColor: isExpended ? '#3A3528' : '#5A3A8B',
                  opacity: isExpended ? 0.3 : 1,
                  cursor: 'pointer',
                  minWidth: 22,
                  minHeight: 22,
                }}
              />
            );
          })}
        </div>
        <span className="text-xs" style={{ color: '#8A8070' }}>
          Recovers on Short Rest
        </span>
      </div>
    </div>
  );
}

// ─── Arcane Recovery (Wizard only) ────────────────────────────────────────────

function ArcaneRecoveryButton({ tint }: { tint: string }) {
  const character = useCharacterStore((s) => s.character);
  const useArcaneRecovery = useCharacterStore((s) => s.useArcaneRecovery);

  const [showUI, setShowUI] = useState(false);
  const [selections, setSelections] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0]);

  if (!character || character.class !== 'wizard') return null;

  const slots = getStandardSlots(character.class, character.level, character.subclass);
  const budget = Math.ceil(character.level / 2);
  const maxSlotLevel = 5; // can't recover 6th level or higher

  // Count expended slots per level (only levels 1-5)
  const recoverableSlots = slots.map((total, i) => {
    if (i >= maxSlotLevel) return 0; // can't recover 6th+
    return character.spellSlotsExpended[i] ?? 0;
  });

  const isAllFull = recoverableSlots.every((e) => e === 0);
  const used = character.arcaneRecoveryUsed;

  const selectedTotal = selections.reduce((sum, count, i) => sum + count * (i + 1), 0);
  const remainingBudget = budget - selectedTotal;

  function handleConfirm() {
    useArcaneRecovery(selections);
    setSelections([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    setShowUI(false);
  }

  function handleCancel() {
    setSelections([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    setShowUI(false);
  }

  return (
    <>
      <div className="mt-3 pt-3" style={{ borderTop: '1px solid #3A3528' }}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-cinzel uppercase tracking-wide" style={{ color: '#8A8070' }}>
            Arcane Recovery
          </span>
          <button
            type="button"
            onClick={() => {
              if (!used && !isAllFull) setShowUI(true);
            }}
            disabled={used || isAllFull}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs"
            style={{
              backgroundColor: used || isAllFull ? '#26231A' : `${tint}22`,
              border: `1px solid ${used || isAllFull ? '#3A3528' : tint}`,
              color: used || isAllFull ? '#8A8070' : tint,
              cursor: used || isAllFull ? 'not-allowed' : 'pointer',
              opacity: used || isAllFull ? 0.7 : 1,
            }}
            title={
              used
                ? 'Arcane Recovery recharges on Long Rest'
                : isAllFull
                ? 'All recoverable slots are already full'
                : `Recover spell slots (up to level ${maxSlotLevel}, budget: ${budget} levels)`
            }
          >
            <RotateCcw size={10} />
            {used ? 'Used' : 'Recover Slots'}
          </button>
        </div>
        {used && (
          <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
            Recharges on Long Rest
          </p>
        )}
        {isAllFull && !used && (
          <p className="text-xs mt-1" style={{ color: '#8A8070' }}>
            All recoverable slots are already available.
          </p>
        )}
      </div>

      {/* Recovery UI */}
      <AnimatePresence>
        {showUI && (
          <div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-lg p-5"
              style={{ backgroundColor: '#1C1A15', border: '1px solid #3A3528' }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-cinzel text-sm" style={{ color: '#EDE8DC' }}>
                  Arcane Recovery
                </h3>
                <button type="button" onClick={handleCancel} style={{ color: '#8A8070', background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={16} />
                </button>
              </div>
              <p className="text-xs mb-3" style={{ color: '#8A8070' }}>
                Recover spell slots totaling up to level{' '}
                <span style={{ color: tint }}>{budget}</span> (no slot of 6th+).
                Budget remaining:{' '}
                <span style={{ color: remainingBudget < 0 ? '#B03030' : tint }}>
                  {remainingBudget}
                </span>
              </p>

              <div className="space-y-2 mb-4">
                {slots.map((total, i) => {
                  if (i >= maxSlotLevel) return null; // no 6th+ recovery
                  const expended = character.spellSlotsExpended[i] ?? 0;
                  const canRecover = recoverableSlots[i];
                  if (total === 0 && canRecover === 0) return null;

                  const slotLevelCost = i + 1;
                  const selected = selections[i] ?? 0;
                  const maxCanSelect = Math.min(
                    canRecover,
                    Math.floor((remainingBudget + selected * slotLevelCost) / slotLevelCost)
                  );

                  const LEVEL_LABELS = ['1st', '2nd', '3rd', '4th', '5th'];
                  return (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: expended > 0 ? '#EDE8DC' : '#8A8070' }}>
                        {LEVEL_LABELS[i]} ({expended} expended)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelections((prev) => {
                              const next = [...prev];
                              next[i] = Math.max(0, (next[i] ?? 0) - 1);
                              return next;
                            });
                          }}
                          disabled={selected === 0}
                          className="w-6 h-6 rounded flex items-center justify-center text-xs"
                          style={{
                            backgroundColor: '#26231A',
                            border: '1px solid #3A3528',
                            color: selected === 0 ? '#3A3528' : '#EDE8DC',
                            cursor: selected === 0 ? 'not-allowed' : 'pointer',
                          }}
                        >
                          −
                        </button>
                        <span className="text-xs w-4 text-center font-mono-dice" style={{ color: tint }}>
                          {selected}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelections((prev) => {
                              const next = [...prev];
                              next[i] = Math.min(maxCanSelect, (next[i] ?? 0) + 1);
                              return next;
                            });
                          }}
                          disabled={selected >= maxCanSelect}
                          className="w-6 h-6 rounded flex items-center justify-center text-xs"
                          style={{
                            backgroundColor: '#26231A',
                            border: '1px solid #3A3528',
                            color: selected >= maxCanSelect ? '#3A3528' : '#EDE8DC',
                            cursor: selected >= maxCanSelect ? 'not-allowed' : 'pointer',
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 py-2 rounded text-xs"
                  style={{ backgroundColor: '#26231A', border: '1px solid #3A3528', color: '#8A8070', minHeight: '36px' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={selectedTotal === 0 || remainingBudget < 0}
                  className="flex-1 py-2 rounded text-xs font-medium"
                  style={{
                    backgroundColor: selectedTotal === 0 || remainingBudget < 0 ? '#26231A' : tint,
                    color: selectedTotal === 0 || remainingBudget < 0 ? '#8A8070' : '#0F0E0C',
                    minHeight: '36px',
                    cursor: selectedTotal === 0 || remainingBudget < 0 ? 'not-allowed' : 'pointer',
                    border: 'none',
                  }}
                >
                  Recover ({selectedTotal} levels)
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Spell Card ───────────────────────────────────────────────────────────────

interface SpellCardProps {
  spell: SpellData;
  isKnown: boolean;
  isPrepared: boolean;
  isSubclassBonus: boolean;
  preparationModel: ReturnType<typeof getPreparationModel>;
  onAddToSpellbook?: () => void;
  onRemoveFromSpellbook?: () => void;
  onTogglePrepared?: () => void;
  onActivate?: () => void;
  addError?: string | null;
  prepError?: string | null;
}

function SpellCard({
  spell,
  isKnown,
  isPrepared,
  isSubclassBonus,
  preparationModel,
  onAddToSpellbook,
  onRemoveFromSpellbook,
  onTogglePrepared,
  onActivate,
  addError,
  prepError,
}: SpellCardProps) {
  const [expanded, setExpanded] = useState(false);

  const levelLabel = spell.level === 0 ? 'Cantrip' : `Level ${spell.level}`;

  // Build components string — M only shown if spell.components.m is true
  const componentsStr = [
    spell.components.v ? 'V' : null,
    spell.components.s ? 'S' : null,
    spell.components.m ? `M (${spell.components.material ?? ''})` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      className="rounded p-2.5 mb-2"
      style={{
        backgroundColor: '#1C1A15',
        border: `1px solid ${isPrepared || isSubclassBonus ? '#3A3528' : '#2A2820'}`,
      }}
    >
      {/* Spell name row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <span className="text-sm font-medium" style={{ color: '#EDE8DC' }}>
            {spell.name}
          </span>
          {spell.ritual && (
            <span
              className="text-xs px-1 py-0.5 rounded font-cinzel"
              style={{ backgroundColor: '#26231A', color: '#8A8070', border: '1px solid #3A3528', fontSize: '10px' }}
            >
              [R]
            </span>
          )}
          {spell.concentration && (
            <span
              className="text-xs px-1 py-0.5 rounded font-cinzel"
              style={{ backgroundColor: '#4A6FA522', color: '#4A6FA5', border: '1px solid #4A6FA544', fontSize: '10px' }}
            >
              [C]
            </span>
          )}
          {isSubclassBonus && (
            <span
              className="text-xs px-1 py-0.5 rounded"
              style={{ backgroundColor: '#5A3A8B22', color: '#9A6ACB', border: '1px solid #5A3A8B44', fontSize: '10px' }}
            >
              Subclass
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Add to active spells */}
          {(isPrepared || isSubclassBonus || preparationModel === 'spells-known') && onActivate && (
            <button
              type="button"
              onClick={onActivate}
              title="Activate spell"
              className="px-1.5 py-0.5 rounded text-xs"
              style={{
                backgroundColor: '#4A6FA522',
                border: '1px solid #4A6FA5',
                color: '#4A6FA5',
                cursor: 'pointer',
                fontSize: '10px',
              }}
            >
              Cast
            </button>
          )}

          {/* Wizard spellbook controls */}
          {preparationModel === 'spellbook' && !isSubclassBonus && (
            <>
              {!isKnown ? (
                <button
                  type="button"
                  onClick={onAddToSpellbook}
                  title="Add to spellbook"
                  className="px-1.5 py-0.5 rounded text-xs"
                  style={{
                    backgroundColor: '#26231A',
                    border: '1px solid #3A3528',
                    color: '#8A8070',
                    cursor: 'pointer',
                    fontSize: '10px',
                  }}
                >
                  + Book
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onTogglePrepared}
                    title={isPrepared ? 'Unprepare' : 'Prepare'}
                    className="px-1.5 py-0.5 rounded text-xs"
                    style={{
                      backgroundColor: isPrepared ? '#C9A84C22' : '#26231A',
                      border: `1px solid ${isPrepared ? '#C9A84C' : '#3A3528'}`,
                      color: isPrepared ? '#C9A84C' : '#8A8070',
                      cursor: 'pointer',
                      fontSize: '10px',
                    }}
                  >
                    {isPrepared ? '★ Prep' : '☆ Prep'}
                  </button>
                  <button
                    type="button"
                    onClick={onRemoveFromSpellbook}
                    title="Remove from spellbook"
                    className="px-1.5 py-0.5 rounded text-xs"
                    style={{
                      backgroundColor: '#26231A',
                      border: '1px solid #3A3528',
                      color: '#B03030',
                      cursor: 'pointer',
                      fontSize: '10px',
                    }}
                  >
                    <X size={10} />
                  </button>
                </>
              )}
            </>
          )}

          {/* Prepared caster controls (Cleric, Druid, Paladin, Ranger) */}
          {(preparationModel === 'prepared' || preparationModel === 'half-prepared') && !isSubclassBonus && (
            <button
              type="button"
              onClick={onTogglePrepared}
              title={isPrepared ? 'Unprepare' : 'Prepare'}
              className="px-1.5 py-0.5 rounded text-xs"
              style={{
                backgroundColor: isPrepared ? '#C9A84C22' : '#26231A',
                border: `1px solid ${isPrepared ? '#C9A84C' : '#3A3528'}`,
                color: isPrepared ? '#C9A84C' : '#8A8070',
                cursor: 'pointer',
                fontSize: '10px',
              }}
            >
              {isPrepared ? '★ Prep' : '☆ Prep'}
            </button>
          )}

          {/* Spells-known controls (Bard, Sorcerer, Warlock, EK, AT) */}
          {(preparationModel === 'spells-known' || preparationModel === 'third-caster') && !isSubclassBonus && (
            <>
              {!isPrepared ? (
                <button
                  type="button"
                  onClick={onTogglePrepared}
                  title="Learn spell"
                  className="px-1.5 py-0.5 rounded text-xs"
                  style={{
                    backgroundColor: '#26231A',
                    border: '1px solid #3A3528',
                    color: '#8A8070',
                    cursor: 'pointer',
                    fontSize: '10px',
                  }}
                >
                  + Learn
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onTogglePrepared}
                  title="Forget spell"
                  className="px-1.5 py-0.5 rounded text-xs"
                  style={{
                    backgroundColor: '#C9A84C22',
                    border: '1px solid #C9A84C',
                    color: '#C9A84C',
                    cursor: 'pointer',
                    fontSize: '10px',
                  }}
                >
                  ★ Known
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Error messages */}
      {addError && (
        <p className="text-xs mt-1" style={{ color: '#B03030' }}>⚠ {addError}</p>
      )}
      {prepError && (
        <p className="text-xs mt-1" style={{ color: '#B03030' }}>⚠ {prepError}</p>
      )}

      {/* Always-visible spell metadata — all required fields always in DOM */}
      <div className="mt-1.5 space-y-0.5">
        {/* Level · School */}
        <div className="flex flex-wrap gap-x-3 gap-y-0.5">
          <span className="text-xs" style={{ color: '#8A8070' }}>
            <span style={{ color: '#EDE8DC' }}>{levelLabel}</span> · {spell.school}
          </span>
          <span className="text-xs" style={{ color: '#8A8070' }}>CT: {spell.castingTime}</span>
          <span className="text-xs" style={{ color: '#8A8070' }}>Range: {spell.range}</span>
        </div>

        {/* Duration (with [C] badge if concentration) */}
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-xs" style={{ color: '#8A8070' }}>
            <span style={{ color: '#EDE8DC' }}>Duration:</span> {spell.duration}
          </span>
          {spell.concentration && (
            <span
              className="text-xs px-1 py-0.5 rounded"
              style={{ backgroundColor: '#4A6FA522', color: '#4A6FA5', fontSize: '10px' }}
            >
              [C]
            </span>
          )}
        </div>

        {/* Components — M indicator only shown when spell has material component */}
        <div className="text-xs" style={{ color: '#8A8070' }}>
          <span style={{ color: '#EDE8DC' }}>Components:</span>{' '}
          {componentsStr}
        </div>
      </div>

      {/* Description — always rendered in DOM (required field per spec) */}
      <div className="mt-1.5">
        <p
          className="text-xs leading-relaxed"
          style={{
            color: '#8A8070',
            display: '-webkit-box',
            WebkitLineClamp: expanded ? 'unset' : 3,
            WebkitBoxOrient: 'vertical',
            overflow: expanded ? 'visible' : 'hidden',
          }}
        >
          {spell.description}
        </p>
      </div>

      {/* At Higher Levels — shown when expanded */}
      {expanded && spell.atHigherLevels && (
        <div
          className="rounded p-2 mt-1 text-xs"
          style={{ backgroundColor: '#26231A', border: '1px solid #3A3528', color: '#8A8070' }}
        >
          <span className="font-medium" style={{ color: '#C9A84C' }}>At Higher Levels: </span>
          {spell.atHigherLevels}
        </div>
      )}

      {/* Toggle expand */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-1 mt-1 text-xs"
        style={{ color: '#8A8070', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      >
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {expanded ? 'Less' : spell.atHigherLevels ? 'Details & Scaling' : 'More'}
      </button>
    </div>
  );
}

// ─── Spell Browser ────────────────────────────────────────────────────────────

const SCHOOLS = ['Abjuration', 'Conjuration', 'Divination', 'Enchantment', 'Evocation', 'Illusion', 'Necromancy', 'Transmutation'] as const;

interface SpellBrowserProps {
  tint: string;
  classKey: ClassKey;
  subclassKey: string | null;
  level: number;
  abilityScores: AbilityScores;
}

function SpellBrowser({ tint, classKey, subclassKey, level, abilityScores }: SpellBrowserProps) {
  const character = useCharacterStore((s) => s.character);
  const addToSpellbook = useCharacterStore((s) => s.addToSpellbook);
  const removeFromSpellbook = useCharacterStore((s) => s.removeFromSpellbook);
  const addPreparedSpell = useCharacterStore((s) => s.addPreparedSpell);
  const removePreparedSpell = useCharacterStore((s) => s.removePreparedSpell);
  const activateSpell = useCharacterStore((s) => s.activateSpell);
  const startConcentrationConflict = useCharacterStore((s) => s.startConcentrationConflict);
  const pendingConcentrationSpell = useCharacterStore((s) => s.pendingConcentrationSpell);
  const confirmConcentrationSwitch = useCharacterStore((s) => s.confirmConcentrationSwitch);
  const cancelConcentrationSwitch = useCharacterStore((s) => s.cancelConcentrationSwitch);

  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<number | null>(null);
  const [schoolFilter, setSchoolFilter] = useState<string | null>(null);
  const [errorBySpell, setErrorBySpell] = useState<Record<string, string>>({});

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    // Instant clear when search is empty; otherwise debounce at 250ms
    if (searchText === '') {
      setDebouncedSearch('');
    } else {
      debounceRef.current = setTimeout(() => {
        setDebouncedSearch(searchText);
      }, 250);
    }
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchText]);

  if (!character) return null;

  const preparationModel = getPreparationModel(classKey, subclassKey);
  const spellcastingAbility = CLASSES[classKey].spellcastingAbility
    ?? (subclassKey === 'eldritchKnight' || subclassKey === 'arcaneTrickster' ? 'int' : null);
  const abilityMod = spellcastingAbility
    ? getAbilityModifier((abilityScores as unknown as Record<string, number>)[spellcastingAbility] ?? 10)
    : 0;

  // Subclass bonus spell IDs
  const bonusSpellIds = new Set(
    getSubclassBonusSpellIds(subclassKey, level, new Set(character.preparedSpellIds))
  );

  // Prepared cap
  const preparedCap = getPreparedSpellCap(classKey, level, abilityMod);
  const spellsKnownMax = getSpellsKnownMax(classKey, level);

  // Current prepared count (excluding subclass bonus spells)
  const preparedCount = character.preparedSpellIds.filter((id) => !bonusSpellIds.has(id)).length;
  const spellbookCount = character.spellbookIds.length;

  // Build class spell list
  const classSpells = useMemo(() => {
    // For EK/AT, use wizard spell list
    let targetClass: ClassKey = classKey;
    if (classKey === 'fighter' || classKey === 'rogue') {
      targetClass = 'wizard';
    }
    return SPELLS.filter((sp) => sp.classes.includes(targetClass));
  }, [classKey]);

  // Filter spells
  const filteredSpells = useMemo(() => {
    const search = debouncedSearch.toLowerCase();
    return classSpells.filter((sp) => {
      if (search && !sp.name.toLowerCase().includes(search)) return false;
      if (levelFilter !== null && sp.level !== levelFilter) return false;
      if (schoolFilter && sp.school !== schoolFilter) return false;
      return true;
    });
  }, [classSpells, debouncedSearch, levelFilter, schoolFilter]);

  // Active spells info
  const activeConcentrationSpells = character.activeSpells.filter((entry) => {
    const spellData = SPELLS.find((s) => s.id === entry.spellId);
    return spellData?.concentration;
  });

  // Pending concentration spell name (from store)
  const pendingSpellData = pendingConcentrationSpell
    ? SPELLS.find((s) => s.id === pendingConcentrationSpell)
    : null;
  const currentConcentrationEntry = activeConcentrationSpells[0];
  const currentConcentrationSpell = currentConcentrationEntry
    ? SPELLS.find((s) => s.id === currentConcentrationEntry.spellId)
    : null;

  function handleActivateSpell(spellId: string) {
    if (!character) return;
    const spellData = SPELLS.find((s) => s.id === spellId);
    if (!spellData) return;

    if (spellData.concentration && activeConcentrationSpells.length > 0) {
      // Concentration conflict — use store to track pending spell
      startConcentrationConflict(spellId);
    } else {
      activateSpell(spellId);
    }
  }

  function handleConfirmConcentrationSwitch() {
    // Store's confirmConcentrationSwitch removes old concentration spells and activates new one
    confirmConcentrationSwitch();
  }

  function handleCancelConcentrationSwitch() {
    cancelConcentrationSwitch();
  }

  function clearError(spellId: string) {
    setErrorBySpell((prev) => {
      const next = { ...prev };
      delete next[spellId];
      return next;
    });
  }

  function handleAddToSpellbook(spellId: string) {
    clearError(spellId);
    addToSpellbook(spellId);
  }

  function handleTogglePrepared(spellId: string) {
    if (!character) return;
    clearError(spellId);

    const isCurrentlyPrepared = character.preparedSpellIds.includes(spellId);

    if (isCurrentlyPrepared) {
      removePreparedSpell(spellId);
      return;
    }

    // Validation for prepared cap
    if (preparationModel === 'prepared' || preparationModel === 'half-prepared') {
      if (preparedCap !== null && preparedCount >= preparedCap) {
        setErrorBySpell((prev) => ({
          ...prev,
          [spellId]: `Prepared limit reached (${preparedCap}). Unprepare another spell first.`,
        }));
        return;
      }
    }

    // Validation for spellbook prepared cap
    if (preparationModel === 'spellbook') {
      if (preparedCap !== null && preparedCount >= preparedCap) {
        setErrorBySpell((prev) => ({
          ...prev,
          [spellId]: `Prepared limit reached (${preparedCap}/${preparedCap}). Unprepare another spell first.`,
        }));
        return;
      }
    }

    // Validation for spells known
    if (preparationModel === 'spells-known' || preparationModel === 'third-caster') {
      if (spellsKnownMax !== null && preparedCount >= spellsKnownMax) {
        setErrorBySpell((prev) => ({
          ...prev,
          [spellId]: `Spells known limit reached (${spellsKnownMax}). Forget another spell first.`,
        }));
        return;
      }
    }

    addPreparedSpell(spellId);
  }

  const LEVEL_LABELS_FILTER = ['Cantrip', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'];

  return (
    <div>
      {/* Concentration conflict modal — uses store's pendingConcentrationSpell */}
      <AnimatePresence>
        {pendingConcentrationSpell && (
          <div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-lg p-5"
              style={{ backgroundColor: '#1C1A15', border: '1px solid #B03030' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} style={{ color: '#B03030' }} />
                <h3 className="font-cinzel text-sm" style={{ color: '#EDE8DC' }}>
                  Concentration Conflict
                </h3>
              </div>
              <p className="text-sm mb-4" style={{ color: '#8A8070' }}>
                You are already concentrating on{' '}
                <span style={{ color: '#EDE8DC' }}>
                  {currentConcentrationSpell?.name ?? 'a spell'}
                </span>
                . Activating{' '}
                <span style={{ color: '#EDE8DC' }}>
                  {pendingSpellData?.name ?? 'this spell'}
                </span>{' '}
                will end your concentration on the current spell.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCancelConcentrationSwitch}
                  className="flex-1 py-2 rounded text-xs"
                  style={{
                    backgroundColor: '#26231A',
                    border: '1px solid #3A3528',
                    color: '#8A8070',
                    minHeight: '36px',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmConcentrationSwitch}
                  className="flex-1 py-2 rounded text-xs font-medium"
                  style={{
                    backgroundColor: '#B0303022',
                    border: '1px solid #B03030',
                    color: '#B03030',
                    minHeight: '36px',
                    cursor: 'pointer',
                  }}
                >
                  Drop & Cast
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prepared count display */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs" style={{ color: '#8A8070' }}>
          {preparationModel === 'spellbook' && (
            <>
              <span>Spellbook: {spellbookCount} spells</span>
              {preparedCap !== null && (
                <span
                  style={{
                    color: preparedCount >= preparedCap ? '#B03030' : '#4A8C5C',
                  }}
                >
                  · Prepared: {preparedCount}/{preparedCap}
                </span>
              )}
            </>
          )}
          {(preparationModel === 'prepared' || preparationModel === 'half-prepared') &&
            preparedCap !== null && (
              <span
                style={{
                  color: preparedCount >= preparedCap ? '#B03030' : '#4A8C5C',
                }}
              >
                Prepared: {preparedCount}/{preparedCap}
              </span>
            )}
          {(preparationModel === 'spells-known' || preparationModel === 'third-caster') &&
            spellsKnownMax !== null && (
              <span
                style={{
                  color: preparedCount >= spellsKnownMax ? '#B03030' : '#4A8C5C',
                }}
              >
                Spells Known: {preparedCount}/{spellsKnownMax}
              </span>
            )}
          {preparationModel === 'spells-known' && !spellsKnownMax && (
            <span>Spells Known</span>
          )}
        </div>
      </div>

      {/* Search and filters */}
      <div className="space-y-2 mb-3">
        <div
          className="flex items-center gap-2 rounded px-2 py-1.5"
          style={{ backgroundColor: '#26231A', border: '1px solid #3A3528' }}
        >
          <Search size={12} style={{ color: '#8A8070', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search spells…"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="flex-1 bg-transparent text-xs outline-none"
            style={{ color: '#EDE8DC' }}
          />
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText('')}
              style={{ color: '#8A8070', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={12} />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <select
            value={levelFilter ?? ''}
            onChange={(e) => setLevelFilter(e.target.value === '' ? null : Number(e.target.value))}
            className="flex-1 rounded text-xs px-2 py-1.5 outline-none"
            style={{
              backgroundColor: '#26231A',
              border: '1px solid #3A3528',
              color: levelFilter !== null ? '#EDE8DC' : '#8A8070',
            }}
          >
            <option value="">All Levels</option>
            {LEVEL_LABELS_FILTER.map((label, i) => (
              <option key={i} value={i}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={schoolFilter ?? ''}
            onChange={(e) => setSchoolFilter(e.target.value || null)}
            className="flex-1 rounded text-xs px-2 py-1.5 outline-none"
            style={{
              backgroundColor: '#26231A',
              border: '1px solid #3A3528',
              color: schoolFilter ? '#EDE8DC' : '#8A8070',
            }}
          >
            <option value="">All Schools</option>
            {SCHOOLS.map((school) => (
              <option key={school} value={school}>
                {school}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Spell list */}
      <div className="max-h-96 overflow-y-auto pr-1">
        {filteredSpells.length === 0 ? (
          <p className="text-sm text-center py-4" style={{ color: '#8A8070' }}>
            No spells found. Try adjusting your search or filters.
          </p>
        ) : (
          filteredSpells.map((spell) => {
            const isKnown = character.spellbookIds.includes(spell.id);
            const isPrepared = character.preparedSpellIds.includes(spell.id);
            const isBonusSpell = bonusSpellIds.has(spell.id);

            return (
              <SpellCard
                key={spell.id}
                spell={spell}
                isKnown={isKnown}
                isPrepared={isPrepared}
                isSubclassBonus={isBonusSpell}
                preparationModel={preparationModel}
                onAddToSpellbook={() => handleAddToSpellbook(spell.id)}
                onRemoveFromSpellbook={() => removeFromSpellbook(spell.id)}
                onTogglePrepared={() => handleTogglePrepared(spell.id)}
                onActivate={() => handleActivateSpell(spell.id)}
                addError={errorBySpell[spell.id] ?? null}
                prepError={null}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Active Spells Panel ──────────────────────────────────────────────────────

function ActiveSpellsPanel({ tint }: { tint: string }) {
  const character = useCharacterStore((s) => s.character);
  const deactivateSpell = useCharacterStore((s) => s.deactivateSpell);

  if (!character) return null;

  const { activeSpells } = character;

  if (activeSpells.length === 0) {
    return (
      <p className="text-xs" style={{ color: '#8A8070' }}>
        No active spells. Use the &ldquo;Cast&rdquo; button on a spell to track it here.
      </p>
    );
  }

  return (
    <div className="space-y-2 max-h-80 overflow-y-auto">
      {activeSpells.map((entry) => {
        const spell = SPELLS.find((s) => s.id === entry.spellId);
        if (!spell) return null;

        return (
          <div
            key={entry.id}
            className="flex items-start justify-between gap-2 rounded p-2"
            style={{
              backgroundColor: '#1C1A15',
              border: `1px solid ${spell.concentration ? '#4A6FA544' : '#3A3528'}`,
            }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-medium" style={{ color: '#EDE8DC' }}>
                  {spell.name}
                </span>
                {spell.concentration && (
                  <span
                    className="text-xs px-1 py-0.5 rounded"
                    style={{ backgroundColor: '#4A6FA522', color: '#4A6FA5', fontSize: '10px' }}
                  >
                    [C]
                  </span>
                )}
                {spell.ritual && (
                  <span
                    className="text-xs px-1 py-0.5 rounded"
                    style={{ backgroundColor: '#26231A', color: '#8A8070', fontSize: '10px' }}
                  >
                    [R]
                  </span>
                )}
              </div>
              <p className="text-xs mt-0.5" style={{ color: '#8A8070' }}>
                {spell.duration}
              </p>
              <p className="text-xs" style={{ color: '#8A8070' }}>
                {spell.level === 0 ? 'Cantrip' : `Level ${spell.level}`} · {spell.school}
              </p>
            </div>
            <button
              type="button"
              onClick={() => deactivateSpell(entry.id)}
              title="End spell"
              className="rounded p-1 shrink-0"
              style={{
                backgroundColor: '#26231A',
                border: '1px solid #3A3528',
                color: '#8A8070',
                cursor: 'pointer',
                minWidth: 28,
                minHeight: 28,
              }}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ─── Known/Prepared Spells List ───────────────────────────────────────────────

function KnownPreparedList({
  tint,
  classKey,
  subclassKey,
  level,
  abilityScores,
}: {
  tint: string;
  classKey: ClassKey;
  subclassKey: string | null;
  level: number;
  abilityScores: AbilityScores;
}) {
  const character = useCharacterStore((s) => s.character);
  const addPreparedSpell = useCharacterStore((s) => s.addPreparedSpell);
  const removePreparedSpell = useCharacterStore((s) => s.removePreparedSpell);
  const removeFromSpellbook = useCharacterStore((s) => s.removeFromSpellbook);
  const activateSpell = useCharacterStore((s) => s.activateSpell);
  const startConcentrationConflict = useCharacterStore((s) => s.startConcentrationConflict);
  const pendingConcentrationSpell = useCharacterStore((s) => s.pendingConcentrationSpell);
  const confirmConcentrationSwitch = useCharacterStore((s) => s.confirmConcentrationSwitch);
  const cancelConcentrationSwitch = useCharacterStore((s) => s.cancelConcentrationSwitch);
  const [listErrors, setListErrors] = useState<Record<string, string>>({});

  if (!character) return null;

  const preparationModel = getPreparationModel(classKey, subclassKey);
  const bonusSpellIds = new Set(
    getSubclassBonusSpellIds(subclassKey, level, new Set(character.preparedSpellIds))
  );

  // Build the full list: for Wizard, spellbookIds + bonusSpellIds; for others preparedSpellIds + bonusSpellIds
  let displayIds: string[];
  if (preparationModel === 'spellbook') {
    // Show all spellbook spells (with prepared indicator)
    const allIds = new Set([...character.spellbookIds, ...bonusSpellIds]);
    displayIds = Array.from(allIds);
  } else {
    // Show prepared + bonus spells
    const allIds = new Set([...character.preparedSpellIds, ...bonusSpellIds]);
    displayIds = Array.from(allIds);
  }

  // Check for cap warning (when prepared count exceeds cap due to score decrease)
  const spellcastingAbility = CLASSES[classKey].spellcastingAbility
    ?? (subclassKey === 'eldritchKnight' || subclassKey === 'arcaneTrickster' ? 'int' : null);
  const abilityMod = spellcastingAbility
    ? getAbilityModifier((abilityScores as unknown as Record<string, number>)[spellcastingAbility] ?? 10)
    : 0;
  const preparedCap = getPreparedSpellCap(classKey, level, abilityMod);
  const nonBonusPrepared = character.preparedSpellIds.filter((id) => !bonusSpellIds.has(id));
  const overCap = preparedCap !== null && nonBonusPrepared.length > preparedCap;

  if (displayIds.length === 0) {
    return (
      <p className="text-xs" style={{ color: '#8A8070' }}>
        No spells in your{' '}
        {preparationModel === 'spellbook' ? 'spellbook' : 'prepared/known list'} yet.
        Use the Spell Browser below to add spells.
      </p>
    );
  }

  const activeConcentrationSpells = character.activeSpells.filter((entry) => {
    const spellData = SPELLS.find((s) => s.id === entry.spellId);
    return spellData?.concentration;
  });

  function handleActivate(spellId: string) {
    const spellData = SPELLS.find((s) => s.id === spellId);
    if (!spellData) return;
    if (spellData.concentration && activeConcentrationSpells.length > 0) {
      // Use store action to initiate concentration conflict
      startConcentrationConflict(spellId);
    } else {
      activateSpell(spellId);
    }
  }

  const currentConcentrationSpell = activeConcentrationSpells[0]
    ? SPELLS.find((s) => s.id === activeConcentrationSpells[0].spellId)
    : null;
  const pendingSpellData = pendingConcentrationSpell
    ? SPELLS.find((s) => s.id === pendingConcentrationSpell)
    : null;

  return (
    <div>
      {overCap && (
        <div
          className="flex items-center gap-2 p-2 rounded mb-2 text-xs"
          style={{ backgroundColor: '#B0303022', border: '1px solid #B03030', color: '#B03030' }}
        >
          <AlertTriangle size={12} />
          Your ability score decreased. You have more prepared spells than your current cap ({preparedCap}).
          Please unprepare {nonBonusPrepared.length - (preparedCap ?? 0)} spell(s).
        </div>
      )}

      {/* Concentration conflict modal */}
      <AnimatePresence>
        {pendingConcentrationSpell && (
          <div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-lg p-5"
              style={{ backgroundColor: '#1C1A15', border: '1px solid #B03030' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} style={{ color: '#B03030' }} />
                <h3 className="font-cinzel text-sm" style={{ color: '#EDE8DC' }}>
                  Concentration Conflict
                </h3>
              </div>
              <p className="text-sm mb-4" style={{ color: '#8A8070' }}>
                You are already concentrating on{' '}
                <span style={{ color: '#EDE8DC' }}>
                  {currentConcentrationSpell?.name ?? 'a spell'}
                </span>
                . Activating{' '}
                <span style={{ color: '#EDE8DC' }}>
                  {pendingSpellData?.name ?? 'this spell'}
                </span>{' '}
                will end your current concentration.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => cancelConcentrationSwitch()}
                  className="flex-1 py-2 rounded text-xs"
                  style={{
                    backgroundColor: '#26231A',
                    border: '1px solid #3A3528',
                    color: '#8A8070',
                    minHeight: '36px',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => confirmConcentrationSwitch()}
                  className="flex-1 py-2 rounded text-xs font-medium"
                  style={{
                    backgroundColor: '#B0303022',
                    border: '1px solid #B03030',
                    color: '#B03030',
                    minHeight: '36px',
                    cursor: 'pointer',
                  }}
                >
                  Drop & Cast
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-h-96 overflow-y-auto space-y-1">
        {displayIds.map((spellId) => {
          const spell = SPELLS.find((s) => s.id === spellId);
          if (!spell) {
            // Spell not in our database — show placeholder
            return (
              <div key={spellId} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#1C1A15', border: '1px solid #3A3528' }}>
                <span className="text-xs" style={{ color: '#8A8070' }}>Unknown spell: {spellId}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (preparationModel === 'spellbook') {
                      removeFromSpellbook(spellId);
                    } else {
                      removePreparedSpell(spellId);
                    }
                  }}
                  style={{ color: '#B03030', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <X size={12} />
                </button>
              </div>
            );
          }

          const isKnown = character.spellbookIds.includes(spellId);
          const isPrepared = character.preparedSpellIds.includes(spellId);
          const isBonusSpell = bonusSpellIds.has(spellId);

          // For the known/prepared list, the toggle handler must handle both
          // adding and removing from prepared (especially for Wizard spellbook).
          function handleListTogglePrepared() {
            if (isBonusSpell) return; // subclass bonus spells can't be un-prepared
            if (isPrepared) {
              setListErrors((prev) => { const n = { ...prev }; delete n[spellId]; return n; });
              removePreparedSpell(spellId);
            } else {
              // Adding to prepared — check cap
              const currentNonBonus = character!.preparedSpellIds.filter((id) => !bonusSpellIds.has(id));
              if (preparedCap !== null && currentNonBonus.length >= preparedCap) {
                setListErrors((prev) => ({
                  ...prev,
                  [spellId]: `Prepared limit reached (${preparedCap}). Unprepare another spell first.`,
                }));
                return;
              }
              setListErrors((prev) => { const n = { ...prev }; delete n[spellId]; return n; });
              addPreparedSpell(spellId);
            }
          }

          return (
            <SpellCard
              key={spellId}
              spell={spell}
              isKnown={isKnown}
              isPrepared={isPrepared}
              isSubclassBonus={isBonusSpell}
              preparationModel={preparationModel}
              onRemoveFromSpellbook={() => removeFromSpellbook(spellId)}
              onTogglePrepared={handleListTogglePrepared}
              onActivate={() => handleActivate(spellId)}
              addError={null}
              prepError={listErrors[spellId] ?? null}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Spellcasting Panel ──────────────────────────────────────────────────

type SpellTab = 'slots' | 'spells' | 'active';

export default function SpellcastingPanel() {
  const character = useCharacterStore((s) => s.character);
  const [activeTab, setActiveTab] = useState<SpellTab>('slots');

  if (!character) return null;

  const { class: classKey, subclass: subclassKey, level, abilityScores } = character;

  // Gate: only render for spellcasting classes/subclasses
  const spellType = getSpellcastingType(classKey, subclassKey);
  if (!spellType) return null;

  const tint = getSpellcastingTint(classKey, subclassKey);
  const stats = getSpellcastingStats(classKey, subclassKey, level, abilityScores);
  const isWarlock = classKey === 'warlock';

  const TABS: { key: SpellTab; label: string; icon: React.ReactNode }[] = [
    { key: 'slots', label: 'Slots', icon: <Zap size={12} /> },
    { key: 'spells', label: 'Spells', icon: <BookOpen size={12} /> },
    { key: 'active', label: 'Active', icon: <Sparkles size={12} /> },
  ];

  return (
    <div className="panel-card">
      {/* Panel header with class tint */}
      <div
        className="rounded-t -mx-6 -mt-6 px-6 pt-5 pb-3 mb-4"
        style={{ backgroundColor: `${tint}22`, borderBottom: `1px solid ${tint}44` }}
      >
        <div className="flex items-center justify-between">
          <h2
            className="section-header"
            style={{ color: tint }}
          >
            Spellcasting
          </h2>
          <span
            className="text-xs font-cinzel uppercase tracking-widest px-2 py-0.5 rounded"
            style={{ backgroundColor: `${tint}33`, color: tint, border: `1px solid ${tint}44` }}
          >
            {isWarlock ? 'Pact Magic' : stats.abilityLabel}
          </span>
        </div>

        {/* Key stats row */}
        <div className="flex gap-4 mt-2">
          <div>
            <p className="text-xs" style={{ color: '#8A8070' }}>Ability</p>
            <p className="text-sm font-bold font-cinzel" style={{ color: '#EDE8DC' }}>
              {stats.abilityLabel}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: '#8A8070' }}>Spell Save DC</p>
            <p className="text-sm font-bold font-mono-dice" style={{ color: '#EDE8DC' }}>
              {stats.saveDC !== null ? stats.saveDC : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: '#8A8070' }}>Spell Attack</p>
            <p className="text-sm font-bold font-mono-dice" style={{ color: '#EDE8DC' }}>
              {stats.attackBonus !== null ? formatModifier(stats.attackBonus) : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all"
            style={{
              backgroundColor: activeTab === tab.key ? `${tint}33` : '#26231A',
              border: `1px solid ${activeTab === tab.key ? tint : '#3A3528'}`,
              color: activeTab === tab.key ? tint : '#8A8070',
              cursor: 'pointer',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'slots' && (
        <div>
          <h3
            className="text-xs font-cinzel uppercase tracking-wider mb-3"
            style={{ color: '#8A8070' }}
          >
            {isWarlock ? 'Pact Magic Slots' : 'Spell Slots'}
          </h3>

          {isWarlock ? (
            <PactMagicSection />
          ) : (
            <>
              <StandardSlotSection tint={tint} />
              <ArcaneRecoveryButton tint={tint} />
            </>
          )}
        </div>
      )}

      {activeTab === 'spells' && (
        <div>
          {/* Known/Prepared list */}
          <h3
            className="text-xs font-cinzel uppercase tracking-wider mb-2"
            style={{ color: '#8A8070' }}
          >
            {getPreparationModel(classKey, subclassKey) === 'spellbook'
              ? 'Spellbook & Prepared'
              : getPreparationModel(classKey, subclassKey) === 'spells-known' ||
                getPreparationModel(classKey, subclassKey) === 'third-caster'
              ? 'Spells Known'
              : 'Prepared Spells'}
          </h3>
          <KnownPreparedList
            tint={tint}
            classKey={classKey}
            subclassKey={subclassKey}
            level={level}
            abilityScores={abilityScores}
          />

          {/* Spell Browser */}
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid #3A3528' }}>
            <h3
              className="text-xs font-cinzel uppercase tracking-wider mb-3"
              style={{ color: '#8A8070' }}
            >
              Spell Browser
            </h3>
            <SpellBrowser
              tint={tint}
              classKey={classKey}
              subclassKey={subclassKey}
              level={level}
              abilityScores={abilityScores}
            />
          </div>
        </div>
      )}

      {activeTab === 'active' && (
        <div>
          <h3
            className="text-xs font-cinzel uppercase tracking-wider mb-3"
            style={{ color: '#8A8070' }}
          >
            Active Spells
          </h3>
          <ActiveSpellsPanel tint={tint} />
        </div>
      )}
    </div>
  );
}
