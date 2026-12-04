export const STAT_KEYS = ['health', 'hunger', 'bond', 'happy'];

export const STAGES = [
  {
    title: 'britishGame.stage1Title',
    prompt: 'britishGame.stage1Prompt',
    choices: [
      { label: 'britishGame.stage1A', feedback: 'britishGame.feedback1A', good: true, effects: { health: 4, hunger: 18, bond: 6, happy: 5 } },
      { label: 'britishGame.stage1B', feedback: 'britishGame.feedback1B', good: false, effects: { health: -4, hunger: 0, bond: -18, happy: -10 } },
    ],
  },
  {
    title: 'britishGame.stage2Title',
    prompt: 'britishGame.stage2Prompt',
    choices: [
      { label: 'britishGame.stage2A', feedback: 'britishGame.feedback2A', good: true, effects: { health: 5, hunger: 3, bond: 8, happy: 6 } },
      { label: 'britishGame.stage2B', feedback: 'britishGame.feedback2B', good: false, effects: { health: -15, hunger: -3, bond: -8, happy: -8 } },
    ],
  },
  {
    title: 'britishGame.stage3Title',
    prompt: 'britishGame.stage3Prompt',
    choices: [
      { label: 'britishGame.stage3A', feedback: 'britishGame.feedback3A', good: true, effects: { health: 14, hunger: 0, bond: 3, happy: -2 } },
      { label: 'britishGame.stage3B', feedback: 'britishGame.feedback3B', good: false, effects: { health: -55, hunger: 0, bond: -5, happy: -10 } },
    ],
  },
  {
    title: 'britishGame.stage4Title',
    prompt: 'britishGame.stage4Prompt',
    choices: [
      { label: 'britishGame.stage4A', feedback: 'britishGame.feedback4A', good: true, effects: { health: 3, hunger: 16, bond: -5, happy: 3 } },
      { label: 'britishGame.stage4B', feedback: 'britishGame.feedback4B', good: false, effects: { health: -12, hunger: -35, bond: -10, happy: -8 } },
    ],
  },
  {
    title: 'britishGame.stage5Title',
    prompt: 'britishGame.stage5Prompt',
    choices: [
      { label: 'britishGame.stage5A', feedback: 'britishGame.feedback5A', good: true, effects: { health: 14, hunger: 0, bond: 2, happy: -3 } },
      { label: 'britishGame.stage5B', feedback: 'britishGame.feedback5B', good: false, effects: { health: -25, hunger: -45, bond: -10, happy: -8 } },
    ],
  },
  {
    title: 'britishGame.stage6Title',
    prompt: 'britishGame.stage6Prompt',
    choices: [
      { label: 'britishGame.stage6A', feedback: 'britishGame.feedback6A', good: true, effects: { health: 5, hunger: 8, bond: 20, happy: 14 } },
      { label: 'britishGame.stage6B', feedback: 'britishGame.feedback6B', good: false, effects: { health: -5, hunger: -10, bond: -8, happy: -53 } },
    ],
  },
];

export function createGoodChoiceIndexes() {
  const hasLongRun = (arr) => arr.some((v, i) => i > 1 && v === arr[i - 1] && v === arr[i - 2]);
  let indexes;
  do {
    indexes = [0, 0, 0, 1, 1, 1];
    for (let i = indexes.length - 1; i > 0; i -= 1) {
      const swap = Math.floor(Math.random() * (i + 1));
      [indexes[i], indexes[swap]] = [indexes[swap], indexes[i]];
    }
  } while (hasLongRun(indexes));
  return indexes;
}

export function getEarlyEnding(stats, stage) {
  const minimum = Math.min(...STAT_KEYS.map((key) => stats[key]));
  if (minimum === 0) return { titleKey: 'britishGame.endingCriticalTitle', summaryKey: 'britishGame.endingCriticalText' };
  if (stage >= STAGES.length) return null;
  if (stage >= 3 && stats.health <= 20) return { titleKey: 'britishGame.endingEarlyHealthTitle', summaryKey: 'britishGame.endingEarlyHealthText' };
  if (stage >= 4 && stats.hunger <= 10) return { titleKey: 'britishGame.endingEarlyHungerTitle', summaryKey: 'britishGame.endingEarlyHungerText' };
  if (stage >= 4 && stats.bond <= 22) return { titleKey: 'britishGame.endingEarlyBondTitle', summaryKey: 'britishGame.endingEarlyBondText' };
  if (stage >= 4 && stats.happy <= 22) return { titleKey: 'britishGame.endingEarlyHappyTitle', summaryKey: 'britishGame.endingEarlyHappyText' };
  return null;
}

export function getEnding(stats, stage) {
  const early = getEarlyEnding(stats, stage);
  if (early) return early;
  if (stats.health < 40) return { titleKey: 'britishGame.endingSickTitle', summaryKey: 'britishGame.endingSickText' };
  if (stats.hunger < 35) return { titleKey: 'britishGame.endingPickyTitle', summaryKey: 'britishGame.endingPickyText' };
  if (stats.bond < 35) return { titleKey: 'britishGame.endingDistantTitle', summaryKey: 'britishGame.endingDistantText' };
  if (stats.happy < 35) return { titleKey: 'britishGame.endingBoredTitle', summaryKey: 'britishGame.endingBoredText' };
  if (stats.health >= 70 && stats.hunger >= 65 && stats.bond >= 70 && stats.happy >= 70) {
    return { titleKey: 'britishGame.endingBestTitle', summaryKey: 'britishGame.endingBestText' };
  }
  if (stats.happy >= 90 && stats.health >= 70 && stats.hunger >= 60) {
    return { titleKey: 'britishGame.endingPlayfulTitle', summaryKey: 'britishGame.endingPlayfulText' };
  }
  if (stats.bond >= 85 && stats.happy >= 80) {
    return { titleKey: 'britishGame.endingClingyTitle', summaryKey: 'britishGame.endingClingyText' };
  }
  if (stats.bond < 45 && stats.happy < 55) return { titleKey: 'britishGame.endingCoolTitle', summaryKey: 'britishGame.endingCoolText' };
  return { titleKey: 'britishGame.endingGentleTitle', summaryKey: 'britishGame.endingGentleText' };
}