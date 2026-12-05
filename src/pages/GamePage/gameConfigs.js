import { STAT_KEYS, getEarlyEnding, getEnding } from './gameData';

export const GAME_CONFIGS = {
  ragdoll: {
    breedId: 'ragdoll',
    prefix: 'game',
    returnTo: '/breeds/ragdoll',
    babyImg: 'assets/images/ragdoll-baby.jpg',
    matureImg: 'assets/images/ragdoll-mature.jpg',
    stages: [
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
    ],
  },

  'british-shorthair': {
    breedId: 'british-shorthair',
    prefix: 'britishGame',
    returnTo: '/breeds/british-shorthair',
    babyImg: 'assets/images/british-baby.jpg',
    matureImg: 'assets/images/british-mature.jpg',
    stages: [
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
    ],
  },
  'maine-coon': {
    breedId: 'maine-coon',
    prefix: 'maineCoonGame',
    returnTo: '/breeds/maine-coon',
    babyImg: 'assets/images/maine-coon-baby.jpg',
    matureImg: 'assets/images/maine-coon-mature.jpg',
    stages: [
      {
        title: 'maineCoonGame.stage1Title',
        prompt: 'maineCoonGame.stage1Prompt',
        choices: [
          { label: 'maineCoonGame.stage1A', feedback: 'maineCoonGame.feedback1A', good: true, effects: { health: 4, hunger: 18, bond: 6, happy: 5 } },
          { label: 'maineCoonGame.stage1B', feedback: 'maineCoonGame.feedback1B', good: false, effects: { health: -4, hunger: 0, bond: -18, happy: -10 } },
        ],
      },
      {
        title: 'maineCoonGame.stage2Title',
        prompt: 'maineCoonGame.stage2Prompt',
        choices: [
          { label: 'maineCoonGame.stage2A', feedback: 'maineCoonGame.feedback2A', good: true, effects: { health: 5, hunger: 3, bond: 8, happy: 6 } },
          { label: 'maineCoonGame.stage2B', feedback: 'maineCoonGame.feedback2B', good: false, effects: { health: -15, hunger: -3, bond: -8, happy: -8 } },
        ],
      },
      {
        title: 'maineCoonGame.stage3Title',
        prompt: 'maineCoonGame.stage3Prompt',
        choices: [
          { label: 'maineCoonGame.stage3A', feedback: 'maineCoonGame.feedback3A', good: true, effects: { health: 14, hunger: 0, bond: 3, happy: -2 } },
          { label: 'maineCoonGame.stage3B', feedback: 'maineCoonGame.feedback3B', good: false, effects: { health: -55, hunger: 0, bond: -5, happy: -10 } },
        ],
      },
      {
        title: 'maineCoonGame.stage4Title',
        prompt: 'maineCoonGame.stage4Prompt',
        choices: [
          { label: 'maineCoonGame.stage4A', feedback: 'maineCoonGame.feedback4A', good: true, effects: { health: 3, hunger: 16, bond: -5, happy: 3 } },
          { label: 'maineCoonGame.stage4B', feedback: 'maineCoonGame.feedback4B', good: false, effects: { health: -12, hunger: -35, bond: -10, happy: -8 } },
        ],
      },
      {
        title: 'maineCoonGame.stage5Title',
        prompt: 'maineCoonGame.stage5Prompt',
        choices: [
          { label: 'maineCoonGame.stage5A', feedback: 'maineCoonGame.feedback5A', good: true, effects: { health: 14, hunger: 0, bond: 2, happy: -3 } },
          { label: 'maineCoonGame.stage5B', feedback: 'maineCoonGame.feedback5B', good: false, effects: { health: -25, hunger: -45, bond: -10, happy: -8 } },
        ],
      },
      {
        title: 'maineCoonGame.stage6Title',
        prompt: 'maineCoonGame.stage6Prompt',
        choices: [
          { label: 'maineCoonGame.stage6A', feedback: 'maineCoonGame.feedback6A', good: true, effects: { health: 5, hunger: 8, bond: 20, happy: 14 } },
          { label: 'maineCoonGame.stage6B', feedback: 'maineCoonGame.feedback6B', good: false, effects: { health: -5, hunger: -10, bond: -8, happy: -53 } },
        ],
      },
    ],
  },
};

export { STAT_KEYS, getEarlyEnding, getEnding };