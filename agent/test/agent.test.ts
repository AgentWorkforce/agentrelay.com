import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import {
  AGENT_CARD_FILE,
  DEFAULT_WORKER_MODEL,
  EC2_USER_DATA_ENCODED_LIMIT,
  HOT_UPDATE_LANE_FILES,
  ISSUE_WATCH_FILE,
  OPTIONAL_KIT_FILES,
  STEWARDSHIP_FILE,
  fileReader,
  hostBoundaryPolicy,
  hostRolePolicy,
  leadHarness,
  userDataBase64,
} from "@agentworkforce/layered-agent";
import agent from "../agent.config.ts";

const read = fileReader(fileURLToPath(new URL("..", import.meta.url)));
const ACCOUNT = "500268966557";

test("user data: under EC2 limit with no secret values", () => {
  const encoded = userDataBase64(agent, read);
  assert.ok(encoded.length < EC2_USER_DATA_ENCODED_LIMIT - 500, `user data is ${encoded.length} bytes encoded`);
  const script = gunzipSync(Buffer.from(encoded, "base64")).toString("utf8");
  const optional: readonly string[] = [...OPTIONAL_KIT_FILES, ...HOT_UPDATE_LANE_FILES];
  for (const f of agent.files) {
    const shipped = script.includes(`cat > /opt/agent-host/${f.name} <<'`);
    assert.equal(shipped, !(f.source === "generated" || optional.includes(f.name)), f.name);
  }
  assert.doesNotMatch(script, /sk-ant-|ghp_|ghs_|gho_|BEGIN [A-Z ]*PRIVATE KEY/);
});

test("product config: Fable lead, t3.medium 80 GiB, workers, stewardship on agentrelay.com only, A2A card", () => {
  assert.equal(agent.input.name, "product");
  assert.equal(agent.input.repo, "AgentWorkforce/agentrelay.com");
  assert.equal(agent.input.arch, "x64");
  assert.equal(agent.input.instanceType, "t3.medium");
  assert.equal(agent.input.rootVolumeGiB, 80);
  assert.equal(agent.input.lead, undefined);
  assert.deepEqual(leadHarness(agent.input), { harness: "claude", model: "claude-fable-5-2", serviceTier: "fast" });
  assert.deepEqual(agent.input.repos, ["AgentWorkforce/agentrelay.com", "AgentWorkforce/infra"]);
  assert.deepEqual(agent.input.stewardship, { repos: ["AgentWorkforce/agentrelay.com"] });
  assert.deepEqual(agent.input.workers, { maxConcurrent: 3 });
  assert.match(agent.envFile, new RegExp(`^WORKERS_MODEL=${DEFAULT_WORKER_MODEL}$`, "m"));
  assert.ok(agent.generated[AGENT_CARD_FILE]);
  assert.ok(agent.generated[STEWARDSHIP_FILE]);
  assert.ok(agent.generated[ISSUE_WATCH_FILE]);
});

test("IAM: reads only kit parameters and product sessions token", async () => {
  const { defineLayeredAgent } = await import("@agentworkforce/layered-agent");
  const a = defineLayeredAgent({ ...agent.input, accountId: ACCOUNT });
  const roleReads = hostRolePolicy(a, ACCOUNT).Statement.filter((s) => s.Action.includes("ssm:GetParameter") && s.Sid !== "ReadNetworkIds").flatMap((s) => [s.Resource].flat()).sort();
  const boundaryReads = hostBoundaryPolicy(a, ACCOUNT).Statement.filter((s) => s.Action.includes("ssm:GetParameter") && s.Sid !== "ReadNetworkIds").flatMap((s) => [s.Resource].flat()).sort();
  const expected = [
    `arn:aws:ssm:us-west-2:${ACCOUNT}:parameter/relaycast-agent-host/dev/anthropic-api-key`,
    `arn:aws:ssm:us-west-2:${ACCOUNT}:parameter/relaycast-agent-host/dev/nango-secret-key`,
    `arn:aws:ssm:us-west-2:${ACCOUNT}:parameter/relaycast-agent-host/dev/relay-sessions-token-product`,
  ].sort();
  assert.deepEqual(roleReads, expected);
  assert.deepEqual(boundaryReads, expected);
});

test("both relays: production messaging stays off until explicitly lifted (lift-required is set explicitly)", () => {
  // Regression for #387: removing or omitting productionMessaging must fail here, even though the kit's
  // default for a both-relays host is also lift-required. The explicit setting is the reviewed policy.
  assert.equal(agent.input.relaySessions?.profile, "staging");
  assert.equal(agent.input.relaySessions?.alsoProduction, true);
  assert.equal(agent.input.relaySessions?.productionMessaging, "lift-required");
  assert.match(agent.envFile, /^RELAY_ALSO_PRODUCTION=1$/m);
  assert.match(agent.envFile, /^RELAY_PRODUCTION_MESSAGING=lift-required$/m);
  assert.doesNotMatch(agent.envFile, /^RELAY_PRODUCTION_MESSAGING=(?!lift-required$).*/m);
});
