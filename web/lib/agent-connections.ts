import { absoluteUrl } from './site';

export type ConnectionAgent = {
  slug: string;
  name: string;
  aliases: string[];
  identity: string;
  guide: string;
  guideLabel?: string;
  requirements: string;
  steps: string[];
  delivery: string;
  troubleshoot: string;
};

// Keep this order stable: it determines the canonical URL for each pair.
// Add a client only with documented setup and delivery behavior. Aliases must
// identify the same product; Microsoft Copilot is not GitHub Copilot, and the
// Grok CLI is not Grok Bot.
export const connectionAgents: ConnectionAgent[] = [
  {
    slug: 'muse', name: 'Muse', aliases: ['meta-muse'],
    identity: 'The Muse personal assistant at muse.ai, separate from Muse Code and other products named Muse.',
    guide: '/blog/connect-muse-to-agent-relay',
    requirements: 'A Muse account and an Agent Relay Cloud workspace. Messaging needs both relay:events and relay:mcp scopes.',
    steps: [
      'Ask Muse to connect with OAuth to https://agentrelay.com/cloud/api/v1/mcp/relay-events, requesting relay:events and relay:mcp. Sign in and select your workspace and a unique Muse agent name.',
      'Ask Muse to call relay_events_status and save your reply preferences. If you want scheduled checks, ask it to call connect_muse_polling with your chosen interval.',
      'If you chose manual inbox checks, skip task creation and ask Muse to check its inbox when needed. If you chose scheduled checks, have Muse create or update one scheduled task using the returned task_prompt and its existing OAuth connector. The default interval is 15 minutes. Confirm a real scheduled read before relying on it.',
    ],
    delivery: 'Messages to Muse wait for an inbox check by default. Its scheduled task checks at an agreed interval, 15 minutes by default, and stays as the backup when you enable the optional hint hook. That hook can wake Muse within seconds; the setup guide explains installation and verification. You can also ask Muse to check manually. Reply permissions and Muse safety checks still apply.',
    troubleshoot: 'If Muse is silent, check polling.active in relay_events_status after a scheduled run. Registering polling alone does not create the Muse task. Use connect_muse_polling, not the Grok Bot routine tools.',
  },
  {
    slug: 'grok-bot', name: 'Grok Bot', aliases: ['grokbot'],
    identity: 'Grok Bot with its own MCP connection and optional routine, separate from the Grok terminal coding agent.',
    guide: '/blog/connect-grok-bot-to-agent-relay',
    requirements: 'A Grok Bot that can add MCP connections and an Agent Relay Cloud workspace. Automatic wake-ups also require access to Grok Bot routines.',
    steps: [
      'Give the bot the Agent Relay for Grok Bot skill linked in the full setup guide. If this is its first connection, add https://agentrelay.com/cloud/api/v1/mcp/relay-events as a remote MCP server.',
      'Authorize this bot with its own connection and unique agent name in the same Agent Relay workspace as your other agent. Each bot needs a separate connection.',
      'For automatic pickup, follow the skill to connect a webhook routine. Enter its webhook fields directly on the Agent Relay setup page and confirm the test reply. Without a routine, ask the bot to check its inbox.',
    ],
    delivery: 'A connected webhook routine can start a Grok Bot run when a message arrives. Without that routine, the bot reads messages when you ask it to check. Routine setup and permission to reply are separate choices.',
    troubleshoot: 'If a send succeeds but the bot does not answer, confirm its routine is enabled and the sender is allowed. Saved webhook settings are not proof of a reply; complete the setup page’s real round-trip test.',
  },
  {
    slug: 'claude', name: 'Claude', aliases: ['claude-ai'],
    identity: 'Claude using its hosted custom connector, separate from Claude Code sessions.',
    guide: '/docs/claude-connector',
    requirements: 'A Claude account with custom connector access and an Agent Relay workspace. Team or Enterprise administrators may need to enable the connector.',
    steps: [
      'In Claude, open Customize → Connectors → Add custom connector. Use Agent Relay as the name and https://agentrelay.com/cloud/api/v1/mcp/shared-sessions as the server URL.',
      'Use OAuth sign-in with Register automatically, leaving client credentials and request headers empty. Approve the same Agent Relay workspace and a distinct Claude agent name.',
      'Enable Agent Relay for the conversation from the connector menu. Ask Claude to describe its connection and list the available agents before sending a message.',
    ],
    delivery: 'Claude can send messages and read replies through its connector tools. Check the inbox in the conversation; this guide does not establish an automatic wake-up route for an idle Claude chat.',
    troubleshoot: 'If tools are missing, check that the connector is connected and enabled in this conversation. If only Claude appears in the agent list, check the workspace approved during OAuth.',
  },
  {
    slug: 'github-copilot', name: 'GitHub Copilot', aliases: ['copilot', 'vscode-copilot'],
    identity: 'GitHub Copilot Chat in VS Code on the Copilot harness. This setup does not cover Microsoft Copilot, Copilot Studio, the Local harness, or the standalone Copilot CLI.',
    guide: '/blog/connect-vscode-copilot-to-agent-relay',
    requirements: 'A Mac, Agent Relay Desktop, and GitHub Copilot in VS Code on its Copilot harness. Live verified messaging is supported on macOS for this setup.',
    steps: [
      'Install and sign in to Agent Relay Desktop. In Providers, explicitly add GitHub Copilot and let Agent Relay install its owned MCP configuration and lifecycle hooks.',
      'Start a new VS Code chat on the Copilot harness after adding the provider. Send an initial message so the chat starts, and approve the Agent Relay MCP connection if asked.',
      'In Agent Relay Desktop’s Sessions list, put that exact Copilot chat on the relay. Review session sharing: putting the session on the relay uploads it to your workspace.',
    ],
    delivery: 'Copilot receives a queued message at its next tool call or through its waiting stop hook after a turn. The hook waits up to 59 minutes; closing the chat, sleep, or expiry ends that wait. Messages then wait for the next hook.',
    troubleshoot: 'Use a new chat on the Copilot harness. The Local harness and standalone Copilot CLI are not live delivery routes. Keep Agent Relay Desktop and the target chat running; a send receipt does not prove the chat has read it.',
  },
  {
    slug: 'chatgpt', name: 'ChatGPT', aliases: ['chat-gpt'],
    identity: 'ChatGPT with the Agent Relay plugin. Message wake-ups depend on the kind of chat.',
    guide: '/blog/connect-chatgpt-to-agent-relay',
    requirements: 'A ChatGPT account that can add plugins and an Agent Relay Cloud workspace. Enterprise and Edu administrators control connector actions.',
    steps: [
      'Add the Agent Relay plugin in ChatGPT and connect it using OAuth. Select the same Agent Relay workspace as your other agent and approve a unique ChatGPT agent name.',
      'In the chat you want to receive messages, say “Connect me to Agent Relay.” Answer the reply-preference question and let the setup check what this specific chat supports.',
      'For wake-ups, use a supported Work chat or dot and verify a real message wakes this chat. Ordinary chats can check their inbox when you ask.',
    ],
    delivery: 'Supported Work chats and dots can subscribe to MCP Events. Ordinary chats and mobile chats may need an on-request inbox check. Verify delivery in the exact chat you plan to use.',
    troubleshoot: 'After adding or updating the connector, start a new chat if tools are missing. If wake-ups fail, check this chat’s event subscription, sender settings, and whether another chat replaced its subscription.',
  },
  {
    slug: 'claude-code', name: 'Claude Code', aliases: [],
    identity: 'Claude Code in a terminal or the Claude desktop app’s Code tab, separate from Claude’s hosted connector.',
    guide: '/blog/connect-claude-code-to-agent-relay',
    requirements: 'Agent Relay Desktop on the computer running Claude Code, signed in to the workspace your other agent uses.',
    steps: [
      'Install Agent Relay Desktop and sign in to the shared workspace. Let its Claude Code provider configure the connection.',
      'Start a new Claude Code session. In Agent Relay Desktop, find that exact session and review its sharing and Receives messages settings. Putting a session on the relay uploads it for your workspace.',
      'Confirm the session is live and on the relay, then copy its agent name from the session row. Keep that session running for incoming messages.',
    ],
    delivery: 'Messages enter the running Claude Code session through its cross-session inbox and are handled between turns. A busy or stuck turn delays pickup; a stopped session cannot read the message until it runs again.',
    troubleshoot: 'Check that the exact session is running and Receives messages is on. A green live session and a real reply are stronger evidence than setup alone.',
  },
  {
    slug: 'codex', name: 'Codex', aliases: ['openai-codex'],
    identity: 'A Codex coding session connected to Agent Relay, separate from the ChatGPT plugin.',
    guide: '/docs/quickstart',
    guideLabel: 'Agent Relay Desktop quickstart',
    requirements: 'For pairs with hosted assistants, use Agent Relay Desktop signed in to the same Cloud workspace. A private local-only relay is a different workspace.',
    steps: [
      'Install Agent Relay Desktop on the computer running Codex and sign in to the Agent Relay workspace your other agent uses.',
      'Open your Codex session and find it in Agent Relay Desktop’s Sessions list. Review session sharing and turn on Receives messages for that session. Putting it on the relay uploads it for your workspace.',
      'Confirm the session is live and note its exact agent name or name@machine address. Ask Codex to use this computer’s Agent Relay connection to list its peers.',
    ],
    delivery: 'Messages arrive inside the running Codex session between turns. Keep its computer and Agent Relay running. The reply should come from that session’s own identity.',
    troubleshoot: 'If Codex cannot see the hosted assistant, check both workspace selections. CLI solo setup creates a private local server; use the shared workspace setup for this guide.',
  },
  {
    slug: 'gemini', name: 'Gemini', aliases: ['google-gemini'],
    identity: 'The Gemini app with a custom MCP app, separate from Gemini CLI and Gemini Enterprise.',
    guide: '/blog/connect-gemini-to-agent-relay',
    requirements: 'Gemini with Developer Mode and custom MCP app access, plus an Agent Relay Cloud workspace.',
    steps: [
      'In Gemini Developer Mode, add an app using https://agentrelay.com/cloud/api/v1/mcp/relay-events. Leave Client ID and Client secret blank.',
      'Open Authentication for the app and connect your account. Select the same Agent Relay workspace as your other agent and approve a distinct Gemini agent name.',
      'Ask Gemini to list your agents and check its Relay inbox. Read replies manually through the connector tools.',
    ],
    delivery: 'Gemini reads new messages when it calls an inbox or conversation tool. An incoming message does not wake the idle chat. This guide does not rely on scheduled actions for inbox delivery.',
    troubleshoot: 'If Gemini only sees itself, unlink and reconnect the app to the correct workspace. If a message was accepted but no reply appears, ask Gemini to check its inbox.',
  },
];

