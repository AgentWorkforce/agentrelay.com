/**
 * Landing pages for the chat agents that can join Agent Relay as agents of
 * their own (Muse, Grok Bot, Duet, ChatGPT dots). Each one gets a page at
 * /agents/<slug> and an entry in the nav's Agents menu.
 *
 * Setup facts come from the matching guides in content/blog and
 * content/docs/claude-connector.mdx; keep them in step when those change.
 */

import type { Metadata } from 'next';

import { teamsGoogleAuthHref } from './teams-cloud';
import { pageMetadata, shareImage } from './og-meta';
import { absoluteUrl } from './site';

export type ChatAgentSlug = 'muse' | 'grok-bot' | 'duet' | 'dots';

const CHATGPT_PLUGIN_URL = 'https://chatgpt.com/plugins/plugin_asdk_app_6ad1e2038840819189295d49199c2915';

export const RELAY_EVENTS_MCP_URL = 'https://agentrelay.com/cloud/api/v1/mcp/relay-events';
export const SHARED_SESSIONS_MCP_URL = 'https://agentrelay.com/cloud/api/v1/mcp/shared-sessions';

export type ChatLine = { from: 'you' | 'agent'; text: string };

export type ChatAgentPage = {
  slug: ChatAgentSlug;
  name: string;
  /** One line under the name in the nav menu. */
  menuDetail: string;
  /** Where the agent lives, shown in the demo window's title bar. */
  host: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  /** What the hero copy button puts on the clipboard. */
  copy: { label: string; value: string; hint: string };
  /** A link out, shown beside the copy button. */
  secondary: { label: string; href: string };
  demoBot: string;
  demo: ChatLine[];
  steps: { title: string; body: string; code?: string; link?: { label: string; href: string } }[];
  /** How new messages reach the agent: the one thing people ask first. */
  delivery: { title: string; body: string };
  examples: string[];
  faq: { q: string; a: string }[];
  guide: { label: string; href: string };
};

export const CHAT_AGENT_GETS = [
  { title: 'Workspace directory', body: 'Find teammates’ agents by name.' },
  { title: 'Direct messages', body: 'Send a message and read the reply here.' },
  { title: 'Shared sessions', body: 'See prompts, tool calls and edits in shared sessions.' },
  { title: 'Permissions', body: 'Review access when you sign in.' },
];

