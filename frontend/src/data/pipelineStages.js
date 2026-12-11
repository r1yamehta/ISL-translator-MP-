export const HOME_OVERVIEW_STEPS = [
  {
    step: '01',
    title: 'Open Live Translator',
    description:
      'Click "Start Translating" from the Home page or select Live Translator in the top navigation bar.',
  },
  {
    step: '02',
    title: 'Start Your Camera',
    description:
      'Click "Start Camera" and allow camera permission in your browser to see your live video preview.',
  },
  {
    step: '03',
    title: 'Record One Letter',
    description:
      'Keep both hands visible and record one alphabet per clip.',
  },
  {
    step: '04',
    title: 'Read, Copy, or Clear',
    description:
      'Submit the clip, confirm or correct the predicted letter, and repeat to build a word.',
  },
];

export const USER_MANUAL_STEPS = [
  {
    number: 1,
    title: 'Open the Live Translator',
    summary: 'Go to the Live Translator page using the top menu or the Start Translating button.',
    details:
      'The workspace is divided into two panels: Camera Input on the left (or top on mobile) and Translation Output on the right.',
  },
  {
    number: 2,
    title: 'Allow Camera Access',
    summary: 'Click Start Camera and choose Allow when your browser asks for webcam permission.',
    details:
      'Once connected, the status indicator turns green ("Camera Active") and your live video preview appears inside the camera frame.',
  },
  {
    number: 3,
    title: 'Position Yourself Clearly',
    summary: 'Sit comfortably at arm’s length so your face, shoulders, and both hands fit inside the frame.',
    details:
      'Check the preview to make sure your hands are not cut off at the edges before you begin signing.',
  },
  {
    number: 4,
    title: 'Record a Letter',
    summary: 'Start recording, sign one alphabet, then stop recording.',
    details:
      'Preview the clip and submit or discard it.',
  },
  {
    number: 5,
    title: 'Review, Copy, or Clear Output',
    summary: 'Review the prediction and explicitly confirm or correct the letter.',
    details:
      'Repeat for each letter; use Backspace, Clear Word, Finalise Word, or Copy Text to manage the word.',
  },
  {
    number: 6,
    title: 'Stop the Camera When Done',
    summary: 'Click Stop Camera when you finish your session to turn off your webcam immediately.',
    details:
      'If you navigate to another page or close the tab, your webcam is also turned off automatically.',
  },
];

export const SIGNING_TIPS = [
  {
    title: 'Use Even Front Lighting',
    description:
      'Face a window or room light so your hands and facial expressions are bright and clear. Avoid sitting with a bright window directly behind you.',
  },
  {
    title: 'Choose a Plain Background',
    description:
      'A solid-coloured wall or uncluttered background makes your hand shapes easier to see clearly.',
  },
  {
    title: 'Keep Hands Inside the Frame',
    description:
      'Leave comfortable space above your head and beside your shoulders so two-handed signs stay fully visible.',
  },
  {
    title: 'Sign at a Steady Pace',
    description:
      'Pause briefly between signs and keep clothing sleeves clear of your wrists and fingers.',
  },
];

export const TROUBLESHOOTING_ITEMS = [
  {
    issue: 'Camera permission was denied',
    solution:
      'Click the camera or lock icon in your browser’s address bar, set Camera to Allow for this site, and click Start Camera again.',
  },
  {
    issue: 'No camera device found',
    solution:
      'Make sure your webcam is plugged in or enabled in your device settings, then click Start Camera to retry.',
  },
  {
    issue: 'Camera is in use by another app',
    solution:
      'Close video call apps (such as Zoom, Teams, or Meet) or other browser tabs using the webcam, then try again.',
  },
];
