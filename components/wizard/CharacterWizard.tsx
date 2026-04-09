'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ClassKey, Alignment, AbilityKey, AbilityScoreMethod, AbilityScores, SkillKey } from '@/lib/types';
import { useCharacterStore } from '@/store/characterStore';
import { CLASSES } from '@/lib/data/classes';
import { STANDARD_ARRAY, POINT_BUY_COSTS, POINT_BUY_MAX } from '@/lib/calculations';
import NameStep from './steps/NameStep';
import RaceStep from './steps/RaceStep';
import ClassStep from './steps/ClassStep';
import BackgroundStep from './steps/BackgroundStep';
import SkillsStep from './steps/SkillsStep';
import AbilityScoreStep from './steps/AbilityScoreStep';

const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

const STEP_TITLES = [
  'Name & Appearance',
  'Choose Race',
  'Choose Class',
  'Choose Background',
  'Class Skills',
  'Ability Scores',
];

function defaultAbilityScores(): AbilityScores {
  return { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };
}

function defaultStandardArrayAssignments(): Record<AbilityKey, number | null> {
  return { str: null, dex: null, con: null, int: null, wis: null, cha: null };
}

function defaultPointBuyScores(): AbilityScores {
  return { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };
}

function validateStep(
  step: number,
  state: {
    name: string;
    race: string;
    classKey: ClassKey | '';
    background: string;
    classSkillSelections: SkillKey[];
    method: AbilityScoreMethod;
    abilityScores: AbilityScores;
    standardArrayAssignments: Record<AbilityKey, number | null>;
    pointBuyScores: AbilityScores;
  }
): boolean {
  switch (step) {
    case 0:
      return state.name.trim().length > 0;
    case 1:
      return state.race !== '';
    case 2:
      return state.classKey !== '';
    case 3:
      return state.background !== '';
    case 4: {
      if (!state.classKey) return false;
      const classDef = CLASSES[state.classKey];
      return state.classSkillSelections.length === classDef.skillChoices.count;
    }
    case 5: {
      if (state.method === 'standard') {
        const vals = Object.values(state.standardArrayAssignments).filter((v) => v !== null) as number[];
        if (vals.length !== 6) return false;
        const sorted = [...vals].sort((a, b) => a - b);
        const canon = [...STANDARD_ARRAY].sort((a, b) => a - b);
        return JSON.stringify(sorted) === JSON.stringify(canon);
      } else if (state.method === 'pointbuy') {
        for (const key of ABILITY_KEYS) {
          const s = state.pointBuyScores[key];
          if (s < 8 || s > 15) return false;
        }
        const cost = ABILITY_KEYS.reduce((sum, k) => sum + (POINT_BUY_COSTS[state.pointBuyScores[k]] ?? 0), 0);
        return cost <= POINT_BUY_MAX;
      } else {
        for (const key of ABILITY_KEYS) {
          const s = state.abilityScores[key];
          if (!Number.isInteger(s) || s < 1 || s > 30) return false;
        }
        return true;
      }
    }
    default:
      return true;
  }
}

