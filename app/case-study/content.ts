export interface CaseStudy {
  title: string;
  summary: { problem: string; built: string; found: string; clip: string; clipAlt: string };
  problem: {
    paragraphs: string[];
    examples: { text: string; mark: string; note: string }[];
    reality: string;
  };
  thesis: string;
  variants: { id: "A" | "B" | "C"; name: string; line: string; image: string }[];
  longMessages: string;
  testing: {
    method: string;
    findings: { text: string; quote: string; who: string }[];
    result: string;
    caveat: string;
  };
  sarvam: { label: string; text: string }[];
  build: string[];
}

export const caseStudy: CaseStudy = {
  title: "Lipi: showing how a model read your Hinglish",
  summary: {
    problem:
      "When you type Hindi in English letters, a transliteration model guesses how to read each word and returns one answer. You can't see the guesses, and one wrong guess changes the meaning.",
    built:
      "Lipi, a phone composer that shows the reading under every word you type, flags words that could go either way, and lets you fix them in one tap. It remembers your fixes.",
    found: "TODO [HUMAN]",
    clip: "/case-study/flip.mp4",
    clipAlt: "TODO [HUMAN]",
  },
  problem: {
    paragraphs: [
      "Many people in India text Hindi in English letters, mixed with English words: “main kal office nahi aa paunga, meeting 9:30am ko shift kar do.”",
      "A person reads that easily. A model has to decide, word by word, what each one is. “main” could be मैं (I) or the English word “main”. “the” could be थे (were) or “the”. Even inside Hindi, “ki” could be कि (that) or की (of).",
      "Transliteration returns one string for the whole input, so the person sending it never sees which reading was picked. If they don't read Devanagari fluently, they can't check it at all. The same text can then go on to a speech model or an assistant, where a misread word becomes a mispronunciation or a wrong action.",
    ],
    examples: [
      { text: "TODO [HUMAN] message 1", mark: "TODO", note: "TODO [HUMAN] readings 1" },
      { text: "TODO [HUMAN] message 2", mark: "TODO", note: "TODO [HUMAN] readings 2" },
    ],
    reality: "TODO [HUMAN]",
  },
  thesis: "Design principle: make the model's reading visible and correctable, before it matters.",
  variants: [
    {
      id: "A",
      name: "While you type",
      line: "The reading appears under each word, and words that could go either way get a dotted underline.",
      image: "/case-study/variant-a.png",
    },
    {
      id: "B",
      name: "When you send",
      line: "No underlines while typing. Pressing send lists only the words that could go either way.",
      image: "/case-study/variant-b.png",
    },
    {
      id: "C",
      name: "After you send",
      line: "The message goes immediately. Doubtful words are underlined in the sent bubble and can be fixed in place.",
      image: "/case-study/variant-c.png",
    },
  ],
  longMessages:
    "Long messages changed the design. A pair for every word works for a short reply but fills the screen for a paragraph. So only the sentence you're typing shows pairs. Finished sentences fold back into text and keep their underlines, and a “words to check” chip steps through them. The breakdown grows with the number of doubtful words, not with the length of the message.",
  testing: {
    method: "TODO [HUMAN]",
    findings: [
      { text: "TODO [HUMAN] finding 1", quote: "TODO [HUMAN] quote 1", who: "TODO [HUMAN] who 1" },
      { text: "TODO [HUMAN] finding 2", quote: "TODO [HUMAN] quote 2", who: "TODO [HUMAN] who 2" },
      { text: "TODO [HUMAN] finding 3", quote: "TODO [HUMAN] quote 3", who: "TODO [HUMAN] who 3" },
    ],
    result: "TODO [HUMAN]",
    caveat: "[N] people is enough to find usability problems, not to prove a preference.",
  },
  sarvam: [
    {
      label: "Conversational agents",
      text: "The same per-word reading could sit under what a user typed, so a misread word is caught before the agent acts on it.",
    },
    {
      label: "Text-to-speech",
      text: "Lipi turns Roman typing into native-script text before it's spoken.",
    },
    {
      label: "Small screens",
      text: "The “words to check” chip lets someone correct a long message in a few taps.",
    },
  ],
  build: [
    "I wrote a spec first, then built Lipi milestone by milestone with a coding agent, reviewing each step before the next.",
    "The model is simulated: a hand-built word list of everyday words and six example sentences. Some examples stage a wrong guess on purpose, so there's always something to fix.",
    "Scripted responses, no live model calls.",
  ],
};
