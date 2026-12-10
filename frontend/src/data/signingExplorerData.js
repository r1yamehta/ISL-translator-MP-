export const SIGNING_ZONES = [
  {
    id: 'face',
    label: 'Face & Eyebrows',
    shortLabel: 'Face & Expressions',
    role: 'Shows Questions & Tone',
    description:
      'In Indian Sign Language, your facial expressions do much more than show emotion—raising or lowering your eyebrows helps show whether you are asking a question, making a statement, or saying no.',
    cameraTip:
      'Sit facing a soft light source so your eyes and eyebrows are clear and not hidden in shadow.',
  },
  {
    id: 'head',
    label: 'Chin & Forehead',
    shortLabel: 'Chin & Head',
    role: 'Common Sign Positions',
    description:
      'Many everyday signs start or end near your forehead, cheek, or chin. Keeping your head steady and easy to see helps every sign stay clear.',
    cameraTip:
      'Leave a little empty space above your head so your hand never goes out of view when signing near your forehead.',
  },
  {
    id: 'chest',
    label: 'Main Signing Area',
    shortLabel: 'Chest Area',
    role: 'Where Most Signs Happen',
    description:
      'Most everyday conversation happens comfortably in the space right in front of your chest and shoulders.',
    cameraTip:
      'Wear a plain-coloured top if possible and sit about an arm’s length away from your screen.',
  },
  {
    id: 'hands',
    label: 'Hands & Fingers',
    shortLabel: 'Hands & Fingers',
    role: 'Hand Shapes & Finger Positions',
    description:
      'How you open, bend, or touch your fingers creates the core shape of each sign and lets others read fingerspelled letters clearly.',
    cameraTip:
      'Keep all five fingers visible inside the frame and avoid holding your hands too close to the lens.',
  },
  {
    id: 'wrists',
    label: 'Wrists & Arms',
    shortLabel: 'Wrists & Arms',
    role: 'Direction & Movement',
    description:
      'Turning your wrists or moving your forearms forward and back shows direction—such as who is asking, giving, or helping.',
    cameraTip:
      'Keep long sleeves pushed back slightly from your wrists and leave space on both sides for arm movement.',
  },
];

export const EXPRESSION_MODES = [
  {
    id: 'statement',
    label: 'Statement',
    eyebrowDesc: 'Relaxed eyebrows and steady head',
    glossExample: ['YOU', 'GO', 'HOME'],
    englishOutput: 'You are going home.',
    note: 'A relaxed face turns these signs into a simple everyday statement.',
  },
  {
    id: 'yesno',
    label: 'Yes / No Question',
    eyebrowDesc: 'Raised eyebrows and slight lean forward',
    glossExample: ['YOU', 'GO', 'HOME', '?'],
    englishOutput: 'Are you going home?',
    note: 'Simply raising your eyebrows while signing turns the same words into a yes-or-no question.',
  },
  {
    id: 'wh',
    label: 'Who / Where / What Question',
    eyebrowDesc: 'Slightly lowered eyebrows and head tilt',
    glossExample: ['YOU', 'GO', 'WHERE', '?'],
    englishOutput: 'Where are you going?',
    note: 'Drawing your eyebrows slightly together with a gentle head tilt signals an open question.',
  },
];
