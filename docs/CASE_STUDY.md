# Lipi: showing how a model read your Hinglish

Draft for the /case-study page. About 600 words with the [HUMAN] slots filled.
Fill every [HUMAN] slot with real material, then transcribe into
app/case-study/content.ts (FIX-13).

---

## Summary

- **Problem.** When you type Hindi in English letters, a transliteration model
  guesses how to read each word and returns one answer. You can't see the
  guesses, and one wrong guess changes the meaning.
- **What I built.** Lipi, a phone composer that shows the reading under every
  word you type, flags words that could go either way, and lets you fix them
  in one tap. It remembers your fixes.
- **What I found.** [HUMAN: one line from testing. Write it after the test, not before.]
- *Looping clip:* `main` settles as मेन, one tap, it crosses back as मैं. [HUMAN: record]

---

## The problem

Many people in India text Hindi in English letters, mixed with English words:
"main kal office nahi aa paunga, meeting 9:30am ko shift kar do."

A person reads that easily. A model has to decide, word by word, what each one
is. "main" could be मैं (I) or the English word "main". "the" could be थे
(were) or "the". Even inside Hindi, "ki" could be कि (that) or की (of).

Transliteration returns one string for the whole input, so the person sending
it never sees which reading was picked. If they don't read Devanagari fluently,
they can't check it at all. The same text can then go on to a speech model or
an assistant, where a misread word becomes a mispronunciation or a wrong action.

Two messages from my research, with the word that could go either way marked:

1. [HUMAN: anonymised message 1, ambiguous word marked] [HUMAN: the two readings and what was meant]
2. [HUMAN: anonymised message 2, ambiguous word marked] [HUMAN: the two readings and what was meant]

What the real model did. [HUMAN: keep whichever version is true, from docs/reality-check.md]

- *If it misread something:* "I typed all six example sentences into Sarvam's
  transliteration playground. It read [word] as [output], which turns
  [intended meaning] into [actual meaning]."
- *If it got them right:* "In Sarvam's playground the model read all six of my
  examples correctly. Lipi is designed for the times it won't, and for people
  who can't check."

**Design principle: make the model's reading visible and correctable, before it matters.**

---

## When should it ask?

Showing the reading is one decision. When to ask about a doubtful word is
another, so I built three versions of the same composer:

- **A · While you type.** The reading appears under each word, and words that
  could go either way get a dotted underline.
- **B · When you send.** No underlines while typing. Pressing send lists only
  the words that could go either way.
- **C · After you send.** The message goes immediately. Doubtful words are
  underlined in the sent bubble and can be fixed in place.

Long messages changed the design. A pair for every word works for a short
reply but fills the screen for a paragraph. So only the sentence you're typing
shows pairs. Finished sentences fold back into text and keep their underlines,
and a "words to check" chip steps through them. The breakdown grows with the
number of doubtful words, not with the length of the message.

---

## What testing showed

[HUMAN: method, one sentence.]

1. [HUMAN: finding 1] "[quote]" ([participant])
2. [HUMAN: finding 2] "[quote]" ([participant])
3. [HUMAN: finding 3] "[quote]" ([participant])

[HUMAN: which version worked best, and why, in one or two sentences.]

[N] people is enough to find usability problems, not to prove a preference.

---

## Where this could live at Sarvam

- **Conversational agents.** The same per-word reading could sit under what a
  user typed, so a misread word is caught before the agent acts on it.
- **Text-to-speech.** Lipi turns Roman typing into native-script text before
  it's spoken. [HUMAN: if you recorded the raw vs. corrected clips, link them
  here; otherwise delete this bracket.]
- **Small screens.** The "words to check" chip lets someone correct a long
  message in a few taps.

---

## How I built it

I wrote a spec first, then built Lipi milestone by milestone with a coding
agent, reviewing each step before the next.

The model is simulated: a hand-built word list of everyday words and six
example sentences. Some examples stage a wrong guess on purpose, so there's
always something to fix.

Scripted responses, no live model calls.
