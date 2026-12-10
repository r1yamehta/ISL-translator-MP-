/**
 * Translation service abstraction layer.
 * Connects the UI to sign recognition endpoints when available.
 */

const SIMULATED_DEMO_SAMPLES = [
  {
    id: 'demo-greeting',
    label: 'Greeting Sample',
    glossTokens: ['HELLO', 'NICE', 'MEET', 'YOU'],
    english: 'Hello, it is nice to meet you.',
  },
  {
    id: 'demo-assistance',
    label: 'Help Request Sample',
    glossTokens: ['PLEASE', 'HELP', 'ME', 'WATER'],
    english: 'Please help me, I need water.',
  },
  {
    id: 'demo-gratitude',
    label: 'Gratitude Sample',
    glossTokens: ['THANK_YOU', 'GOOD', 'MORNING'],
    english: 'Good morning, thank you.',
  },
];

export const GLOSS_CHIPS = [
  { token: 'HELLO', en: 'Hello' },
  { token: 'GOOD_MORNING', en: 'Good morning' },
  { token: 'PLEASE', en: 'Please' },
  { token: 'HELP', en: 'help' },
  { token: 'ME', en: 'me' },
  { token: 'WATER', en: 'water' },
  { token: 'THANK_YOU', en: 'thank you' },
  { token: 'SORRY', en: 'sorry' },
  { token: 'WAIT', en: 'please wait' },
];

const PHRASE_PATTERNS = {
  'HELLO|NICE|MEET|YOU': 'Hello, it is nice to meet you.',
  'PLEASE|HELP|ME|WATER': 'Please help me, I need water.',
  'THANK_YOU|GOOD|MORNING': 'Good morning, thank you.',
  'HELLO|HELP|ME': 'Hello, please help me.',
  'PLEASE|WAIT': 'Please wait a moment.',
  'SORRY|WAIT': 'Sorry, please wait.',
};

const TOKEN_LOOKUP = Object.fromEntries(GLOSS_CHIPS.map((chip) => [chip.token, chip]));

/**
 * Placeholder request handler for captured frames.
 * Returns an offline status without fabricating recognition results.
 */
export async function submitCapturedFrame(_frameData) {
  return {
    connected: false,
    glossTokens: [],
    translatedText: '',
    statusMessage:
      'Your frame was captured. Live sign recognition is currently offline.',
  };
}

/**
 * Returns explicitly labelled simulated preview samples.
 */
export function getSimulatedDemoSamples() {
  return SIMULATED_DEMO_SAMPLES;
}

/**
 * Composes readable English preview text from a sequence of gloss tokens.
 */
export function composePreviewSentence(tokens) {
  if (!tokens || tokens.length === 0) return '';

  const key = tokens.join('|');
  if (PHRASE_PATTERNS[key]) {
    return PHRASE_PATTERNS[key];
  }

  const words = tokens.map((token) => {
    const entry = TOKEN_LOOKUP[token];
    if (entry) {
      return entry.en;
    }
    return token.toLowerCase().replace(/_/g, ' ');
  });

  const joined = words.join(' ');
  return `${joined.charAt(0).toUpperCase()}${joined.slice(1)}.`;
}