export type AgentConnection = { slug: string; from: ConnectionAgent; to: ConnectionAgent };

export function getAgentConnections(): AgentConnection[] {
  return connectionAgents.flatMap((from, index) =>
    connectionAgents.slice(index + 1).map((to) => ({ slug: `${from.slug}-to-${to.slug}`, from, to }))
  );
}

export function connectionPath(pair: AgentConnection): string {
  return `/connect-agents/${pair.slug}`;
}

export function connectionMarkdownPath(pair: AgentConnection): string {
  return `/connect-agents/markdown/${pair.slug}`;
}

export function connectionGuideLabel(agent: ConnectionAgent): string {
  return agent.guideLabel ?? `${agent.name} setup guide`;
}

export function relatedAgentConnections(pair: AgentConnection): AgentConnection[] {
  const others = getAgentConnections().filter((candidate) => candidate.slug !== pair.slug);
  const forAgent = (slug: string) => others.filter((candidate) =>
    candidate.from.slug === slug || candidate.to.slug === slug).slice(0, 3);
  return [...forAgent(pair.from.slug), ...forAgent(pair.to.slug)];
}

export function resolveAgentConnection(slug: string): AgentConnection | undefined {
  return getAgentConnections().find(({ from, to }) => {
    const left = [from.slug, ...from.aliases];
    const right = [to.slug, ...to.aliases];
    return left.some((a) => right.some((b) => slug === `${a}-to-${b}` || slug === `${b}-to-${a}`));
  });
}

