type PlainTextOptions = {
  removeMarks: boolean;
  removeSymbols: boolean;
  normalizeWhitespace: boolean;
};

// Only small capital characters themselves belong here, not lookalike
// substitutes such as the ordinary lowercase x or the letter ǫ.
const smallCapitals: Readonly<Record<string, string>> = {
  'ᴀ': 'A', 'ʙ': 'B', 'ᴄ': 'C', 'ᴅ': 'D', 'ᴇ': 'E', 'ꜰ': 'F', 'ɢ': 'G', 'ʜ': 'H',
  'ɪ': 'I', 'ᴊ': 'J', 'ᴋ': 'K', 'ʟ': 'L', 'ᴍ': 'M', 'ɴ': 'N', 'ᴏ': 'O', 'ᴘ': 'P',
  'ꞯ': 'Q', 'ʀ': 'R', 'ꜱ': 'S', 'ᴛ': 'T', 'ᴜ': 'U', 'ᴠ': 'V', 'ᴡ': 'W', 'ʏ': 'Y', 'ᴢ': 'Z',
};

function unwrapStyledCharacter(character: string): string {
  const point = character.codePointAt(0)!;
  // Filled circle/square letters lack compatibility decompositions.
  for (const start of [0x1f150, 0x1f170]) {
    if (point >= start && point < start + 26) return String.fromCharCode(0x41 + point - start);
  }
  // Keep stripping the enclosing parentheses from Fontoza's supported set.
  if (point >= 0x249c && point <= 0x24b5) return String.fromCharCode(0x41 + point - 0x249c);
  if (point >= 0x2474 && point <= 0x247c) return String(point - 0x2473);

  // Only the spacing option should change whitespace.
  if (/\p{White_Space}/u.test(character)) return character;
  return smallCapitals[character] ?? character.normalize('NFKC');
}

/**
 * Unwrap compatible Unicode forms without guessing inverses of lookalike
 * substitutions, including rearranged text from mirrored/rotated generators.
 */
export function toPlainText(value: string, options: PlainTextOptions): string {
  let result = value.replace(/[^\x00-\x7f]/gu, unwrapStyledCharacter);

  if (options.removeMarks) {
    result = result.normalize('NFD').replace(/\p{M}+/gu, '');
  }

  if (options.removeSymbols) {
    result = result.replace(/\p{S}+/gu, '');
  }

  if (options.normalizeWhitespace) {
    result = result
      .replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return result;
}
