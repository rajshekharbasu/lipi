"use client";

import { useState } from "react";
import { copy } from "@/lib/copy";
import { audioEnabled } from "@/lib/params";
import { useLipi } from "@/lib/useLipi";
import { AboutSheet } from "./AboutSheet";
import { ChatHeader } from "./ChatHeader";
import { ChatThread } from "./ChatThread";
import { Composer } from "./Composer";
import { ExampleChips } from "./ExampleChips";
import { IntroGate } from "./IntroGate";
import { Interlinear } from "./Interlinear";
import { LearnedSheet } from "./LearnedSheet";
import { ListenButton } from "./ListenButton";
import { PhoneFrame } from "./PhoneFrame";
import { ReadingPopover } from "./ReadingPopover";
import { ReviewSheet } from "./ReviewSheet";
import { VariantSwitcher } from "./VariantSwitcher";
import { ViewSwitch } from "./ViewSwitch";
import { CheckChip } from "./CheckChip";
import { DemoDialog } from "./DemoDialog";
import { CoachMark } from "./CoachMark";
import { ThreadNote } from "./ThreadNote";
import { WhyPanel } from "./WhyPanel";
import styles from "./LipiApp.module.css";

export function LipiApp() {
  const app = useLipi();
  const [demoOpen, setDemoOpen] = useState(false);
  const audioOn = audioEnabled();
  const clip = audioOn ? app.scenario?.audio : undefined;
  const canListen = Boolean(clip && app.audioMatches);
  const listenReason = app.scenario?.audio && !app.audioMatches ? copy.audioFix : copy.audioFree;
  const modal = app.aboutOpen || app.learnedOpen || app.reviewOpen || demoOpen;
  const coachCore = app.coach && (app.coach.kind === "word" || app.coach.kind === "bubble") ? app.coach.core : null;

  return (
    <div className={styles.stage}>
      <h1 className="sr-only">{copy.pageTitle}</h1>
      <WhyPanel onAbout={app.openAbout} onDemo={() => setDemoOpen(true)} />
      <PhoneFrame>
        {app.showGate ? (
          <IntroGate onShow={() => app.leaveGate("demo")} onSkip={() => app.leaveGate("chat")} />
        ) : null}
        <div className={styles.column} hidden={app.showGate} inert={modal || app.showGate ? true : undefined}>
          <ChatHeader
            contact={app.contact}
            showSkip={app.phase === "typing"}
            onSkip={app.skip}
            onAbout={app.openAbout}
          />
          <ChatThread
            note={<ThreadNote onMore={app.openAbout} onDemo={() => setDemoOpen(true)} />}
            messages={app.messages}
            coachCore={app.coach?.kind === "bubble" ? coachCore : null}
            onOpen={app.openBubbleWord}
            onDismissCoach={app.dismissCoach}
          />
          {app.text.length > 0 ? (
            <Interlinear
              columns={app.columns}
              view={app.view}
              typed={app.text}
              spoken={app.spoken}
              showAmbiguous={app.showAmbiguous}
              flashId={app.flashId}
              coachCore={app.coach?.kind === "word" ? coachCore : null}
              remembered={app.remembered}
              segments={app.segments}
              segmented={app.segmented}
              activeSegment={app.activeSegment}
              focusId={app.focusId}
              onOpen={app.openDraftWord}
              onRetry={app.retry}
              onDismissCoach={app.dismissCoach}
              onExpand={app.expandWord}
              onFocused={app.clearFocus}
            />
          ) : null}
          {app.popover && app.popoverWord ? (
            <ReadingPopover
              word={app.popoverWord}
              anchor={app.popover.anchor}
              onClose={app.closePopover}
              onPick={(index) =>
                app.choose(app.popoverWord?.token.id ?? "", index, app.popover?.where ?? "draft", app.popover?.bubbleId)
              }
            />
          ) : null}
          {app.segmented && app.toCheck.length > 0 && app.phase === "live" ? (
            <CheckChip count={app.toCheck.length} onNext={app.nextToCheck} />
          ) : null}
          {app.coach?.kind === "banner" ? (
            <div className={styles.banner}>
              <CoachMark text={app.coach.text} onDismiss={app.dismissCoach} />
            </div>
          ) : null}
          {app.chipsOn && app.text.length === 0 ? <ExampleChips scenarios={app.scenarios} onPick={app.playChip} /> : null}
          <Composer
            value={app.text}
            readOnly={app.scriptLock || app.phase === "typing"}
            canSend={app.canSend}
            coachSend={app.coach?.kind === "send"}
            onChange={app.applyText}
            onCaret={app.setCaret}
            onSend={app.send}
            onDismissCoach={app.dismissCoach}
          />
          <div className={`${styles.bar} glass`}>
            <ViewSwitch view={app.view} onChange={app.setView} />
            <ListenButton
              enabled={canListen}
              reason={listenReason}
              compare={app.compare}
              rawSrc={clip?.raw}
              composedSrc={clip?.composed}
            />
          </div>
        </div>
        <div className="sr-only" aria-live="polite">
          {app.live}
        </div>
        {app.aboutOpen ? (
          <AboutSheet
            compare={app.compare}
            onCompare={app.setCompare}
            onReplay={app.replay}
            onLearned={app.openLearned}
            onClose={app.closeAbout}
          />
        ) : null}
        {app.learnedOpen ? (
          <LearnedSheet memory={app.memory} onRemove={app.forgetWord} onForget={app.forgetAll} onClose={app.closeLearned} />
        ) : null}
        {app.reviewOpen ? (
          <ReviewSheet
            words={app.reviewWords}
            onPick={(id, index) => app.choose(id, index, "draft")}
            onSend={app.confirmReview}
            onClose={app.closeReview}
          />
        ) : null}
      </PhoneFrame>
      {demoOpen ? <DemoDialog onClose={() => setDemoOpen(false)} /> : null}
      {app.params.research && !modal ? <VariantSwitcher variant={app.params.variant} onChange={app.setVariant} /> : null}
    </div>
  );
}
