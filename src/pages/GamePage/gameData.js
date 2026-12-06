export const STAT_KEYS = ['health', 'hunger', 'bond', 'happy'];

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

export function getEarlyEnding(stats, stage, prefix = 'game', totalStages = 6) {
  const minimum = Math.min(...STAT_KEYS.map((key) => stats[key]));
  if (minimum === 0) return { titleKey: `${prefix}.endingCriticalTitle`, summaryKey: `${prefix}.endingCriticalText` };
  if (stage >= totalStages) return null;
  if (stage >= 3 && stats.health <= 20) return { titleKey: `${prefix}.endingEarlyHealthTitle`, summaryKey: `${prefix}.endingEarlyHealthText` };
  if (stage >= 4 && stats.hunger <= 10) return { titleKey: `${prefix}.endingEarlyHungerTitle`, summaryKey: `${prefix}.endingEarlyHungerText` };
  if (stage >= 4 && stats.bond <= 22) return { titleKey: `${prefix}.endingEarlyBondTitle`, summaryKey: `${prefix}.endingEarlyBondText` };
  if (stage >= 4 && stats.happy <= 22) return { titleKey: `${prefix}.endingEarlyHappyTitle`, summaryKey: `${prefix}.endingEarlyHappyText` };
  return null;
}

export function getEnding(stats, stage, prefix = 'game', totalStages = 6) {
  const early = getEarlyEnding(stats, stage, prefix, totalStages);
  if (early) return early;
  if (stats.health < 40) return { titleKey: `${prefix}.endingSickTitle`, summaryKey: `${prefix}.endingSickText` };
  if (stats.hunger < 35) return { titleKey: `${prefix}.endingPickyTitle`, summaryKey: `${prefix}.endingPickyText` };
  if (stats.bond < 35) return { titleKey: `${prefix}.endingDistantTitle`, summaryKey: `${prefix}.endingDistantText` };
  if (stats.happy < 35) return { titleKey: `${prefix}.endingBoredTitle`, summaryKey: `${prefix}.endingBoredText` };
  if (stats.health >= 70 && stats.hunger >= 65 && stats.bond >= 70 && stats.happy >= 70) {
    return { titleKey: `${prefix}.endingBestTitle`, summaryKey: `${prefix}.endingBestText` };
  }
  if (stats.happy >= 90 && stats.health >= 70 && stats.hunger >= 60) {
    return { titleKey: `${prefix}.endingPlayfulTitle`, summaryKey: `${prefix}.endingPlayfulText` };
  }
  if (stats.bond >= 85 && stats.happy >= 80) {
    return { titleKey: `${prefix}.endingClingyTitle`, summaryKey: `${prefix}.endingClingyText` };
  }
  if (stats.bond < 45 && stats.happy < 55) return { titleKey: `${prefix}.endingCoolTitle`, summaryKey: `${prefix}.endingCoolText` };
  return { titleKey: `${prefix}.endingGentleTitle`, summaryKey: `${prefix}.endingGentleText` };
}