import { useCallback, useEffect, useMemo } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";

import { type Architecture } from "@/features/architecture";
import {
  challengeFor,
  estimateLoad,
  starterArchitectureFor,
  type Challenge,
} from "@/features/challenges";
import { useAttemptStore } from "@/features/progress";
import { PageMeta } from "@/shared/seo";

import { InterviewAttemptBanner } from "../components/interview-attempt-banner";
import { InterviewQuestionList } from "../components/interview-question-list";
import { InterviewSessionAside } from "../components/interview-session-aside";
import { InterviewSessionHeader } from "../components/interview-session-header";
import { buildTradeoffPrompts } from "../prompts";
import { INTERVIEW_DURATION_SEC } from "../schema";
import { useInterviewStore } from "../store/interview-store";
import { useInterviewClock } from "../use-interview-clock";

const NO_ANSWERS: Readonly<Record<string, string>> = {};
const NO_REVEALED: readonly string[] = [];

function savedDesignFor(challenge: Challenge, design: Architecture | undefined): Architecture {
  return design ?? challenge.starterArchitecture ?? starterArchitectureFor(challenge.id);
}

export function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const challenge = id ? challengeFor(id) : null;

  if (!challenge) {
    return <Navigate to="/interview" replace />;
  }

  return <InterviewSessionView key={challenge.id} challenge={challenge} />;
}

function InterviewSessionView({ challenge }: { readonly challenge: Challenge }) {
  const session = useInterviewStore((state) => state.sessions[String(challenge.id)]);
  const startSession = useInterviewStore((state) => state.startSession);
  const resetSession = useInterviewStore((state) => state.resetSession);
  const setAnswer = useInterviewStore((state) => state.setAnswer);
  const revealNotes = useInterviewStore((state) => state.revealNotes);
  const completeSession = useInterviewStore((state) => state.completeSession);
  const savedDesign = useAttemptStore((state) => state.designs[challenge.id]);
  const architecture = useMemo(
    () => savedDesignFor(challenge, savedDesign),
    [challenge, savedDesign],
  );
  const prompts = useMemo(() => buildTradeoffPrompts(architecture), [architecture]);
  const clock = useInterviewClock(session);
  const completed = session?.completedAt !== undefined;

  useEffect(() => {
    if (session) {
      return;
    }

    startSession(challenge.id, INTERVIEW_DURATION_SEC, Date.now());
  }, [challenge.id, session, startSession]);

  useEffect(() => {
    if (!session || completed || !clock.expired) {
      return;
    }

    completeSession(challenge.id, Date.now());
  }, [challenge.id, clock.expired, completeSession, completed, session]);

  const answeredCount = prompts.filter(
    (prompt) => (session?.answers[prompt.id] ?? "").trim().length > 0,
  ).length;
  const locked = completed || clock.expired;
  const requirements = challenge.requirements;
  const estimate = estimateLoad({
    users: requirements.targetUsers,
    requestsPerUserPerSec: requirements.requestsPerUserPerSec,
    peakToAverageRatio: 3,
    readRatio: requirements.readRatio,
    responseSizeKb: 2,
    recordSizeKb: 1,
  });
  const remainingRatio = session
    ? Math.max(0, Math.min(1, clock.remainingSec / session.durationSec))
    : 1;

  const handleNewAttempt = useCallback(() => {
    resetSession(challenge.id);
    startSession(challenge.id, INTERVIEW_DURATION_SEC, Date.now());
  }, [challenge.id, resetSession, startSession]);

  const handleFinish = useCallback(() => {
    completeSession(challenge.id, Date.now());
  }, [challenge.id, completeSession]);

  const handleAnswerChange = useCallback(
    (promptId: string, answer: string) => {
      setAnswer(challenge.id, promptId, answer);
    },
    [challenge.id, setAnswer],
  );

  const handleReveal = useCallback(
    (promptId: string) => {
      revealNotes(challenge.id, promptId);
    },
    [challenge.id, revealNotes],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <PageMeta
        title={`${challenge.title} interview — ScaleLab`}
        description="A timed system design interview drill with capacity estimates, tradeoff questions, and model answer notes."
        path={`/interview/${challenge.id}`}
      />

      <Link
        to="/interview"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        All interviews
      </Link>

      <InterviewSessionHeader
        title={challenge.title}
        session={session}
        completed={completed}
        expired={clock.expired}
        remainingSec={clock.remainingSec}
        remainingRatio={remainingRatio}
      />

      <InterviewAttemptBanner
        completed={completed}
        expired={clock.expired}
        answeredCount={answeredCount}
        promptCount={prompts.length}
        onNewAttempt={handleNewAttempt}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <InterviewQuestionList
          prompts={prompts}
          answers={session?.answers ?? NO_ANSWERS}
          revealed={session?.revealed ?? NO_REVEALED}
          completed={completed}
          locked={locked}
          answeredCount={answeredCount}
          onAnswerChange={handleAnswerChange}
          onReveal={handleReveal}
          onFinish={handleFinish}
        />

        <InterviewSessionAside
          challengeId={challenge.id}
          architecture={architecture}
          requirements={requirements}
          peakQps={estimate.peakQps}
        />
      </div>
    </div>
  );
}
