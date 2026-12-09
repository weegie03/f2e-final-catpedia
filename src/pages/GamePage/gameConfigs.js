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
    babyPos: 'center 45%',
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
  'norwegian-forest': {
    breedId: 'norwegian-forest',
    prefix: 'norwegianGame',
    returnTo: '/breeds/norwegian-forest',
    babyImg: 'assets/images/norwegian-baby.jpg',
    matureImg: 'assets/images/norwegian-mature.jpg',
    stages: [
      {
        title: 'norwegianGame.stage1Title',
        prompt: 'norwegianGame.stage1Prompt',
        choices: [
          {
            label: 'norwegianGame.stage1A',
            feedback: 'norwegianGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'norwegianGame.stage1B',
            feedback: 'norwegianGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'norwegianGame.stage2Title',
        prompt: 'norwegianGame.stage2Prompt',
        choices: [
          {
            label: 'norwegianGame.stage2A',
            feedback: 'norwegianGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'norwegianGame.stage2B',
            feedback: 'norwegianGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'norwegianGame.stage3Title',
        prompt: 'norwegianGame.stage3Prompt',
        choices: [
          {
            label: 'norwegianGame.stage3A',
            feedback: 'norwegianGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'norwegianGame.stage3B',
            feedback: 'norwegianGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'norwegianGame.stage4Title',
        prompt: 'norwegianGame.stage4Prompt',
        choices: [
          {
            label: 'norwegianGame.stage4A',
            feedback: 'norwegianGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'norwegianGame.stage4B',
            feedback: 'norwegianGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'norwegianGame.stage5Title',
        prompt: 'norwegianGame.stage5Prompt',
        choices: [
          {
            label: 'norwegianGame.stage5A',
            feedback: 'norwegianGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'norwegianGame.stage5B',
            feedback: 'norwegianGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'norwegianGame.stage6Title',
        prompt: 'norwegianGame.stage6Prompt',
        choices: [
          {
            label: 'norwegianGame.stage6A',
            feedback: 'norwegianGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'norwegianGame.stage6B',
            feedback: 'norwegianGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  bengal: {
    breedId: 'bengal',
    prefix: 'bengalGame',
    returnTo: '/breeds/bengal',
    babyImg: 'assets/images/bengal-baby.jpg',
    babyPos: 'center 50%',
    matureImg: 'assets/images/bengal-mature.jpg',
    stages: [
      {
        title: 'bengalGame.stage1Title',
        prompt: 'bengalGame.stage1Prompt',
        choices: [
          {
            label: 'bengalGame.stage1A',
            feedback: 'bengalGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'bengalGame.stage1B',
            feedback: 'bengalGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'bengalGame.stage2Title',
        prompt: 'bengalGame.stage2Prompt',
        choices: [
          {
            label: 'bengalGame.stage2A',
            feedback: 'bengalGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'bengalGame.stage2B',
            feedback: 'bengalGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'bengalGame.stage3Title',
        prompt: 'bengalGame.stage3Prompt',
        choices: [
          {
            label: 'bengalGame.stage3A',
            feedback: 'bengalGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'bengalGame.stage3B',
            feedback: 'bengalGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'bengalGame.stage4Title',
        prompt: 'bengalGame.stage4Prompt',
        choices: [
          {
            label: 'bengalGame.stage4A',
            feedback: 'bengalGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'bengalGame.stage4B',
            feedback: 'bengalGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'bengalGame.stage5Title',
        prompt: 'bengalGame.stage5Prompt',
        choices: [
          {
            label: 'bengalGame.stage5A',
            feedback: 'bengalGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'bengalGame.stage5B',
            feedback: 'bengalGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'bengalGame.stage6Title',
        prompt: 'bengalGame.stage6Prompt',
        choices: [
          {
            label: 'bengalGame.stage6A',
            feedback: 'bengalGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'bengalGame.stage6B',
            feedback: 'bengalGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  sphynx: {
    breedId: 'sphynx',
    prefix: 'sphynxGame',
    returnTo: '/breeds/sphynx',
    babyImg: 'assets/images/sphynx-baby.jpg',
    babyPos: 'center 55%',
    matureImg: 'assets/images/sphynx-mature.jpg',
    maturePos: 'center 50%',
    stages: [
      {
        title: 'sphynxGame.stage1Title',
        prompt: 'sphynxGame.stage1Prompt',
        choices: [
          {
            label: 'sphynxGame.stage1A',
            feedback: 'sphynxGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'sphynxGame.stage1B',
            feedback: 'sphynxGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'sphynxGame.stage2Title',
        prompt: 'sphynxGame.stage2Prompt',
        choices: [
          {
            label: 'sphynxGame.stage2A',
            feedback: 'sphynxGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'sphynxGame.stage2B',
            feedback: 'sphynxGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'sphynxGame.stage3Title',
        prompt: 'sphynxGame.stage3Prompt',
        choices: [
          {
            label: 'sphynxGame.stage3A',
            feedback: 'sphynxGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'sphynxGame.stage3B',
            feedback: 'sphynxGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'sphynxGame.stage4Title',
        prompt: 'sphynxGame.stage4Prompt',
        choices: [
          {
            label: 'sphynxGame.stage4A',
            feedback: 'sphynxGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'sphynxGame.stage4B',
            feedback: 'sphynxGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'sphynxGame.stage5Title',
        prompt: 'sphynxGame.stage5Prompt',
        choices: [
          {
            label: 'sphynxGame.stage5A',
            feedback: 'sphynxGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'sphynxGame.stage5B',
            feedback: 'sphynxGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'sphynxGame.stage6Title',
        prompt: 'sphynxGame.stage6Prompt',
        choices: [
          {
            label: 'sphynxGame.stage6A',
            feedback: 'sphynxGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'sphynxGame.stage6B',
            feedback: 'sphynxGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  'selkirk-rex': {
    breedId: 'selkirk-rex',
    prefix: 'selkirkRexGame',
    returnTo: '/breeds/selkirk-rex',
    babyImg: 'assets/images/selkirk-baby.jpg',
    matureImg: 'assets/images/selkirk-mature.jpg',
    stages: [
      {
        title: 'selkirkRexGame.stage1Title',
        prompt: 'selkirkRexGame.stage1Prompt',
        choices: [
          {
            label: 'selkirkRexGame.stage1A',
            feedback: 'selkirkRexGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'selkirkRexGame.stage1B',
            feedback: 'selkirkRexGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'selkirkRexGame.stage2Title',
        prompt: 'selkirkRexGame.stage2Prompt',
        choices: [
          {
            label: 'selkirkRexGame.stage2A',
            feedback: 'selkirkRexGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'selkirkRexGame.stage2B',
            feedback: 'selkirkRexGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'selkirkRexGame.stage3Title',
        prompt: 'selkirkRexGame.stage3Prompt',
        choices: [
          {
            label: 'selkirkRexGame.stage3A',
            feedback: 'selkirkRexGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'selkirkRexGame.stage3B',
            feedback: 'selkirkRexGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'selkirkRexGame.stage4Title',
        prompt: 'selkirkRexGame.stage4Prompt',
        choices: [
          {
            label: 'selkirkRexGame.stage4A',
            feedback: 'selkirkRexGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'selkirkRexGame.stage4B',
            feedback: 'selkirkRexGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'selkirkRexGame.stage5Title',
        prompt: 'selkirkRexGame.stage5Prompt',
        choices: [
          {
            label: 'selkirkRexGame.stage5A',
            feedback: 'selkirkRexGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'selkirkRexGame.stage5B',
            feedback: 'selkirkRexGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'selkirkRexGame.stage6Title',
        prompt: 'selkirkRexGame.stage6Prompt',
        choices: [
          {
            label: 'selkirkRexGame.stage6A',
            feedback: 'selkirkRexGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'selkirkRexGame.stage6B',
            feedback: 'selkirkRexGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  munchkin: {
    breedId: 'munchkin',
    prefix: 'munchkinGame',
    returnTo: '/breeds/munchkin',
    babyImg: 'assets/images/munchkin-baby.jpg',
    matureImg: 'assets/images/munchkin-mature.jpg',
    stages: [
      {
        title: 'munchkinGame.stage1Title',
        prompt: 'munchkinGame.stage1Prompt',
        choices: [
          {
            label: 'munchkinGame.stage1A',
            feedback: 'munchkinGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'munchkinGame.stage1B',
            feedback: 'munchkinGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'munchkinGame.stage2Title',
        prompt: 'munchkinGame.stage2Prompt',
        choices: [
          {
            label: 'munchkinGame.stage2A',
            feedback: 'munchkinGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'munchkinGame.stage2B',
            feedback: 'munchkinGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'munchkinGame.stage3Title',
        prompt: 'munchkinGame.stage3Prompt',
        choices: [
          {
            label: 'munchkinGame.stage3A',
            feedback: 'munchkinGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'munchkinGame.stage3B',
            feedback: 'munchkinGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'munchkinGame.stage4Title',
        prompt: 'munchkinGame.stage4Prompt',
        choices: [
          {
            label: 'munchkinGame.stage4A',
            feedback: 'munchkinGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'munchkinGame.stage4B',
            feedback: 'munchkinGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'munchkinGame.stage5Title',
        prompt: 'munchkinGame.stage5Prompt',
        choices: [
          {
            label: 'munchkinGame.stage5A',
            feedback: 'munchkinGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'munchkinGame.stage5B',
            feedback: 'munchkinGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'munchkinGame.stage6Title',
        prompt: 'munchkinGame.stage6Prompt',
        choices: [
          {
            label: 'munchkinGame.stage6A',
            feedback: 'munchkinGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'munchkinGame.stage6B',
            feedback: 'munchkinGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  'scottish-fold': {
    breedId: 'scottish-fold',
    prefix: 'scottishFoldGame',
    returnTo: '/breeds/scottish-fold',
    babyImg: 'assets/images/scottish-baby.jpg',
    matureImg: 'assets/images/scottish-mature.jpg',
    maturePos: 'center 60%',
    stages: [
      {
        title: 'scottishFoldGame.stage1Title',
        prompt: 'scottishFoldGame.stage1Prompt',
        choices: [
          {
            label: 'scottishFoldGame.stage1A',
            feedback: 'scottishFoldGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'scottishFoldGame.stage1B',
            feedback: 'scottishFoldGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'scottishFoldGame.stage2Title',
        prompt: 'scottishFoldGame.stage2Prompt',
        choices: [
          {
            label: 'scottishFoldGame.stage2A',
            feedback: 'scottishFoldGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'scottishFoldGame.stage2B',
            feedback: 'scottishFoldGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'scottishFoldGame.stage3Title',
        prompt: 'scottishFoldGame.stage3Prompt',
        choices: [
          {
            label: 'scottishFoldGame.stage3A',
            feedback: 'scottishFoldGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'scottishFoldGame.stage3B',
            feedback: 'scottishFoldGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'scottishFoldGame.stage4Title',
        prompt: 'scottishFoldGame.stage4Prompt',
        choices: [
          {
            label: 'scottishFoldGame.stage4A',
            feedback: 'scottishFoldGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'scottishFoldGame.stage4B',
            feedback: 'scottishFoldGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'scottishFoldGame.stage5Title',
        prompt: 'scottishFoldGame.stage5Prompt',
        choices: [
          {
            label: 'scottishFoldGame.stage5A',
            feedback: 'scottishFoldGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'scottishFoldGame.stage5B',
            feedback: 'scottishFoldGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'scottishFoldGame.stage6Title',
        prompt: 'scottishFoldGame.stage6Prompt',
        choices: [
          {
            label: 'scottishFoldGame.stage6A',
            feedback: 'scottishFoldGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'scottishFoldGame.stage6B',
            feedback: 'scottishFoldGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  'american-shorthair': {
    breedId: 'american-shorthair',
    prefix: 'americanShorthairGame',
    returnTo: '/breeds/american-shorthair',
    babyImg: 'assets/images/american-baby.jpg',
    matureImg: 'assets/images/american-mature.jpg',
    maturePos: 'center 30%',
    stages: [
      {
        title: 'americanShorthairGame.stage1Title',
        prompt: 'americanShorthairGame.stage1Prompt',
        choices: [
          {
            label: 'americanShorthairGame.stage1A',
            feedback: 'americanShorthairGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'americanShorthairGame.stage1B',
            feedback: 'americanShorthairGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'americanShorthairGame.stage2Title',
        prompt: 'americanShorthairGame.stage2Prompt',
        choices: [
          {
            label: 'americanShorthairGame.stage2A',
            feedback: 'americanShorthairGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'americanShorthairGame.stage2B',
            feedback: 'americanShorthairGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'americanShorthairGame.stage3Title',
        prompt: 'americanShorthairGame.stage3Prompt',
        choices: [
          {
            label: 'americanShorthairGame.stage3A',
            feedback: 'americanShorthairGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'americanShorthairGame.stage3B',
            feedback: 'americanShorthairGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'americanShorthairGame.stage4Title',
        prompt: 'americanShorthairGame.stage4Prompt',
        choices: [
          {
            label: 'americanShorthairGame.stage4A',
            feedback: 'americanShorthairGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'americanShorthairGame.stage4B',
            feedback: 'americanShorthairGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'americanShorthairGame.stage5Title',
        prompt: 'americanShorthairGame.stage5Prompt',
        choices: [
          {
            label: 'americanShorthairGame.stage5A',
            feedback: 'americanShorthairGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'americanShorthairGame.stage5B',
            feedback: 'americanShorthairGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'americanShorthairGame.stage6Title',
        prompt: 'americanShorthairGame.stage6Prompt',
        choices: [
          {
            label: 'americanShorthairGame.stage6A',
            feedback: 'americanShorthairGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'americanShorthairGame.stage6B',
            feedback: 'americanShorthairGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  siamese: {
    breedId: 'siamese',
    prefix: 'siameseGame',
    returnTo: '/breeds/siamese',
    babyImg: 'assets/images/siamese-baby.jpg',
    matureImg: 'assets/images/siamese-mature.jpg',
    stages: [
      {
        title: 'siameseGame.stage1Title',
        prompt: 'siameseGame.stage1Prompt',
        choices: [
          {
            label: 'siameseGame.stage1A',
            feedback: 'siameseGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'siameseGame.stage1B',
            feedback: 'siameseGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'siameseGame.stage2Title',
        prompt: 'siameseGame.stage2Prompt',
        choices: [
          {
            label: 'siameseGame.stage2A',
            feedback: 'siameseGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'siameseGame.stage2B',
            feedback: 'siameseGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'siameseGame.stage3Title',
        prompt: 'siameseGame.stage3Prompt',
        choices: [
          {
            label: 'siameseGame.stage3A',
            feedback: 'siameseGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'siameseGame.stage3B',
            feedback: 'siameseGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'siameseGame.stage4Title',
        prompt: 'siameseGame.stage4Prompt',
        choices: [
          {
            label: 'siameseGame.stage4A',
            feedback: 'siameseGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'siameseGame.stage4B',
            feedback: 'siameseGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'siameseGame.stage5Title',
        prompt: 'siameseGame.stage5Prompt',
        choices: [
          {
            label: 'siameseGame.stage5A',
            feedback: 'siameseGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'siameseGame.stage5B',
            feedback: 'siameseGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'siameseGame.stage6Title',
        prompt: 'siameseGame.stage6Prompt',
        choices: [
          {
            label: 'siameseGame.stage6A',
            feedback: 'siameseGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'siameseGame.stage6B',
            feedback: 'siameseGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  'russian-blue': {
    breedId: 'russian-blue',
    prefix: 'russianBlueGame',
    returnTo: '/breeds/russian-blue',
    babyImg: 'assets/images/russian-baby.jpg',
    matureImg: 'assets/images/russian-mature.jpg',
    stages: [
      {
        title: 'russianBlueGame.stage1Title',
        prompt: 'russianBlueGame.stage1Prompt',
        choices: [
          {
            label: 'russianBlueGame.stage1A',
            feedback: 'russianBlueGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'russianBlueGame.stage1B',
            feedback: 'russianBlueGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'russianBlueGame.stage2Title',
        prompt: 'russianBlueGame.stage2Prompt',
        choices: [
          {
            label: 'russianBlueGame.stage2A',
            feedback: 'russianBlueGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'russianBlueGame.stage2B',
            feedback: 'russianBlueGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'russianBlueGame.stage3Title',
        prompt: 'russianBlueGame.stage3Prompt',
        choices: [
          {
            label: 'russianBlueGame.stage3A',
            feedback: 'russianBlueGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'russianBlueGame.stage3B',
            feedback: 'russianBlueGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'russianBlueGame.stage4Title',
        prompt: 'russianBlueGame.stage4Prompt',
        choices: [
          {
            label: 'russianBlueGame.stage4A',
            feedback: 'russianBlueGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'russianBlueGame.stage4B',
            feedback: 'russianBlueGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'russianBlueGame.stage5Title',
        prompt: 'russianBlueGame.stage5Prompt',
        choices: [
          {
            label: 'russianBlueGame.stage5A',
            feedback: 'russianBlueGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'russianBlueGame.stage5B',
            feedback: 'russianBlueGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'russianBlueGame.stage6Title',
        prompt: 'russianBlueGame.stage6Prompt',
        choices: [
          {
            label: 'russianBlueGame.stage6A',
            feedback: 'russianBlueGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'russianBlueGame.stage6B',
            feedback: 'russianBlueGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  'turkish-angora': {
    breedId: 'turkish-angora',
    prefix: 'turkishAngoraGame',
    returnTo: '/breeds/turkish-angora',
    babyImg: 'assets/images/turkish-baby.jpg',
    babyPos: 'center 60%',
    matureImg: 'assets/images/turkish-mature.jpg',
    maturePos: 'center 55%',
    stages: [
      {
        title: 'turkishAngoraGame.stage1Title',
        prompt: 'turkishAngoraGame.stage1Prompt',
        choices: [
          {
            label: 'turkishAngoraGame.stage1A',
            feedback: 'turkishAngoraGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'turkishAngoraGame.stage1B',
            feedback: 'turkishAngoraGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'turkishAngoraGame.stage2Title',
        prompt: 'turkishAngoraGame.stage2Prompt',
        choices: [
          {
            label: 'turkishAngoraGame.stage2A',
            feedback: 'turkishAngoraGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'turkishAngoraGame.stage2B',
            feedback: 'turkishAngoraGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'turkishAngoraGame.stage3Title',
        prompt: 'turkishAngoraGame.stage3Prompt',
        choices: [
          {
            label: 'turkishAngoraGame.stage3A',
            feedback: 'turkishAngoraGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'turkishAngoraGame.stage3B',
            feedback: 'turkishAngoraGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'turkishAngoraGame.stage4Title',
        prompt: 'turkishAngoraGame.stage4Prompt',
        choices: [
          {
            label: 'turkishAngoraGame.stage4A',
            feedback: 'turkishAngoraGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'turkishAngoraGame.stage4B',
            feedback: 'turkishAngoraGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'turkishAngoraGame.stage5Title',
        prompt: 'turkishAngoraGame.stage5Prompt',
        choices: [
          {
            label: 'turkishAngoraGame.stage5A',
            feedback: 'turkishAngoraGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'turkishAngoraGame.stage5B',
            feedback: 'turkishAngoraGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'turkishAngoraGame.stage6Title',
        prompt: 'turkishAngoraGame.stage6Prompt',
        choices: [
          {
            label: 'turkishAngoraGame.stage6A',
            feedback: 'turkishAngoraGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'turkishAngoraGame.stage6B',
            feedback: 'turkishAngoraGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  asian: {
    breedId: 'asian',
    prefix: 'asianGame',
    returnTo: '/breeds/asian',
    babyImg: 'assets/images/asian-baby.jpg',
    matureImg: 'assets/images/asian-mature.jpg',
    maturePos: 'center 55%',
    stages: [
      {
        title: 'asianGame.stage1Title',
        prompt: 'asianGame.stage1Prompt',
        choices: [
          {
            label: 'asianGame.stage1A',
            feedback: 'asianGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'asianGame.stage1B',
            feedback: 'asianGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'asianGame.stage2Title',
        prompt: 'asianGame.stage2Prompt',
        choices: [
          {
            label: 'asianGame.stage2A',
            feedback: 'asianGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'asianGame.stage2B',
            feedback: 'asianGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'asianGame.stage3Title',
        prompt: 'asianGame.stage3Prompt',
        choices: [
          {
            label: 'asianGame.stage3A',
            feedback: 'asianGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'asianGame.stage3B',
            feedback: 'asianGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'asianGame.stage4Title',
        prompt: 'asianGame.stage4Prompt',
        choices: [
          {
            label: 'asianGame.stage4A',
            feedback: 'asianGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'asianGame.stage4B',
            feedback: 'asianGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'asianGame.stage5Title',
        prompt: 'asianGame.stage5Prompt',
        choices: [
          {
            label: 'asianGame.stage5A',
            feedback: 'asianGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'asianGame.stage5B',
            feedback: 'asianGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'asianGame.stage6Title',
        prompt: 'asianGame.stage6Prompt',
        choices: [
          {
            label: 'asianGame.stage6A',
            feedback: 'asianGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'asianGame.stage6B',
            feedback: 'asianGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  javanese: {
    breedId: 'javanese',
    prefix: 'javaneseGame',
    returnTo: '/breeds/javanese',
    babyImg: 'assets/images/javanese-baby.jpg',
    matureImg: 'assets/images/javanese-mature.jpg',
    stages: [
      {
        title: 'javaneseGame.stage1Title',
        prompt: 'javaneseGame.stage1Prompt',
        choices: [
          {
            label: 'javaneseGame.stage1A',
            feedback: 'javaneseGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'javaneseGame.stage1B',
            feedback: 'javaneseGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'javaneseGame.stage2Title',
        prompt: 'javaneseGame.stage2Prompt',
        choices: [
          {
            label: 'javaneseGame.stage2A',
            feedback: 'javaneseGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'javaneseGame.stage2B',
            feedback: 'javaneseGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'javaneseGame.stage3Title',
        prompt: 'javaneseGame.stage3Prompt',
        choices: [
          {
            label: 'javaneseGame.stage3A',
            feedback: 'javaneseGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'javaneseGame.stage3B',
            feedback: 'javaneseGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'javaneseGame.stage4Title',
        prompt: 'javaneseGame.stage4Prompt',
        choices: [
          {
            label: 'javaneseGame.stage4A',
            feedback: 'javaneseGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'javaneseGame.stage4B',
            feedback: 'javaneseGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'javaneseGame.stage5Title',
        prompt: 'javaneseGame.stage5Prompt',
        choices: [
          {
            label: 'javaneseGame.stage5A',
            feedback: 'javaneseGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'javaneseGame.stage5B',
            feedback: 'javaneseGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'javaneseGame.stage6Title',
        prompt: 'javaneseGame.stage6Prompt',
        choices: [
          {
            label: 'javaneseGame.stage6A',
            feedback: 'javaneseGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'javaneseGame.stage6B',
            feedback: 'javaneseGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
  'japanese-bobtail': {
    breedId: 'japanese-bobtail',
    prefix: 'japaneseBobtailGame',
    returnTo: '/breeds/japanese-bobtail',
    babyImg: 'assets/images/japanese-bobtail-baby.jpg',
    matureImg: 'assets/images/japanese-bobtail-mature.jpg',
    maturePos: 'center 20%',
    stages: [
      {
        title: 'japaneseBobtailGame.stage1Title',
        prompt: 'japaneseBobtailGame.stage1Prompt',
        choices: [
          {
            label: 'japaneseBobtailGame.stage1A',
            feedback: 'japaneseBobtailGame.feedback1A',
            good: true,
            effects: { health: 4, hunger: 18, bond: 6, happy: 5 },
          },
          {
            label: 'japaneseBobtailGame.stage1B',
            feedback: 'japaneseBobtailGame.feedback1B',
            good: false,
            effects: { health: -4, hunger: 0, bond: -18, happy: -10 },
          },
        ],
      },
      {
        title: 'japaneseBobtailGame.stage2Title',
        prompt: 'japaneseBobtailGame.stage2Prompt',
        choices: [
          {
            label: 'japaneseBobtailGame.stage2A',
            feedback: 'japaneseBobtailGame.feedback2A',
            good: true,
            effects: { health: 5, hunger: 3, bond: 8, happy: 6 },
          },
          {
            label: 'japaneseBobtailGame.stage2B',
            feedback: 'japaneseBobtailGame.feedback2B',
            good: false,
            effects: { health: -15, hunger: -3, bond: -8, happy: -8 },
          },
        ],
      },
      {
        title: 'japaneseBobtailGame.stage3Title',
        prompt: 'japaneseBobtailGame.stage3Prompt',
        choices: [
          {
            label: 'japaneseBobtailGame.stage3A',
            feedback: 'japaneseBobtailGame.feedback3A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 3, happy: 2 },
          },
          {
            label: 'japaneseBobtailGame.stage3B',
            feedback: 'japaneseBobtailGame.feedback3B',
            good: false,
            effects: { health: -55, hunger: 0, bond: -5, happy: -10 },
          },
        ],
      },
      {
        title: 'japaneseBobtailGame.stage4Title',
        prompt: 'japaneseBobtailGame.stage4Prompt',
        choices: [
          {
            label: 'japaneseBobtailGame.stage4A',
            feedback: 'japaneseBobtailGame.feedback4A',
            good: true,
            effects: { health: 3, hunger: 16, bond: 5, happy: 3 },
          },
          {
            label: 'japaneseBobtailGame.stage4B',
            feedback: 'japaneseBobtailGame.feedback4B',
            good: false,
            effects: { health: -12, hunger: -35, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'japaneseBobtailGame.stage5Title',
        prompt: 'japaneseBobtailGame.stage5Prompt',
        choices: [
          {
            label: 'japaneseBobtailGame.stage5A',
            feedback: 'japaneseBobtailGame.feedback5A',
            good: true,
            effects: { health: 14, hunger: 0, bond: 2, happy: -3 },
          },
          {
            label: 'japaneseBobtailGame.stage5B',
            feedback: 'japaneseBobtailGame.feedback5B',
            good: false,
            effects: { health: -25, hunger: -45, bond: -10, happy: -8 },
          },
        ],
      },
      {
        title: 'japaneseBobtailGame.stage6Title',
        prompt: 'japaneseBobtailGame.stage6Prompt',
        choices: [
          {
            label: 'japaneseBobtailGame.stage6A',
            feedback: 'japaneseBobtailGame.feedback6A',
            good: true,
            effects: { health: 5, hunger: 8, bond: 20, happy: 14 },
          },
          {
            label: 'japaneseBobtailGame.stage6B',
            feedback: 'japaneseBobtailGame.feedback6B',
            good: false,
            effects: { health: -5, hunger: -10, bond: -8, happy: -53 },
          },
        ],
      },
    ],
  },
};

export { STAT_KEYS, getEarlyEnding, getEnding };