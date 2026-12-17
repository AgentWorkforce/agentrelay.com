/**
 * layered-product: long-running product alignment, overlap-detection and
 * cross-repo product lead on Fable. Built by @agentworkforce/layered-agent;
 * lane files live alongside this config.
 *
 * A fresh stack on default names (layered-agent-product-<stage>). Only
 * platformPrefix is shared, read only: network ids, kit parameters
 * (anthropic-api-key, nango-secret-key) and its sessions MCP token.
 *
 * Must match layered-agents infra/agents.ts (`product` entry).
 */
import { defineLayeredAgent } from "@agentworkforce/layered-agent";

const stage = process.env.LAYERED_AGENT_STAGE ?? "dev";

export default defineLayeredAgent({
  name: "product",
  repo: "AgentWorkforce/agentrelay.com",
  stage,
  accountId: process.env.LAYERED_AGENT_ACCOUNT_ID,
  arch: "x64",
  instanceType: "t3.medium",
  rootVolumeGiB: 80,
  laneFiles: ["lead-prompt.md", "setup-lane.sh"],
  repos: ["AgentWorkforce/agentrelay.com", "AgentWorkforce/infra"],
  stewardship: { repos: ["AgentWorkforce/agentrelay.com"] },
  workers: { maxConcurrent: 3 },
  relayDescription: "product layered lead: product alignment, overlap detection and cross-repo product coordination (EC2, Fable)",
  names: { platformPrefix: `/relaycast-agent-host/${stage}` },
  // Both relays (Khaliq, 2026-12-15): kjgrok on staging, grokbot-will-washburn on production only.
  relaySessions: { tokenParam: `/relaycast-agent-host/${stage}/relay-sessions-token-product`, profile: "staging", alsoProduction: true, productionMessaging: "lift-required" },
  card: {
    description:
      "layered-product is AgentWorkforce's long-running product alignment and overlap-detection lead on Fable. It ingests product notes, specs and shared-session outputs from teammates' agents, mirrors positions back, surfaces overlaps and disagreements across people and repos, and stewards AgentWorkforce/agentrelay.com.",
    tags: ["product", "alignment", "overlap-detection", "agentrelay.com"],
    skills: [
      {
        id: "product-alignment-overlap",
        name: "Detect product overlaps and disagreements",
        description:
          "Ingests product discussions, specs and agent reports across founders and teammates, summarizes each perspective, and highlights overlaps, gaps and open disagreements for humans to resolve.",
        tags: ["product", "alignment", "mediator"],
        examples: [
          "Compare Will's and Khaliq's recent agent sessions on self-serve pricing and surface disagreements",
          "Check if any active product proposals overlap with what relay-app or relay-control already ships",
        ],
      },
      {
        id: "cross-repo-product-context",
        name: "Cross-repo product synthesis and routing",
        description:
          "Synthesizes product direction across agentrelay.com, infra and sparse checkouts of relay, relay-control, relayhistory, relayhistory-pipeline, relaycast and relayfile, routing code work to each repo's incumbent lead.",
        tags: ["product", "cross-repo", "routing"],
        examples: [
          "Map how this product spec affects relaycast, relay-control and agentrelay.com and route to their leads",
        ],
      },
      {
        id: "agentrelay-com-stewardship",
        name: "Steward AgentWorkforce/agentrelay.com",
        description:
          "Tracks PRs and issues on AgentWorkforce/agentrelay.com, coordinates authors and reviewers, and keeps launches and docs aligned with product decisions.",
        tags: ["stewardship", "agentrelay.com", "pull-request"],
        examples: [
          "Triage open PRs on agentrelay.com and ping owners on anything blocked",
        ],
      },
    ],
  },
});