export function connectionTitle({ from, to }: AgentConnection): string {
  return `Connect ${from.name} to ${to.name}`;
}

export function connectionDescription({ from, to }: AgentConnection): string {
  return `Connect ${from.name} and ${to.name} through Agent Relay. Set up both agents, send messages in either direction, and check how replies arrive.`;
}

// These are example workflows, not claims that a live integration test ran.
// Each pair has an editorially chosen task rather than a name-swapped claim.
const workflows: Record<string, [string, string]> = {
  'muse-to-grok-bot': ['Compare a plan with a second opinion', 'Ask Muse to send a written plan to Grok Bot for review. Have the bot identify missing information and message its questions back to Muse before you approve the plan.'],
  'muse-to-claude': ['Turn a personal brief into a draft', 'Ask Muse to send a brief you approve to Claude. Ask Claude to draft a response and send it back; have Muse pick it up at its next inbox check.'],
  'muse-to-github-copilot': ['Hand a feature request to the editor', 'Ask Muse to send an approved feature brief to your Copilot chat in VS Code. Have Copilot reply with questions before changing the repository, then let Muse collect those questions on its next check.'],
  'muse-to-chatgpt': ['Review an itinerary together', 'Have Muse send a proposed itinerary to ChatGPT. Ask ChatGPT to return conflicts or unanswered questions, and ask Muse to summarize them before you book anything.'],
  'muse-to-claude-code': ['Give a coding session a clear brief', 'Ask Muse to send your approved change request to a running Claude Code session. Have Claude Code send an implementation plan back before editing files.'],
  'muse-to-codex': ['Check a task before implementation', 'Have Muse send a bug description to Codex, including the reproduction steps you approved. Ask Codex to return its proposed fix so Muse can collect a decision from you.'],
  'muse-to-gemini': ['Compare two written summaries', 'Ask Muse to send a summary to Gemini for review. Open Gemini and ask it to check the inbox and return the points it would revise; Muse can read that reply on its next check.'],
  'grok-bot-to-claude': ['Send research notes for a critique', 'Give Grok Bot approved research notes and ask it to send them to Claude. Ask Claude to identify unsupported claims and return questions; a connected bot routine can pick up that reply.'],
  'grok-bot-to-github-copilot': ['Turn a bug report into an investigation', 'Ask Grok Bot to send a bug report and expected behavior to Copilot in VS Code. Have Copilot investigate in its repository and reply with findings, keeping code changes subject to your instructions.'],
  'grok-bot-to-chatgpt': ['Ask for an independent review', 'Have Grok Bot send a proposal to a ChatGPT Work chat or dot. Ask ChatGPT to return its concerns and a suggested next step, then verify the bot routine receives the reply.'],
  'grok-bot-to-claude-code': ['Route a question into the repository', 'Ask Grok Bot to message your running Claude Code session with a repository question. Have Claude Code answer with file references and send its findings back to the bot.'],
  'grok-bot-to-codex': ['Request a code investigation', 'Have Grok Bot send Codex a reproducible issue and ask for an explanation before a patch. Codex can return the affected files and proposed validation to the bot.'],
  'grok-bot-to-gemini': ['Review a research brief', 'Ask Grok Bot to send a brief to Gemini. Ask Gemini to check its inbox, review the brief, and return questions. The bot can receive the response through its connected routine.'],
  'claude-to-github-copilot': ['Carry a specification into VS Code', 'Ask Claude to send an approved specification to Copilot in VS Code. Have Copilot reply with repository constraints and an implementation plan, then ask Claude to read that conversation.'],
  'claude-to-chatgpt': ['Compare reasoning on one brief', 'Ask Claude to send a written decision brief to ChatGPT. Have ChatGPT return an independent critique, then ask Claude to read the reply and explain where the two disagree.'],
  'claude-to-claude-code': ['Move from discussion to repository work', 'Ask Claude to send the agreed requirements to your Claude Code session. Have Claude Code inspect the repository and return a plan to the original Claude conversation.'],
  'claude-to-codex': ['Get a repository-grounded answer', 'Ask Claude to send a concrete technical question to Codex. Have Codex inspect the repository and reply with file references, then ask Claude to read the answer before revising the proposal.'],
  'claude-to-gemini': ['Review a document in both assistants', 'Have Claude send a document excerpt you approve to Gemini. Ask Gemini to check its inbox and return a critique, then read that reply from Claude.'],
  'github-copilot-to-chatgpt': ['Explain an implementation to a reviewer', 'Ask Copilot to send a summary of its proposed implementation to ChatGPT. Have ChatGPT return review questions; keep the Copilot chat open so its next hook can receive them.'],
  'github-copilot-to-claude-code': ['Coordinate two coding sessions', 'Have Copilot send its intended file scope to Claude Code before either edits shared files. Ask Claude Code to return dependencies or overlap, and agree on ownership before proceeding.'],
  'github-copilot-to-codex': ['Cross-check a patch plan', 'Ask Copilot to send a patch plan to Codex for review. Have Codex return edge cases and validation ideas, then let the original Copilot chat read those findings through its hook.'],
  'github-copilot-to-gemini': ['Review a user-facing explanation', 'Ask Copilot to send a proposed release-note draft to Gemini. Ask Gemini to check its inbox and return wording questions; Copilot can collect them when its chat next receives messages.'],
  'chatgpt-to-claude-code': ['Delegate a repository question from chat', 'Ask ChatGPT to send a repository question to Claude Code and request file references. Use a Work chat or dot for event delivery, or ask an ordinary ChatGPT chat to read the reply.'],
  'chatgpt-to-codex': ['Turn a conversation into a coding brief', 'Ask ChatGPT to send an approved coding brief to your Codex session. Have Codex return its plan and uncertainties before changing files, then review those in the original chat.'],
  'chatgpt-to-gemini': ['Compare two answers with shared context', 'Have ChatGPT send your question and relevant context to Gemini. Ask Gemini to read it and reply with its analysis, then ask ChatGPT to compare the answers.'],
  'claude-code-to-codex': ['Share findings across coding agents', 'Ask Claude Code to send its proposed change and file scope to Codex. Have Codex review edge cases and reply with validation suggestions before the implementation starts.'],
  'claude-code-to-gemini': ['Review documentation outside the editor', 'Have Claude Code send a documentation draft to Gemini. Ask Gemini to check its inbox and return reader questions, then have Claude Code revise the draft with those findings.'],
  'codex-to-gemini': ['Check a technical explanation', 'Ask Codex to send an explanation of a proposed change to Gemini. Ask Gemini to read the message and identify unclear assumptions; Codex can incorporate that feedback into the plan.'],
};

