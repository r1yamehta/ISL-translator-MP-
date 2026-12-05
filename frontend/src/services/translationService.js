/**
 * Translation service abstraction layer.
 * Connects the UI to sign recognition endpoints when available.
 */

const SIMULATED_DEMO_SAMPLES = [
  {
    id: 'demo-greeting',
    label: 'Greeting Sample',
    glossTokens: ['HELLO', 'NICE', 'MEET', 'YOU'],
    translatedText: 'Hello, it is nice to meet you.',
  },
  {
    id: 'demo-assistance',
    label: 'Help Request Sample',
    glossTokens: ['PLEASE', 'HELP', 'ME', 'WATER'],
    translatedText: 'Please help me, I need water.',
  },
  {
    id: 'demo-gratitude',
    label: 'Gratitude Sample',
    glossTokens: ['THANK_YOU', 'GOOD', 'MORNING'],
    translatedText: 'Good morning, thank you.',
  },
];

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
