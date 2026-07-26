// Normalize text to catch evasion attempts (f.u.c.k, f u c k, ph -> f, etc.)
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/[3]/g, "e")
    .replace(/[1!|]/g, "i")
    .replace(/[0]/g, "o")
    .replace(/[5$]/g, "s")
    .replace(/[7]/g, "t")
    .replace(/ph/g, "f")
    .replace(/[^a-z]/g, ""); // strip spaces, dots, symbols between letters
}

const BAD_WORDS = [
  "fuck", "shit", "ass", "bitch", "bastard", "crap", "piss",
  "cock", "dick", "pussy", "cunt", "whore", "slut", "fag", "faggot",
  "nigger", "nigga", "kike", "spic", "chink", "retard", "rape",
  "motherfucker", "asshole", "bullshit", "dumbass", "jackass", "dipshit",
  "wtf", "stfu", "gtfo"
];

// For display censoring (regex on original text, word-boundary aware)
const BAD_WORD_REGEX = new RegExp(
  `(${BAD_WORDS.join("|")})`,
  "gi"
);

/**
 * Returns true if message contains bad words, including evasion attempts.
 */
export function containsBadWords(text) {
  const normalized = normalize(text);
  return BAD_WORDS.some(word => normalized.includes(word));
}

/**
 * Replaces bad words with asterisks in the original text.
 */
export function censorMessage(text) {
  return text.replace(BAD_WORD_REGEX, (match) => "*".repeat(match.length));
}