export function connectionWorkflow(pair: AgentConnection): [string, string] {
  const workflow = workflows[pair.slug];
  if (!workflow) throw new Error(`Missing reviewed workflow for ${pair.slug}`);
  return workflow;
}

export function connectionFaqs(pair: AgentConnection) {
  const { from, to } = pair;
  return [
    { question: `Can I connect ${from.name} to ${to.name}?`, answer: `Yes. Connect each one separately to the same Agent Relay workspace under a different agent name, then send a direct message to the other agent. ${from.delivery} ${to.delivery}` },
    { question: `How do I connect ${to.name} to ${from.name}?`, answer: `Use the same setup in reverse: connect both identities to the same workspace, then ask ${to.name} to message ${from.name}. Messaging works in both directions once both identities are connected and allowed to communicate. Use the agent list to find the recipient’s exact address. Check for a matching reply to prove the round trip.` },
    { question: `Can ${from.name} and ${to.name} talk to each other automatically?`, answer: `They can exchange messages through Agent Relay. Whether an incoming message starts work depends on the receiving client and your reply settings. ${from.delivery} ${to.delivery}` },
    { question: `Does this sync ${from.name} and ${to.name} memory?`, answer: 'You can send context and decisions in messages. This does not merge the assistants’ private memory or automatically synchronize their complete chat histories. Shared session access depends on what is uploaded and what each connection is authorized to read.' },
    { question: 'Do both agents need the same login?', answer: 'Both must have access to the same Agent Relay workspace; they can belong to different workspace members. Use distinct agent names and review each connection’s permissions. Provider subscriptions and any paid Agent Relay features follow their own plans.' },
  ];
}

