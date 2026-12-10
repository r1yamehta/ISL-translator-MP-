
const API_URL = 'http://127.0.0.1:8000';

export async function submitCapturedFrame(frame) {
  try {
    const response = await fetch(`${API_URL}/recognize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: frame.dataUrl,
        width: frame.width,
        height: frame.height,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || 'Recognition request failed');
    }

    return {
      connected: true,
      glossTokens: result.glossTokens || [],
      translatedText: result.translatedText || '',
      statusMessage: result.statusMessage || 'Recognition completed.',
    };
  } catch (error) {
    return {
      connected: false,
      glossTokens: [],
      translatedText: '',
      statusMessage: error.message || 'Could not connect to backend.',
    };
  }
}

export function getSimulatedDemoSamples() {
  return [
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
}
