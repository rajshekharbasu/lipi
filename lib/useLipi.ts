"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { composeDraft, hasSettled, matchesExpected, wordLabel } from "@/lib/compose";
import { copy } from "@/lib/copy";
import { convert, errorWord, interpret, pendingWord } from "@/lib/fakeModel";
import { mergeConverted } from "@/lib/merge";
import { CHIP_MS, INTRO_MS, characterDelay, sleep } from "@/lib/intro";
import { forgetCore, memoryStore, recordChoice } from "@/lib/memory";
import { defaultParams, parseParams } from "@/lib/params";
import { defaultScenario, getScenario, getScenarios, scenarioStillActive } from "@/lib/scenario";
import { FULL_LIMIT, segmentOf, segmentTokens } from "@/lib/segments";
import { splitDraft } from "@/lib/tokenize";
import type { ChatBubble, LipiParams, MemoryMap, Variant, ViewMode, WordState } from "@/lib/types";

type Phase = "boot" | "typing" | "coach" | "live";
type Coach =
  | null
  | { kind: "word" | "bubble"; text: string; core: string }
  | { kind: "send" | "banner"; text: string };

interface PopoverTarget {
  id: string;
  where: "draft" | "bubble";
  bubbleId?: string;
  anchor: HTMLElement;
}

const meeting = defaultScenario();
const GATE_KEY = "lipi.gateSeen.v1";