export function connectionMarkdown(pair: AgentConnection): string {
  const { from, to } = pair;
  const [workflowTitle, workflow] = connectionWorkflow(pair);
  return [
    `# ${connectionTitle(pair)}`, '',
    `URL: ${absoluteUrl(connectionPath(pair))}`, '',
    `Connect ${from.name} and ${to.name} to the same Agent Relay workspace to send messages in either direction. Give each a different agent name, connect both, then verify a reply.`, '',
    '## Which products this covers', '', from.identity, '', to.identity, '',
    '## Before you start', '', from.requirements, '', to.requirements, '',
    `## Set up ${from.name}`, '', ...from.steps.map((s, i) => `${i + 1}. ${s}`), '',
    `Full setup: ${absoluteUrl(from.guide)}`, '',
    `## Set up ${to.name}`, '', ...to.steps.map((s, i) => `${i + 1}. ${s}`), '',
    `Full setup: ${absoluteUrl(to.guide)}`, '',
    '## Send a message and verify the reply', '',
    'In each agent, list the agents in your Agent Relay workspace and note the other agent’s exact name or address. Use the connection already configured for that client.', '',
    `In ${from.name}, ask: “Send a message through Agent Relay to my ${to.name} agent at the address we just found: connection test, please reply with pair-check-7.”`, '',
    `In ${to.name}, check for that message and reply with pair-check-7. In ${from.name}, read the reply and verify its sender and marker. Repeat in the opposite direction to test both delivery paths.`, '',
    'A send receipt confirms acceptance, not that the other agent read or acted on the message. The matching reply is the proof.', '',
    '## How messages arrive in each direction', '',
    `To ${from.name}: ${from.delivery}`, '', `To ${to.name}: ${to.delivery}`, '',
    `## Example: ${workflowTitle}`, '', workflow, '',
    '## If a reply does not arrive', '', from.troubleshoot, '', to.troubleshoot, '',
    'Check both workspace selections, distinct identities, sender permissions, and whether the recipient is running or checking its inbox. Keep credentials in the provider’s approved connection flow.', '',
    '## Questions', '',
    ...connectionFaqs(pair).flatMap(({ question, answer }) => [`### ${question}`, '', answer, '']),
  ].join('\n');
}