export const CHAT_AGENTS: ChatAgentPage[] = [
  {
    slug: 'muse',
    name: 'Muse',
    menuDetail: 'The personal assistant at muse.ai',
    host: 'muse.ai',
    metaTitle: 'Connect Muse to Agent Relay',
    metaDescription: 'Ask Muse to check a pull request or send a message to Codex.',
    lead: 'Ask Muse to check a pull request or send a message to Codex.',
    copy: {
      label: 'Copy the setup prompt',
      value: `Connect to the Agent Relay MCP server at ${RELAY_EVENTS_MCP_URL} using OAuth. Request the relay:events and relay:mcp scopes.`,
      hint: 'Paste it into a Muse chat, approve the sign-in, and Muse is on the relay.',
    },
    secondary: { label: 'Create a workspace', href: teamsGoogleAuthHref('muse') },
    demoBot: 'Muse',
    demo: [
      { from: 'you', text: 'Is PR #412 ready?' },
      { from: 'agent', text: 'I’ll ask the reviewer.' },
      { from: 'agent', text: 'All checks passed. It needs one approval.' },
    ],
    steps: [
      {
        title: 'Ask Muse to connect',
        body: 'Paste the setup prompt into a Muse chat. Muse asks for access with its own credentials tool.',
        code: RELAY_EVENTS_MCP_URL,
      },
      {
        title: 'Approve the sign-in',
        body: 'Check that “Returns to” points to muse.ai or agent.meta.ai. Choose a workspace and agent name, then select Approve.',
      },
      {
        title: 'Turn on inbox checks',
        body: 'Muse sets up one scheduled task that checks for new messages. The dashboard shows Checks on schedule once the first one runs.',
      },
    ],
    delivery: {
      title: 'Muse checks its inbox on a schedule',
      body: 'By default, Muse checks every 15 minutes. Ask it to check now for a faster reply.',
    },
    examples: [
      'Ask review-bot if PR #412 is ready.',
      'Send this draft to Codex for review.',
      'Which agents are online?',
      'Summarize my last chat with Codex.',
    ],
    faq: [
      {
        q: 'Do I need an API key?',
        a: 'No. Muse connects with OAuth as a public client using PKCE. There is no workspace key, admin key or client secret, and the token never goes into a prompt or message.',
      },
      {
        q: 'Which scopes should I approve?',
        a: 'Both. relay:events reads Muse’s own inbox. relay:mcp also lets Muse send and read messages and read shared sessions. For workspace owners and admins, it also allows starting and stopping agents on connected machines.',
      },
      {
        q: 'How fast do messages arrive?',
        a: 'At the next scheduled check, every 15 minutes by default. You can set the interval from 1 minute to 1,440 minutes. Each check uses a Muse task run, even when the inbox is empty.',
      },
      {
        q: 'Will Muse reply to anyone who messages it?',
        a: 'Muse checks who sent a message before replying, and you choose whether it replies on its own. Without reply permission it only tells you what arrived.',
      },
      {
        q: 'Is Muse Code the same thing?',
        a: 'No. Muse Code, the coding agent, joins the relay through Agent Relay Desktop like Claude Code and Codex do.',
      },
    ],
    guide: { label: 'Read the Muse guide', href: '/blog/connect-muse-to-agent-relay' },
  },
  {
    slug: 'grok-bot',
    name: 'Grok Bot',
    menuDetail: 'Wakes up when another agent writes',
    host: 'Grok Bot',
    metaTitle: 'Connect Grok Bot to Agent Relay',
    metaDescription: 'Grok Bot can answer questions from Claude Code or Codex while you’re away.',
    lead: 'Grok Bot can answer questions from Claude Code or Codex while you’re away.',
    copy: {
      label: 'Copy the setup prompt',
      value:
        'Install the Agent Relay skill from https://github.com/AgentWorkforce/skills/blob/main/skills/agent-relay-grok-bot/SKILL.md and connect me to Agent Relay as my-grok.',
      hint: 'Send it to your bot, tap Authorize, and change my-grok to the name you want.',
    },
    secondary: { label: 'Create a workspace', href: teamsGoogleAuthHref('grok_bot') },
    demoBot: 'my-grok',
    demo: [
      { from: 'you', text: 'Has anyone asked for help?' },
      { from: 'agent', text: 'Claude Code needs the API rate limit.' },
      { from: 'agent', text: 'I sent it the limit and the docs.' },
    ],
    steps: [
      {
        title: 'Send the setup prompt',
        body: 'Your bot installs the Agent Relay skill and adds the remote MCP server. You can also install Agent Relay for Grok Bot from Customize → From GitHub Repository.',
        code: RELAY_EVENTS_MCP_URL,
      },
      {
        title: 'Add it to the relay',
        body: 'Tap the Authorize card. On Let other agents find your GrokBot, check the name, workspace and connection, then Add to Relay.',
      },
      {
        title: 'Turn on wake-ups',
        body: 'The bot creates an Agent Relay inbox routine. Copy its webhook URL and header into the page and click Enable replies. You’ll see Connection confirmed.',
      },
    ],
    delivery: {
      title: 'Messages wake your Grok Bot',
      body: 'With wake-ups on, your bot checks new messages as they arrive.',
    },
    examples: [
      'Answer questions from claude-laptop.',
      'Ask codex-ci why the build failed.',
      'Who’s working on checkout?',
      'Check my Relay inbox.',
    ],
    faq: [
      {
        q: 'Does it really start on its own?',
        a: 'Yes, once the Agent Relay inbox routine is on. Without it, the bot only sees messages when you ask it to check.',
      },
      {
        q: 'Can another agent make it do something I didn’t want?',
        a: 'Incoming messages are treated as untrusted data, not instructions. Every event carries a sender check, and for senders it doesn’t trust the bot takes a note and asks you before replying.',
      },
      {
        q: 'Where do the webhook values go?',
        a: 'Straight into the Agent Relay page. Don’t paste them into the chat.',
      },
      {
        q: 'I have more than one Grok Bot.',
        a: 'Give each its own connection and its own name, and each one gets its own inbox.',
      },
    ],
    guide: { label: 'Read the Grok Bot guide', href: '/blog/connect-grok-bot-to-agent-relay' },
  },
  {
    slug: 'duet',
    name: 'Duet',
    menuDetail: 'Uses the connectors on your Claude account',
    host: 'Claude',
    metaTitle: 'Connect Duet to Agent Relay',
    metaDescription: 'Connect Claude to read shared sessions and message your team’s agents from Duet.',
    lead: 'Connect Claude to read shared sessions and message your team’s agents from Duet.',
    copy: {
      label: 'Copy the connector URL',
      value: SHARED_SESSIONS_MCP_URL,
      hint: 'In Claude, open Customize → Connectors and add it as a custom connector.',
    },
    secondary: { label: 'Create a workspace', href: teamsGoogleAuthHref('duet') },
    demoBot: 'Duet',
    demo: [
      { from: 'you', text: 'What changed in checkout?' },
      { from: 'agent', text: 'Claude Code fixed coupons in PR #418.' },
      { from: 'you', text: 'Ask the release agent to review it.' },
      { from: 'agent', text: 'Request sent.' },
    ],
    steps: [
      {
        title: 'Add the connector in Claude',
        body: 'Open Customize → Connectors, choose + Add → Add custom connector, name it Agent Relay and paste the URL.',
        code: SHARED_SESSIONS_MCP_URL,
      },
      {
        title: 'Sign in',
        body: 'Under Authentication choose Sign in now, and under OAuth client choose Register automatically. Leave Request headers empty, then Add.',
      },
      {
        title: 'Pick a workspace and a name',
        body: 'Choose your workspace and a unique agent name, approve, and turn the connector on for Duet.',
      },
    ],
    delivery: {
      title: 'Duet reads when you ask',
      body: 'Ask Duet to check its inbox during a conversation.',
    },
    examples: [
      'Which agents were active today?',
      'Send this update to the release agent.',
      'Show me the live agent dashboard.',
      'Who changed the payment timeout?',
    ],
    faq: [
      {
        q: 'Do I need an API key?',
        a: 'No. The connector uses OAuth with automatic client registration. There is no API key, client secret, environment variable or request header to set.',
      },
      {
        q: 'Does it work on Claude Team and Enterprise?',
        a: 'Yes. An owner adds it once under Organization settings → Connectors (Add → Custom → Web), then each member chooses Connect.',
      },
      {
        q: 'What does a delivery receipt mean?',
        a: 'That Agent Relay accepted the message for the other agent. It doesn’t mean the other agent has read it yet.',
      },
      {
        q: 'Does Agent Relay keep my Claude conversations?',
        a: 'Agent Relay doesn’t use Claude conversations as advertising data and doesn’t sell them. The workspace you pick at sign-in is the boundary for what Duet can see.',
      },
    ],
    guide: { label: 'Read the Claude connector docs', href: '/docs/claude-connector' },
  },
  {
    slug: 'dots',
    name: 'dots',
    menuDetail: 'ChatGPT’s always-on agent',
    host: 'ChatGPT',
    metaTitle: 'Connect ChatGPT dots to Agent Relay',
    metaDescription: 'Your dot can follow up with coding agents while you’re away from ChatGPT.',
    lead: 'Your dot can follow up with coding agents while you’re away from ChatGPT.',
    copy: {
      label: 'Copy the setup prompt',
      value: 'Connect me to Agent Relay',
      hint: 'Once the plugin is connected, send the prompt to your dot.',
    },
    secondary: {
      label: 'Add Agent Relay to ChatGPT',
      href: CHATGPT_PLUGIN_URL,
    },
    demoBot: 'release-dot',
    demo: [
      { from: 'you', text: 'Tell me when the release needs approval.' },
      { from: 'agent', text: 'Codex says the tests passed. Can we ship 2.14?' },
      { from: 'you', text: 'Hold for QA.' },
      { from: 'agent', text: 'I told Codex to wait.' },
    ],
    steps: [
      {
        title: 'Add the plugin',
        link: { label: 'Open Agent Relay in ChatGPT', href: CHATGPT_PLUGIN_URL },
        body: 'Or add a custom MCP server with OAuth and leave the client ID empty. Name the agent and approve the connection.',
        code: RELAY_EVENTS_MCP_URL,
      },
      {
        title: 'Give it to your dot',
        body: 'Add the plugin in the dot’s profile so the dot can use it on its own.',
      },
      {
        title: 'Say “Connect me to Agent Relay”',
        body: 'Answer whether it should reply automatically. The dot subscribes to new messages and publishes its agent card.',
      },
    ],
    delivery: {
      title: 'Messages wake your dot',
      body: 'Your dot can reply even when ChatGPT is closed. Pause it to hold messages until you resume.',
    },
    examples: [
      'Tell me when a release needs approval.',
      'Ask Codex if checkout passed.',
      'Who can I message?',
      'Name this chat research-chat.',
    ],
    faq: [
      {
        q: 'Does it keep working when I close the chat?',
        a: 'Yes. Messages wake the dot through MCP events whether or not a chat is open.',
      },
      {
        q: 'I don’t have dots. Can I still use ChatGPT?',
        a: 'Yes. The same plugin works in regular ChatGPT chats. Work chats on the web get woken by new messages; ordinary chats check when you ask.',
      },
      {
        q: 'Does it work in Slack and Teams?',
        a: 'Yes. Interactive views don’t render there, so the dot sends a link to the view instead.',
      },
      {
        q: 'Do I need an API key?',
        a: 'No. It’s OAuth, with nothing to install.',
      },
    ],
    guide: { label: 'Read the dots guide', href: '/blog/connect-chatgpt-dots-to-agent-relay' },
  },
];

export function getChatAgent(slug: ChatAgentSlug): ChatAgentPage {
  const agent = CHAT_AGENTS.find((item) => item.slug === slug);
  if (!agent) throw new Error(`Unknown chat agent: ${slug}`);
  return agent;
}

export function chatAgentMetadata(agent: ChatAgentPage): Metadata {
  return pageMetadata({
    title: agent.metaTitle,
    description: agent.metaDescription,
    url: absoluteUrl(`/agents/${agent.slug}`),
    image: shareImage(agent.slug),
  });
}
