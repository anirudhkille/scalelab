export { EstimatorDialog } from "./components/estimator-dialog";
export { LoadLabDialog } from "./components/load-lab-dialog";
export { RequirementsSheet } from "./components/requirements-sheet";
export { difficultyLabel } from "./difficulty";
export { CHALLENGES, challengeFor, challengeOrFallback } from "./data/catalog";
export { defaultLoadModifiersFor, runConfigFor, runConfigForChallenge } from "./data/run-configs";
export { referenceArchitectureFor, starterArchitectureFor } from "./data/starter-designs";
export { estimateLoad } from "./estimate";
export { customChallengeToChallenge } from "./custom";
export { CustomChallengePage } from "./pages/custom-challenge-page";
export { HubPage } from "./pages/hub-page";

export { selectCustomChallenges, useCustomChallengeStore } from "./store/custom-challenge-store";
export {
  DEFAULT_LOAD_MODIFIERS,
  asChallengeId,
  challengeIdSchema,
  failureEventSchema,
  type Challenge,
  type ChallengeId,
  type ChallengeRequirements,
  type ChallengeRunConfig,
  type FailureEvent,
  type LoadModifiers,
  type LoadStage,
} from "./schema";
