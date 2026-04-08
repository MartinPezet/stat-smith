'use client';

import { useCharacterStore } from '@/store/characterStore';
import CharacterWizard from '@/components/wizard/CharacterWizard';
import CharacterSheet from '@/components/sheet/CharacterSheet';

export default function Home() {
  const showWizard = useCharacterStore((s) => s.showWizard);
  const character = useCharacterStore((s) => s.character);

  if (showWizard || !character) {
    return <CharacterWizard />;
  }

  return <CharacterSheet />;
}
