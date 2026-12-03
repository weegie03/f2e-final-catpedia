export const STAT_KEYS = ['health', 'hunger', 'bond', 'happy'];

export const STAGES = [
  {
    title: 'game.stage1Title',
    prompt: 'game.stage1Prompt',
    choices: [
      { label: 'game.stage1A', feedback: 'game.feedback1A', good: true, effects: { health: 4, hunger: 18, bond: 6, happy: 5 } },
      { label: 'game.stage1B', feedback: 'game.feedback1B', good: false, effects: { health: -4, hunger: 0, bond: -18, happy: -10 } },
    ],
  },
  {
    title: 'game.stage2Title',
    prompt: 'game.stage2Prompt',
    choices: [
      { label: 'game.stage2A', feedback: 'game.feedback2A', good: true, effects: { health: 5, hunger: 3, bond: 8, happy: 6 } },
      { label: 'game.stage2B', feedback: 'game.feedback2B', good: false, effects: { health: -15, hunger: -3, bond: -8, happy: -8 } },
    ],
  },
  {
    title: 'game.stage3Title',
    prompt: 'game.stage3Prompt',
    choices: [
      { label: 'game.stage3A', feedback: 'game.feedback3A', good: true, effects: { health: 14, hunger: 0, bond: 3, happy: -2 } },
      { label: 'game.stage3B', feedback: 'game.feedback3B', good: false, effects: { health: -55, hunger: 0, bond: -5, happy: -10 } },
    ],
  },
  {
    title: 'game.stage4Title',
    prompt: 'game.stage4Prompt',
    choices: [
      { label: 'game.stage4A', feedback: 'game.feedback4A', good: true, effects: { health: 3, hunger: 16, bond: -5, happy: 3 } },
      { label: 'game.stage4B', feedback: 'game.feedback4B', good: false, effects: { health: -12, hunger: -35, bond: -10, happy: -8 } },
    ],
  },
  {
    title: 'game.stage5Title',
    prompt: 'game.stage5Prompt',
    choices: [
      { label: 'game.stage5A', feedback: 'game.feedback5A', good: true, effects: { health: 14, hunger: 0, bond: 2, happy: -3 } },
      { label: 'game.stage5B', feedback: 'game.feedback5B', good: false, effects: { health: -25, hunger: -45, bond: -10, happy: -8 } },
    ],
  },
  {
    title: 'game.stage6Title',
    prompt: 'game.stage6Prompt',
    choices: [
      { label: 'game.stage6A', feedback: 'game.feedback6A', good: true, effects: { health: 5, hunger: 8, bond: 20, happy: 14 } },
      { label: 'game.stage6B', feedback: 'game.feedback6B', good: false, effects: { health: -5, hunger: -10, bond: -8, happy: -53 } },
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
  if (minimum === 0) return { titleKey: 'game.endingCriticalTitle', summaryKey: 'game.endingCriticalText' };
  if (stage >= STAGES.length) return null;
  if (stage >= 3 && stats.health <= 20) return { titleKey: 'game.endingEarlyHealthTitle', summaryKey: 'game.endingEarlyHealthText' };
  if (stage >= 4 && stats.hunger <= 10) return { titleKey: 'game.endingEarlyHungerTitle', summaryKey: 'game.endingEarlyHungerText' };
  if (stage >= 4 && stats.bond <= 22) return { titleKey: 'game.endingEarlyBondTitle', summaryKey: 'game.endingEarlyBondText' };
  if (stage >= 4 && stats.happy <= 22) return { titleKey: 'game.endingEarlyHappyTitle', summaryKey: 'game.endingEarlyHappyText' };
  return null;
}

export function getEnding(stats, stage) {
  const early = getEarlyEnding(stats, stage);
  if (early) return early;
  if (stats.health < 40) return { titleKey: 'game.endingSickTitle', summaryKey: 'game.endingSickText' };
  if (stats.hunger < 35) return { titleKey: 'game.endingPickyTitle', summaryKey: 'game.endingPickyText' };
  if (stats.bond < 35) return { titleKey: 'game.endingDistantTitle', summaryKey: 'game.endingDistantText' };
  if (stats.happy < 35) return { titleKey: 'game.endingBoredTitle', summaryKey: 'game.endingBoredText' };
  if (stats.health >= 70 && stats.hunger >= 65 && stats.bond >= 70 && stats.happy >= 70) {
    return { titleKey: 'game.endingBestTitle', summaryKey: 'game.endingBestText' };
  }
  if (stats.happy >= 90 && stats.health >= 70 && stats.hunger >= 60) {
    return { titleKey: 'game.endingPlayfulTitle', summaryKey: 'game.endingPlayfulText' };
  }
  if (stats.bond >= 85 && stats.happy >= 80) {
    return { titleKey: 'game.endingClingyTitle', summaryKey: 'game.endingClingyText' };
  }
  if (stats.bond < 45 && stats.happy < 55) return { titleKey: 'game.endingCoolTitle', summaryKey: 'game.endingCoolText' };
  return { titleKey: 'game.endingGentleTitle', summaryKey: 'game.endingGentleText' };
}