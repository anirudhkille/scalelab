import { useMemo } from "react";
import { Navigate, useParams } from "react-router";

import {
  challengeFor,
  customChallengeToChallenge,
  selectCustomChallenges,
  useCustomChallengeStore,
} from "@/features/challenges";

import { WorkspaceEditor } from "../components/workspace-editor";

export function WorkspacePage() {
  const { id = "unknown" } = useParams();
  const customChallenges = useCustomChallengeStore(selectCustomChallenges);
  const challenge = useMemo(() => {
    const builtIn = challengeFor(id);

    if (builtIn) {
      return builtIn;
    }

    const custom = customChallenges.find((item) => item.id === id);
    return custom ? customChallengeToChallenge(custom) : null;
  }, [customChallenges, id]);

  if (!challenge) {
    return <Navigate to="/" replace />;
  }

  return <WorkspaceEditor key={challenge.id} challenge={challenge} />;
}
