export const BREED_DETAIL_CONFIGS = {
  ragdoll: {
    prefix: 'ragdoll',
    gameTo: '/game/ragdoll?new=1',
    coats: [
      { id: 'seal', nameKey: 'ragdoll.sealName', visualKey: 'ragdoll.sealVisual', img: 'assets/images/ragdoll-seal.jpg', pos: '40' },
      { id: 'bluegray', nameKey: 'ragdoll.bluegrayName', visualKey: 'ragdoll.bluegrayVisual', img: 'assets/images/ragdoll-blue.jpg', pos: '38' },
      { id: 'chocolate', nameKey: 'ragdoll.chocolateName', visualKey: 'ragdoll.chocolateVisual', img: 'assets/images/ragdoll-chocolate.jpg', pos: '75' },
    ],
    tabs: [
      { id: 'overview', labelKey: 'ragdoll.tabOverview', titleKey: 'ragdoll.overviewTitle', itemsKey: 'ragdoll.overviewItems' },
      { id: 'personality', labelKey: 'ragdoll.tabPersonality', titleKey: 'ragdoll.personalityTitle', itemsKey: 'ragdoll.personalityItems' },
      { id: 'health', labelKey: 'ragdoll.tabHealth', titleKey: 'ragdoll.healthTitle', itemsKey: 'ragdoll.healthItems' },
      { id: 'diet', labelKey: 'ragdoll.tabDiet', titleKey: 'ragdoll.dietTitle', itemsKey: 'ragdoll.dietItems' },
    ],
    parts: [
      { key: 'ears', titleKey: 'ragdoll.partEarsTitle', textKey: 'ragdoll.partEarsText' },
      { key: 'eyes', titleKey: 'ragdoll.partEyesTitle', textKey: 'ragdoll.partEyesText' },
      { key: 'body', titleKey: 'ragdoll.partBodyTitle', textKey: 'ragdoll.partBodyText' },
      { key: 'tail', titleKey: 'ragdoll.partTailTitle', textKey: 'ragdoll.partTailText' },
      { key: 'legs', titleKey: 'ragdoll.partLegsTitle', textKey: 'ragdoll.partLegsText' },
    ],
    recommendations: [
      { id: 'maine-coon', reasonKey: 'ragdoll.similarMaineCoon' },
      { id: 'norwegian-forest', reasonKey: 'ragdoll.similarNorwegianForest' },
      { id: 'siamese', reasonKey: 'ragdoll.similarSiamese' },
    ],
  },

  'british-shorthair': {
    prefix: 'british',
    gameTo: '/game/british-shorthair?new=1',
    coats: [
      { id: 'blue', nameKey: 'british.blueName', visualKey: 'british.blueVisual', img: 'assets/images/british-blue.jpg', pos: '42' },
      { id: 'silver', nameKey: 'british.silverName', visualKey: 'british.silverVisual', img: 'assets/images/british-silver.jpg', pos: '42' },
      { id: 'golden', nameKey: 'british.goldenName', visualKey: 'british.goldenVisual', img: 'assets/images/british-golden.jpg', pos: '42' },
    ],
    tabs: [
      { id: 'overview', labelKey: 'british.tabOverview', titleKey: 'british.overviewTitle', itemsKey: 'british.overviewItems' },
      { id: 'personality', labelKey: 'british.tabPersonality', titleKey: 'british.personalityTitle', itemsKey: 'british.personalityItems' },
      { id: 'health', labelKey: 'british.tabHealth', titleKey: 'british.healthTitle', itemsKey: 'british.healthItems' },
      { id: 'diet', labelKey: 'british.tabDiet', titleKey: 'british.dietTitle', itemsKey: 'british.dietItems' },
    ],
    parts: [
      { key: 'ears', titleKey: 'british.partEarsTitle', textKey: 'british.partEarsText' },
      { key: 'eyes', titleKey: 'british.partEyesTitle', textKey: 'british.partEyesText' },
      { key: 'body', titleKey: 'british.partBodyTitle', textKey: 'british.partBodyText' },
      { key: 'tail', titleKey: 'british.partTailTitle', textKey: 'british.partTailText' },
      { key: 'legs', titleKey: 'british.partLegsTitle', textKey: 'british.partLegsText' },
    ],
    recommendations: [
      { id: 'american-shorthair', reasonKey: 'british.similarAmericanShorthair' },
      { id: 'scottish-fold', reasonKey: 'british.similarScottishFold' },
      { id: 'russian-blue', reasonKey: 'british.similarRussianBlue' },
    ],
  },
  'maine-coon': {
    prefix: 'maineCoon',
    gameTo: '/game/maine-coon?new=1',
    coats: [
      { id: 'brown', nameKey: 'maineCoon.brownName', visualKey: 'maineCoon.brownVisual', img: 'assets/images/maine-coon-brown.jpg', pos: '42' },
      { id: 'silver', nameKey: 'maineCoon.silverName', visualKey: 'maineCoon.silverVisual', img: 'assets/images/maine-coon-silver.jpg', pos: '42' },
      { id: 'red', nameKey: 'maineCoon.redName', visualKey: 'maineCoon.redVisual', img: 'assets/images/maine-coon-red.jpg', pos: '42' },
    ],
    tabs: [
      { id: 'overview', labelKey: 'maineCoon.tabOverview', titleKey: 'maineCoon.overviewTitle', itemsKey: 'maineCoon.overviewItems' },
      { id: 'personality', labelKey: 'maineCoon.tabPersonality', titleKey: 'maineCoon.personalityTitle', itemsKey: 'maineCoon.personalityItems' },
      { id: 'health', labelKey: 'maineCoon.tabHealth', titleKey: 'maineCoon.healthTitle', itemsKey: 'maineCoon.healthItems' },
      { id: 'diet', labelKey: 'maineCoon.tabDiet', titleKey: 'maineCoon.dietTitle', itemsKey: 'maineCoon.dietItems' },
    ],
    parts: [
      { key: 'ears', titleKey: 'maineCoon.partEarsTitle', textKey: 'maineCoon.partEarsText' },
      { key: 'eyes', titleKey: 'maineCoon.partEyesTitle', textKey: 'maineCoon.partEyesText' },
      { key: 'body', titleKey: 'maineCoon.partBodyTitle', textKey: 'maineCoon.partBodyText' },
      { key: 'tail', titleKey: 'maineCoon.partTailTitle', textKey: 'maineCoon.partTailText' },
      { key: 'legs', titleKey: 'maineCoon.partLegsTitle', textKey: 'maineCoon.partLegsText' },
    ],
    recommendations: [
      { id: 'norwegian-forest', reasonKey: 'maineCoon.similarNorwegianForest' },
      { id: 'ragdoll', reasonKey: 'maineCoon.similarRagdoll' },
      { id: 'siberian', reasonKey: 'maineCoon.similarSiberian' },
    ],
  },
};