function readGate(): boolean {
  try {
    return localStorage.getItem(GATE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeGate() {
  try {
    localStorage.setItem(GATE_KEY, "1");
  } catch {
    /* The explanation stays for this tab only. */
  }
}

function clearGate() {
  try {
    localStorage.removeItem(GATE_KEY);
  } catch {
    /* Storage is already unavailable. */
  }
}

function prune(prev: Record<string, WordState>, ids: Set<string>): Record<string, WordState> {
  const next: Record<string, WordState> = {};
  for (const [id, word] of Object.entries(prev)) {
    if (ids.has(id)) next[id] = word;
  }
  return next;
}

function needsConvert(word: WordState | undefined): boolean {
  if (!word) return true;
  return word.status === "pending";
}

export function useLipi() {
  const [params, setParams] = useState<LipiParams>(defaultParams);
  const [ready, setReady] = useState(false);
  const [narrow, setNarrow] = useState(true);
  const [contact, setContact] = useState(meeting.contact);
  const [messages, setMessages] = useState<ChatBubble[]>([{ id: "in", from: "them", text: meeting.incoming }]);
  const [text, setText] = useState("");
  const [caret, setCaret] = useState(0);
  const [states, setStates] = useState<Record<string, WordState>>({});
  const [view, setView] = useState<ViewMode>("native");
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("boot");
  const [coach, setCoach] = useState<Coach>(null);
  const [chipsOn, setChipsOn] = useState(false);
  const [scriptLock, setScriptLock] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [popover, setPopover] = useState<PopoverTarget | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewIds, setReviewIds] = useState<string[]>([]);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [learnedOpen, setLearnedOpen] = useState(false);
  const [compare, setCompare] = useState(false);
  const [remembered, setRemembered] = useState(false);
  const [live, setLive] = useState("");
  const [memoryTick, setMemoryTick] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const [showGate, setShowGate] = useState(true);
  const [entered, setEntered] = useState(false);
  const [manualSegment, setManualSegment] = useState<number | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);

  const paramsRef = useRef(params);
  const textRef = useRef(text);
  const caretRef = useRef(caret);
  const statesRef = useRef(states);
  const scenarioRef = useRef<string | null>(null);
  const phaseRef = useRef<Phase>("boot");
  const viewRef = useRef<ViewMode>("native");
  const epochRef = useRef(0);
  const inFlight = useRef(new Set<string>());
  const boundaryTimer = useRef<number | null>(null);
  const pauseTimer = useRef<number | null>(null);
  const flashTimer = useRef<number | null>(null);
  const rememberedTimer = useRef<number | null>(null);
  const ghostAbort = useRef<AbortController | null>(null);
  const lastLive = useRef(0);
  const introFinished = useRef(false);
  const skipIntro = useRef(false);
  const rememberedShown = useRef(new Set<string>());
  const lastCheckRef = useRef<string | null>(null);

  function go(next: Phase) {
    phaseRef.current = next;
    setPhase(next);
  }

  function setScenario(id: string | null) {
    scenarioRef.current = id;
    setScenarioId(id);
  }

  function memoryForConvert() {
    return phaseRef.current === "typing" ? undefined : memoryStore.read();
  }

  function noteRemembered(cores: string[]) {
    const fresh = cores.filter((core) => !rememberedShown.current.has(core));
    if (fresh.length === 0) return;
    for (const core of fresh) rememberedShown.current.add(core);
    showRemembered();
  }

  function invalidate() {
    epochRef.current += 1;
    inFlight.current.clear();
    if (boundaryTimer.current !== null) window.clearTimeout(boundaryTimer.current);
    if (pauseTimer.current !== null) window.clearTimeout(pauseTimer.current);
    boundaryTimer.current = null;
    pauseTimer.current = null;
  }

  function showRemembered() {
    setRemembered(true);
    if (rememberedTimer.current !== null) window.clearTimeout(rememberedTimer.current);
    rememberedTimer.current = window.setTimeout(() => setRemembered(false), 2500);
  }

  function announce(message: string) {
    const now = Date.now();
    if (now - lastLive.current < 2000) return;
    lastLive.current = now;
    setLive(message);
  }

  function flash(id: string) {
    setFlashId(id);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlashId(null), 1500);
  }

  function writeMemory(core: string, index: number) {
    memoryStore.write(recordChoice(memoryStore.read(), core, index, Date.now()));
    setMemoryTick((tick) => tick + 1);
  }

  async function runConvert(includeHeld: boolean) {
    const myEpoch = epochRef.current;
    const split = splitDraft(textRef.current, caretRef.current);
    const todo = split.tokens.filter((token) => {
      if (!includeHeld && token.id === split.heldId) return false;
      if (inFlight.current.has(token.id)) return false;
      return needsConvert(statesRef.current[token.id]);
    });
    if (todo.length === 0) return;
    for (const token of todo) inFlight.current.add(token.id);

    const pending = { ...statesRef.current };
    for (const token of todo) {
      if (pending[token.id]?.status !== "pending") pending[token.id] = pendingWord(token);
    }
    statesRef.current = pending;
    setStates(pending);

    try {
      const result = await convert(todo, {
        scenarioId: scenarioRef.current ?? undefined,
        memory: memoryForConvert(),
        latency: paramsRef.current.latency,
        fail: paramsRef.current.fail,
      });
      if (myEpoch !== epochRef.current) return;
      const latest = splitDraft(textRef.current, caretRef.current);
      const merged = mergeConverted(statesRef.current, result, new Set(latest.tokens.map((token) => token.id)));
      statesRef.current = merged.states;
      setStates(merged.states);
      noteRemembered(merged.rememberedCores);
      if (merged.lastSettled) announce(wordLabel(merged.lastSettled));
    } catch {
      if (myEpoch !== epochRef.current) return;
      const next = { ...statesRef.current };
      for (const token of todo) {
        if (next[token.id]?.status === "pending") next[token.id] = errorWord(token);
      }
      statesRef.current = next;
      setStates(next);
    } finally {
      for (const token of todo) inFlight.current.delete(token.id);
    }
  }

  function armBoundary() {
    if (boundaryTimer.current !== null) window.clearTimeout(boundaryTimer.current);
    boundaryTimer.current = window.setTimeout(() => {
      boundaryTimer.current = null;
      void runConvert(false);
    }, 150);
  }

  function armPause() {
    if (pauseTimer.current !== null) window.clearTimeout(pauseTimer.current);
    pauseTimer.current = window.setTimeout(() => {
      pauseTimer.current = null;
      void runConvert(true);
    }, 300);
  }

  function clearPause() {
    if (pauseTimer.current !== null) window.clearTimeout(pauseTimer.current);
    pauseTimer.current = null;
  }

  function applyText(nextText: string, nextCaret: number, source: "user" | "script" = "user") {
    textRef.current = nextText;
    caretRef.current = nextCaret;
    setText(nextText);
    setCaret(nextCaret);
    const split = splitDraft(nextText, nextCaret);
    const ids = new Set(split.tokens.map((token) => token.id));
    const pruned = prune(statesRef.current, ids);
    for (const token of split.tokens) {
      const existing = pruned[token.id];
      if (existing && existing.token.raw !== token.raw) pruned[token.id] = { ...existing, token };
      if (token.id === split.heldId) {
        const existing = pruned[token.id];
        if (existing && existing.status !== "settled") delete pruned[token.id];
        continue;
      }
      if (!pruned[token.id]) pruned[token.id] = pendingWord(token);
    }
    statesRef.current = pruned;
    setStates(pruned);

    if (source === "user") setManualSegment(null);
    if (source === "user" && scenarioRef.current) {
      const scenario = getScenario(scenarioRef.current);
      if (!scenario || !scenarioStillActive(scenario.input, nextText)) setScenario(null);
    }
    if (source === "user" && coach?.kind === "banner") setCoach(null);

    const last = nextText.charAt(nextText.length - 1);
    if (last && /[\s\p{P}]/u.test(last)) armBoundary();
    if (split.heldId) armPause();
    else clearPause();
  }

  function clearDraft() {
    invalidate();
    textRef.current = "";
    caretRef.current = 0;
    statesRef.current = {};
    setText("");
    setCaret(0);
    setStates({});
    setScenario(null);
    setManualSegment(null);
    setFocusId(null);
    lastCheckRef.current = null;
  }

  function commitSend() {
    const split = splitDraft(textRef.current, caretRef.current);
    const scenario = scenarioRef.current ? getScenario(scenarioRef.current) : undefined;
    const replacements = scenario?.spokenReplacements ?? {};
    const outgoing: ChatBubble = {
      id: `me-${Date.now()}`,
      from: "me",
      text: composeDraft(split, statesRef.current, viewRef.current, replacements),
      words: split.tokens.flatMap((token) => {
        const word = statesRef.current[token.id];
        return word ? [word] : [];
      }),
      gaps: split.gaps,
      view: viewRef.current,
      fixable: paramsRef.current.variant === "c",
      replacements,
    };
    setMessages((prev) => [...prev, outgoing]);
    const wasCoach = phaseRef.current === "coach";
    clearDraft();
    if (wasCoach) {
      setChipsOn(true);
      setCoach({ kind: "banner", text: copy.coach2 });
      go("live");
    }
    return outgoing.id;
  }

  function flushDraft() {
    const split = splitDraft(textRef.current, textRef.current.length);
    const todo = split.tokens.filter((token) => {
      const word = statesRef.current[token.id];
      return !word || word.status === "pending";
    });
    if (todo.length === 0) return;
    invalidate();
    const words = interpret(todo, {
      scenarioId: scenarioRef.current ?? undefined,
      memory: memoryForConvert(),
    });
    const next = { ...statesRef.current };
    for (const word of words) next[word.token.id] = word;
    statesRef.current = next;
    setStates(next);
  }

  function send(force = false) {
    flushDraft();
    if (!hasSettled(statesRef.current)) return;
    if (paramsRef.current.variant === "b" && !force) {
      const split = splitDraft(textRef.current, caretRef.current);
      const ids = split.tokens.flatMap((token) => (statesRef.current[token.id]?.ambiguous ? [token.id] : []));
      if (ids.length > 0) {
        setReviewIds(ids);
        setReviewOpen(true);
        return;
      }
    }
    commitSend();
  }

  function choose(id: string, index: number, where: PopoverTarget["where"], bubbleId?: string) {
    if (where === "draft") {
      const word = statesRef.current[id];
      if (!word) return;
      const updated: WordState = { ...word, chosenIndex: index, source: "user", ambiguous: false, status: "settled" };
      const next = { ...statesRef.current, [id]: updated };
      statesRef.current = next;
      setStates(next);
      writeMemory(word.token.core, index);
      flash(id);
      if (phaseRef.current === "coach" && word.token.core === "main" && paramsRef.current.variant === "a") {
        setChipsOn(true);
        setCoach({ kind: "banner", text: copy.coach2 });
        go("live");
      }
    } else if (bubbleId) {
      const bubble = messages.find((item) => item.id === bubbleId);
      const target = bubble?.words?.find((word) => word.token.id === id);
      if (target) writeMemory(target.token.core, index);
      setMessages((prev) =>
        prev.map((item) => {
          if (item.id !== bubbleId || !item.words) return item;
          const words = item.words.map((word) =>
            word.token.id === id ? { ...word, chosenIndex: index, source: "user" as const, ambiguous: false, status: "settled" as const } : word,
          );
          const fakeStates: Record<string, WordState> = {};
          for (const word of words) fakeStates[word.token.id] = word;
          const split = {
            tokens: words.map((word) => word.token),
            gaps: [...(item.gaps ?? words.map((_, gapIndex) => (gapIndex === 0 ? "" : " ")))],
            tail: "",
            heldId: null,
            caretIndex: -1,
          };
          return {
            ...item,
            words,
            edited: true,
            text: composeDraft(split, fakeStates, item.view ?? "native", item.replacements ?? {}),
          };
        }),
      );
      if (phaseRef.current === "coach") {
        setChipsOn(true);
        setCoach({ kind: "banner", text: copy.coach2 });
        go("live");
      }
    }
    setPopover(null);
  }

  async function retry(id: string) {
    const split = splitDraft(textRef.current, caretRef.current);
    const token = split.tokens.find((item) => item.id === id);
    if (!token) return;
    const pending = { ...statesRef.current, [id]: pendingWord(token) };
    statesRef.current = pending;
    setStates(pending);
    try {
      const [word] = await convert([token], {
        scenarioId: scenarioRef.current ?? undefined,
        memory: memoryStore.read(),
        latency: paramsRef.current.latency,
        fail: paramsRef.current.fail,
      });
      if (!word || statesRef.current[id]?.status !== "pending") return;
      const next = { ...statesRef.current, [id]: word };
      statesRef.current = next;
      setStates(next);
    } catch {
      if (statesRef.current[id]?.status !== "pending") return;
      const next = { ...statesRef.current, [id]: errorWord(token) };
      statesRef.current = next;
      setStates(next);
    }
  }

  function fillSnapshot(variant: Variant) {
    invalidate();
    const scenario = meeting;
    setContact(scenario.contact);
    setScenario("meeting");
    const split = splitDraft(scenario.input, scenario.input.length);
    const words = interpret(split.tokens, { scenarioId: "meeting" });
    const next: Record<string, WordState> = {};
    for (const word of words) next[word.token.id] = word;
    const incoming: ChatBubble = { id: "in", from: "them", text: scenario.incoming };
    if (variant === "c") {
      const bubble: ChatBubble = {
        id: "intro-out",
        from: "me",
        text: composeDraft(split, next, "native", scenario.spokenReplacements),
        words,
        gaps: split.gaps,
        view: "native",
        fixable: true,
        replacements: scenario.spokenReplacements,
      };
      textRef.current = "";
      caretRef.current = 0;
      statesRef.current = {};
      setText("");
      setCaret(0);
      setStates({});
      setMessages([incoming, bubble]);
      setCoach({ kind: "bubble", text: copy.coach1, core: "main" });
    } else {
      textRef.current = scenario.input;
      caretRef.current = scenario.input.length;
      statesRef.current = next;
      setText(scenario.input);
      setCaret(scenario.input.length);
      setStates(next);
      setMessages([incoming]);
      setCoach(variant === "b" ? { kind: "send", text: copy.coachB } : { kind: "word", text: copy.coach1, core: "main" });
    }
    memoryStore.writeIntroSeen(true);
    setChipsOn(false);
    go("coach");
  }

  async function runGhost(input: string, total: number, signal: AbortSignal) {
    setScriptLock(true);
    let built = "";
    textRef.current = "";
    statesRef.current = {};
    setText("");
    setStates({});
    for (let i = 0; i < input.length; i += 1) {
      if (signal.aborted) return;
      const ch = input.charAt(i);
      built += ch;
      applyText(built, built.length, "script");
      await sleep(characterDelay(ch, input.length, total, Math.random), signal);
    }
    if (!signal.aborted) setScriptLock(false);
  }

  function skip() {
    ghostAbort.current?.abort();
    setScriptLock(false);
    setTypingDone(false);
    fillSnapshot(paramsRef.current.variant);
  }

  function replay() {
    ghostAbort.current?.abort();
    invalidate();
    memoryStore.writeIntroSeen(false);
    introFinished.current = false;
    setAboutOpen(false);
    setLearnedOpen(false);
    setPopover(null);
    setReviewOpen(false);
    setChipsOn(false);
    setCoach(null);
    setTypingDone(false);
    setContact(meeting.contact);
    setMessages([{ id: "in", from: "them", text: meeting.incoming }]);
    setScenario("meeting");
    go("typing");
    const controller = new AbortController();
    ghostAbort.current = controller;
    void runGhost(meeting.input, INTRO_MS, controller.signal).then(() => {
      if (!controller.signal.aborted) setTypingDone(true);
    });
  }

  function playChip(id: string) {
    const scenario = getScenario(id);
    if (!scenario) return;
    ghostAbort.current?.abort();
    invalidate();
    setCoach(null);
    go("live");
    setChipsOn(true);
    setContact(scenario.contact);
    setMessages([{ id: "in", from: "them", text: scenario.incoming }]);
    setScenario(id);
    const controller = new AbortController();
    ghostAbort.current = controller;
    void runGhost(scenario.input, CHIP_MS, controller.signal);
  }

  function dismissCoach() {
    setCoach(null);
    if (phaseRef.current === "coach") {
      setChipsOn(true);
      go("live");
    }
  }

  function leaveGate(mode: "demo" | "chat") {
    writeGate();
    skipIntro.current = mode === "chat";
    setShowGate(false);
    setEntered(true);
  }

  function segmentForId(id: string): number | null {
    const draft = splitDraft(textRef.current, caretRef.current);
    const index = draft.tokens.findIndex((token) => token.id === id);
    return index === -1 ? null : segmentOf(segmentTokens(draft.tokens), index);
  }

  function expandWord(id: string) {
    const segment = segmentForId(id);
    if (segment === null) return;
    setManualSegment(segment);
    if (statesRef.current[id]?.ambiguous) setFocusId(id);
  }

  function nextToCheck() {
    const draft = splitDraft(textRef.current, caretRef.current);
    const ids = draft.tokens.filter((token) => statesRef.current[token.id]?.ambiguous).map((token) => token.id);
    if (ids.length === 0) return;
    const start = lastCheckRef.current ? ids.indexOf(lastCheckRef.current) + 1 : 0;
    const id = ids[start % ids.length] ?? ids[0];
    if (!id) return;
    lastCheckRef.current = id;
    setManualSegment(segmentForId(id));
    setFocusId(id);
  }

  const openDraftWord = useCallback((id: string, anchor: HTMLElement) => {
    setPopover({ id, where: "draft", anchor });
  }, []);

  const clearFocus = useCallback(() => setFocusId(null), []);

  const closePopover = useCallback(() => setPopover(null), []);

  function setVariant(variant: Variant) {
    const url = new URL(window.location.href);
    url.searchParams.set("v", variant);
    window.history.replaceState(null, "", url);
    const next = { ...paramsRef.current, variant };
    paramsRef.current = next;
    setParams(next);
  }

  useLayoutEffect(() => {
    const parsed = parseParams(window.location.search);
    if (parsed.reset) {
      memoryStore.write({});
      memoryStore.writeIntroSeen(false);
      clearGate();
    }
    paramsRef.current = parsed;
    setParams(parsed);
    const skip = !parsed.intro || readGate();
    setShowGate(!skip);
    setEntered(skip);
    setReady(true);
    const query = window.matchMedia("(max-width: 760px)");
    const apply = () => setNarrow(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!ready || !entered) return;
    setChipsOn(true);
    go("live");
    memoryStore.writeIntroSeen(true);
    // Intro runs once after params are read from the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, entered]);

  useEffect(() => {
    if (phase !== "typing" || !typingDone || introFinished.current) return;
    const variant = paramsRef.current.variant;
    const mainWord = Object.values(statesRef.current).find((word) => word.token.core === "main");
    if (!mainWord || mainWord.status !== "settled") return;
    if (variant === "c") {
      const split = splitDraft(textRef.current, textRef.current.length);
      const readyWords = split.tokens.every((token) => {
        const word = statesRef.current[token.id];
        return word && word.status !== "pending";
      });
      if (!readyWords) return;
      introFinished.current = true;
      commitSend();
      setCoach({ kind: "bubble", text: copy.coach1, core: "main" });
      memoryStore.writeIntroSeen(true);
      go("coach");
      return;
    }
    introFinished.current = true;
    setCoach(variant === "b" ? { kind: "send", text: copy.coachB } : { kind: "word", text: copy.coach1, core: "main" });
    memoryStore.writeIntroSeen(true);
    go("coach");
    // commitSend is stable enough for this one-shot intro step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, typingDone, states]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (popover) {
        setPopover(null);
        return;
      }
      if (reviewOpen) {
        setReviewOpen(false);
        return;
      }
      if (learnedOpen) {
        setLearnedOpen(false);
        setAboutOpen(true);
        return;
      }
      if (aboutOpen) {
        setAboutOpen(false);
        return;
      }
      if (coach) dismissCoach();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popover, reviewOpen, learnedOpen, aboutOpen, coach]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const split = splitDraft(text, caret);
  const scenario = scenarioId ? getScenario(scenarioId) : undefined;
  const replacements = scenario?.spokenReplacements ?? {};
  const native = composeDraft(split, states, "native", {});
  const spoken = composeDraft(split, states, "spoken", replacements);
  const columns = split.tokens.map((token) => {
    const word = states[token.id];
    if (!word) return { word: null, typing: token.raw };
    return { word, typing: null };
  });
  const segments = segmentTokens(split.tokens);
  const segmented = view === "native" && split.tokens.length > FULL_LIMIT;
  const autoSegment = segmentOf(segments, split.caretIndex >= 0 ? split.caretIndex : split.tokens.length - 1);
  const activeSegment =
    segmented && manualSegment !== null && manualSegment < segments.length ? manualSegment : autoSegment;
  const toCheck =
    params.variant === "a" ? split.tokens.filter((token) => states[token.id]?.ambiguous).map((token) => token.id) : [];
  const reviewWords = reviewIds.flatMap((id) => {
    const word = states[id];
    return word ? [word] : [];
  });
  const popoverWord = popover
    ? popover.where === "draft"
      ? states[popover.id]
      : messages.find((bubble) => bubble.id === popover.bubbleId)?.words?.find((word) => word.token.id === popover.id)
    : undefined;

  return {
    params,
    showGate,
    narrow,
    contact,
    messages,
    text,
    view,
    scenario,
    scenarios: getScenarios(),
    phase,
    coach,
    chipsOn,
    scriptLock,
    flashId,
    popover,
    popoverWord,
    reviewOpen,
    reviewWords,
    aboutOpen,
    learnedOpen,
    compare,
    remembered,
    live,
    memory: memoryTick >= 0 ? memoryStore.read() : ({} as MemoryMap),
    columns,
    spoken,
    canSend: splitDraft(text, caret).tokens.length > 0 && !scriptLock && phase !== "typing",
    audioMatches: scenario ? matchesExpected(native, scenario.expectedNative) : false,
    showAmbiguous: params.variant === "a",
    setView,
    applyText,
    setCaret: (next: number) => {
      caretRef.current = next;
      setCaret(next);
    },
    send: () => send(false),
    confirmReview: () => {
      setReviewOpen(false);
      commitSend();
    },
    closeReview: () => setReviewOpen(false),
    choose,
    retry,
    skip,
    replay,
    playChip,
    dismissCoach,
    setVariant,
    leaveGate,
    openAbout: () => setAboutOpen(true),
    closeAbout: () => setAboutOpen(false),
    openLearned: () => {
      setAboutOpen(false);
      setLearnedOpen(true);
    },
    closeLearned: () => {
      setLearnedOpen(false);
      setAboutOpen(true);
    },
    setCompare,
    forgetWord: (core: string) => {
      memoryStore.write(forgetCore(memoryStore.read(), core));
      setMemoryTick((tick) => tick + 1);
    },
    forgetAll: () => {
      memoryStore.write({});
      setMemoryTick((tick) => tick + 1);
    },
    segments,
    segmented,
    activeSegment,
    toCheck,
    focusId,
    expandWord,
    nextToCheck,
    clearFocus,
    openDraftWord,
    openBubbleWord: (bubbleId: string, id: string, anchor: HTMLElement) =>
      setPopover({ id, where: "bubble", bubbleId, anchor }),
    closePopover,
  };
}
