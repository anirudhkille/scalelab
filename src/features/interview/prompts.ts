import type { Architecture } from "@/features/architecture";

import {
  BASE_PROMPTS,
  CONDITIONAL_PROMPTS,
  FAILURE_PROMPT,
  type PromptSignals,
  type TradeoffPrompt,
} from "./prompt-catalog";

export type { TradeoffPrompt } from "./prompt-catalog";

function readSignals(architecture: Architecture): PromptSignals {
  const databaseNode = architecture.nodes.find((node) => node.params.kind === "database");
  const loadBalancerNode = architecture.nodes.find((node) => node.params.kind === "loadBalancer");
  const appServerNode = architecture.nodes.find((node) => node.params.kind === "appServer");

  return {
    kinds: new Set(architecture.nodes.map((node) => node.params.kind)),
    regions: new Set(architecture.nodes.map((node) => node.region)),
    database: databaseNode?.params.kind === "database" ? databaseNode.params : undefined,
    loadBalancer:
      loadBalancerNode?.params.kind === "loadBalancer" ? loadBalancerNode.params : undefined,
    appServer: appServerNode?.params.kind === "appServer" ? appServerNode.params : undefined,
  };
}

function collectConditionalPrompts(signals: PromptSignals): TradeoffPrompt[] {
  const collected: TradeoffPrompt[] = [];

  for (const entry of CONDITIONAL_PROMPTS) {
    if (entry.matches(signals, collected.length)) {
      collected.push(entry.prompt);
    }
  }

  return collected;
}

export function buildTradeoffPrompts(architecture: Architecture): readonly TradeoffPrompt[] {
  const conditional = collectConditionalPrompts(readSignals(architecture));

  return [...BASE_PROMPTS, ...conditional.slice(0, 4), FAILURE_PROMPT];
}
