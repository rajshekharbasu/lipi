/** Product copy from the spec deck. The name is a placeholder for the human. */
export const AUTHOR_NAME = "[Your Name]";

export function checkCount(count: number): string {
  return count === 1 ? "1 word to check" : `${count} words to check`;
}

export const copy = {
  placeholder: "Type the way you text…",
  coach1: "Tap to check this word.",
  coach2: "Now try your own",
  coachB: "Send it",
  popoverTitle: "Which did you mean?",
  guessLabel: "Lipi's guess",
  keepOption: "Keep as typed",
  rememberedChip: "Remembered from earlier",
  unknownTip: "This prototype knows ~150 everyday words. Try an example.",
  reviewButton: "Send",
  edited: "edited",
  audioFix: "Fix the underlined word to listen.",
  audioFree: "Audio is available for the example sentences.",
  error: "Couldn't convert this word. Tap to retry.",
  learnedTitle: "Words Lipi has learned",
  learnedEmpty:
    "Nothing yet. Choose a word the same way twice and Lipi will remember.",
  reset: "Forget everything",
  aboutBody:
    "Lipi is a design prototype exploring how a composer could show, and let you correct, how a model reads code-mixed Hindi–English.",
  aboutDesigned: "Designed for Sarvam AI's Transliteration API.",
  aboutScripted: "Scripted responses, no live model calls.",
  aboutBy: `A prototype by ${AUTHOR_NAME}. Not affiliated with or endorsed by Sarvam AI.`,
  caseStudy: "Read the case study →",
  whyEyebrow: "A design prototype",
  whyTitle: "A model has to guess how to read Hinglish. Lipi shows you the guess.",
  whyBody1:
    "Many people in India text Hindi in English letters, mixed with English words. Some words can be read two ways: “main” is मैं (I) or “main”, and “ki” is कि (that) or की (of).",
  whyBody2:
    "A transliteration model picks one reading and returns a single answer, so you can't see what it chose. Lipi puts the reading under every word you type, flags the ones that could go either way, and lets you fix them in one tap.",
  whyTry: "Try it: tap the underlined word on the phone.",
  whyNote:
    "A model has to guess how to read Hindi typed in English letters. Lipi shows its guess under each word, so you can fix it before you send.",
  whyMore: "About this prototype",
  pageTitle: "Lipi, a code-mixed Hindi–English composer",
  checkNext: "Next",
  skip: "Skip",
  about: "About Lipi",
  watchDemo: "Watch demo",
  close: "Close",
  replay: "Replay intro",
  learnedLink: "Words Lipi has learned",
  back: "Back",
  remove: "Remove",
  compare: "Play the raw clip, then the corrected one",
  hindi: "हिन्दी",
  roman: "Roman",
  spoken: "Spoken",
  listen: "Listen",
  examples: "Example messages",
  send: "Send",
  gateTitle: "Lipi",
  gateBody:
    "You type Hindi in Roman letters, mixed with English. Lipi shows how each word was read, under the word, before you send it.",
  gateSampleNote: "Could be read two ways.",
  gateShow: "Show me",
  gateSee: "See it",
  gateSeeBody: "The reading sits under the word you typed.",
  gateFix: "Fix it",
  gateFixBody: "One tap, and the meaning is in English.",
  gateKeep: "Keep it",
  gateKeepBody: "Choose it twice, and Lipi remembers.",
  sendConfirm: "Sends this message in the chat.",
} as const;

export function reviewTitle(count: number): string {
  const noun = count === 1 ? "word" : "words";
  return `${count} ${noun} could be read differently`;
}
