export function appendLetter(word, letter) {
  if (!/^[A-Z]$/.test(letter)) throw new Error('A single A–Z letter is required');
  return word + letter;
}

export function backspace(word) { return word.slice(0, -1); }
export function finalize(word) { return { source: 'fingerspelling', text: word, status: word ? 'confirmed' : 'empty' }; }