export default function CharacterWizard() {
  const completeWizard = useCharacterStore((s) => s.completeWizard);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [alignment, setAlignment] = useState<Alignment>('True Neutral');
  const [avatar, setAvatar] = useState('⚔️');
  const [race, setRace] = useState('');
  const [classKey, setClassKey] = useState<ClassKey | ''>('');
  const [background, setBackground] = useState('');
  const [classSkillSelections, setClassSkillSelections] = useState<SkillKey[]>([]);
  const [method, setMethod] = useState<AbilityScoreMethod>('standard');
  const [abilityScores, setAbilityScores] = useState<AbilityScores>(defaultAbilityScores());
  const [standardArrayAssignments, setStandardArrayAssignments] = useState(defaultStandardArrayAssignments());
  const [pointBuyScores, setPointBuyScores] = useState<AbilityScores>(defaultPointBuyScores());

  const wizardState = {
    name, race, classKey, background, classSkillSelections,
    method, abilityScores, standardArrayAssignments, pointBuyScores,
  };
  const canAdvance = validateStep(step, wizardState);
  const totalSteps = STEP_TITLES.length;

  // When class changes, reset skill selections
  const handleClassSelect = (cls: ClassKey) => {
    setClassKey(cls);
    setClassSkillSelections([]);
  };

  const handleNext = () => {
    if (!canAdvance) return;
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    if (!canAdvance) return;

    let finalScores: AbilityScores;
    if (method === 'standard') {
      finalScores = { ...defaultAbilityScores() };
      for (const key of ABILITY_KEYS) {
        const val = standardArrayAssignments[key];
        if (val !== null) finalScores[key] = val;
      }
    } else if (method === 'pointbuy') {
      finalScores = { ...pointBuyScores };
    } else {
      finalScores = { ...abilityScores };
    }

    completeWizard({
      name: name.trim(),
      race,
      classKey: classKey as ClassKey,
      background,
      alignment,
      abilityScores: finalScores,
      avatar,
      classSkillSelections,
    });
  };

  const handleToggleClassSkill = useCallback((skill: SkillKey) => {
    if (!classKey) return;
    const classDef = CLASSES[classKey];
    const count = classDef.skillChoices.count;
    setClassSkillSelections((prev) => {
      if (prev.includes(skill)) {
        return prev.filter((s) => s !== skill);
      }
      if (prev.length >= count) return prev;
      return [...prev, skill];
    });
  }, [classKey]);

  const handleStandardArrayAssign = useCallback((ability: AbilityKey, value: number | null) => {
    setStandardArrayAssignments((prev) => {
      const next = { ...prev };
      if (value !== null) {
        for (const k of ABILITY_KEYS) {
          if (k !== ability && next[k] === value) {
            next[k] = null;
          }
        }
      }
      next[ability] = value;
      return next;
    });
  }, []);

  const handlePointBuyChange = useCallback((ability: AbilityKey, value: number) => {
    setPointBuyScores((prev) => ({ ...prev, [ability]: value }));
  }, []);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: '#0F0E0C' }}
    >
      <div
        className="w-full max-w-lg rounded-lg overflow-hidden"
        style={{
          backgroundColor: '#1C1A15',
          border: '1px solid #3A3528',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div
          className="px-6 py-4 border-b"
          style={{ borderColor: '#3A3528', backgroundColor: '#1C1A15' }}
        >
          <h1
            className="text-xl font-cinzel font-semibold text-center"
            style={{ color: '#C9A84C' }}
          >
            Create Your Character
          </h1>

          {/* Step indicators */}
          <div className="flex items-center justify-center mt-4 gap-1">
            {STEP_TITLES.map((title, i) => (
              <div key={i} className="flex items-center">
                <div
                  className="flex items-center justify-center text-xs font-bold rounded-full transition-all"
                  style={{
                    width: '26px',
                    height: '26px',
                    backgroundColor: i < step ? '#C9A84C' : i === step ? 'transparent' : 'transparent',
                    border: `2px solid ${i <= step ? '#C9A84C' : '#3A3528'}`,
                    color: i < step ? '#0F0E0C' : i === step ? '#C9A84C' : '#3A3528',
                    cursor: i < step ? 'pointer' : 'default',
                  }}
                  onClick={() => { if (i < step) setStep(i); }}
                  title={title}
                >
                  {i < step ? '✓' : i + 1}
                </div>
                {i < STEP_TITLES.length - 1 && (
                  <div
                    className="h-px w-4"
                    style={{ backgroundColor: i < step ? '#C9A84C' : '#3A3528' }}
                  />
                )}
              </div>
            ))}
          </div>

          <p
            className="text-center text-xs mt-2 font-cinzel uppercase tracking-wider"
            style={{ color: '#8A8070' }}
          >
            {STEP_TITLES[step]}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 min-h-64">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && (
                <NameStep
                  name={name}
                  alignment={alignment}
                  avatar={avatar}
                  onChangeName={setName}
                  onChangeAlignment={setAlignment}
                  onChangeAvatar={setAvatar}
                />
              )}
              {step === 1 && (
                <RaceStep selectedRace={race} onSelect={setRace} />
              )}
              {step === 2 && (
                <ClassStep selectedClass={classKey} onSelect={handleClassSelect} />
              )}
              {step === 3 && (
                <BackgroundStep selectedBackground={background} onSelect={setBackground} />
              )}
              {step === 4 && classKey && (
                <SkillsStep
                  classKey={classKey}
                  background={background}
                  selectedSkills={classSkillSelections}
                  onToggleSkill={handleToggleClassSkill}
                />
              )}
              {step === 5 && (
                <AbilityScoreStep
                  method={method}
                  abilityScores={abilityScores}
                  standardArrayAssignments={standardArrayAssignments}
                  pointBuyScores={pointBuyScores}
                  onMethodChange={setMethod}
                  onAbilityScoreChange={(ability, value) =>
                    setAbilityScores((prev) => ({ ...prev, [ability]: value }))
                  }
                  onStandardArrayAssign={handleStandardArrayAssign}
                  onPointBuyChange={handlePointBuyChange}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 border-t flex items-center justify-between"
          style={{ borderColor: '#3A3528' }}
        >
          <button
            type="button"
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="px-4 py-2 rounded text-sm transition-all"
            style={{
              backgroundColor: 'transparent',
              border: `1px solid ${step === 0 ? '#3A3528' : '#7A6232'}`,
              color: step === 0 ? '#3A3528' : '#8A8070',
              cursor: step === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ← Back
          </button>

          <span className="text-xs" style={{ color: '#8A8070' }}>
            Step {step + 1} of {totalSteps}
          </span>

          <button
            type="button"
            onClick={handleNext}
            disabled={!canAdvance}
            className="px-6 py-2 rounded text-sm font-semibold font-cinzel uppercase tracking-wider transition-all"
            style={{
              backgroundColor: canAdvance ? '#C9A84C' : '#3A3528',
              border: `1px solid ${canAdvance ? '#C9A84C' : '#3A3528'}`,
              color: canAdvance ? '#0F0E0C' : '#8A8070',
              cursor: canAdvance ? 'pointer' : 'not-allowed',
              opacity: canAdvance ? 1 : 0.6,
            }}
          >
            {step === totalSteps - 1 ? 'Create Character →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
