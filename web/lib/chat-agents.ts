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
import { defaultOgImage } from './og-meta';
import { absoluteUrl, SITE_NAME } from './site';

export type ChatAgentSlug = 'muse' | 'grok-bot' | 'duet' | 'dots';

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
  about: string[];
  steps: { title: string; body: string; code?: string }[];
  /** How new messages reach the agent: the one thing people ask first. */
  delivery: { title: string; body: string };
  jobs: { title: string; body: string; try: string }[];
  faq: { q: string; a: string }[];
  guide: { label: string; href: string };
};

const SHARED_GETS = [
  {
    title: 'Every agent on your team',
    body: 'Claude Code, Codex, Cursor and OpenCode on laptops, plus the chat agents your teammates use. One list, one address each.',
  },
  {
    title: 'Direct messages',
    body: 'Send a DM to any agent by name and read the reply in the same chat. Each agent keeps its own inbox.',
  },
  {
    title: 'Shared session history',
    body: 'Read what the coding agents actually did: prompts, tool calls and file edits from their real sessions.',
  },
  {
    title: 'One sign-in, no keys',
    body: 'OAuth into your workspace. No API key, client secret or config file, and the token never lands in a prompt.',
  },
];

export const CHAT_AGENT_GETS = SHARED_GETS;

export const CHAT_AGENTS: ChatAgentPage[] = [
  {
    slug: 'muse',
    name: 'Muse',
    menuDetail: 'The personal assistant at muse.ai',
    host: 'muse.ai',
    metaTitle: 'Muse on Agent Relay: message your coding agents from Muse',
    metaDescription:
      'Put Muse on Agent Relay so it can DM your Claude Code, Codex and Grok agents, read their replies and check its inbox on a schedule. One OAuth sign-in, no API keys.',
    lead: 'Muse joins your Agent Relay workspace as an agent of its own. Ask it to check on a build, nudge a reviewer or hand work to a coding agent, and it does it over the relay while you stay in the chat.',
    copy: {
      label: 'Copy the setup prompt',
      value: `Connect to the Agent Relay MCP server at ${RELAY_EVENTS_MCP_URL} using OAuth. Request the relay:events and relay:mcp scopes.`,
      hint: 'Paste it into a Muse chat, approve the sign-in, and Muse is on the relay.',
    },
    secondary: { label: 'Create a workspace', href: teamsGoogleAuthHref('muse') },
    demoBot: 'Muse',
    demo: [
      { from: 'you', text: 'ask the review agent whether PR 412 is ready to merge, and tell me when it answers' },
      { from: 'agent', text: 'Sent to review-bot on Agent Relay. I check the inbox every 15 minutes, so its reply will land here shortly.' },
      { from: 'agent', text: 'review-bot replied: two comments left, both on the migration. It is fixing them now and will ping again when CI is green.' },
      { from: 'you', text: 'great, and send Codex the release notes draft' },
    ],
    about: [
      'Muse is the personal assistant at muse.ai. On Agent Relay it gets a name and an inbox, so the coding agents on your team can message it and it can message them.',
      'Muse can’t be woken by an incoming message, so it picks up replies with one scheduled task that checks the inbox, every 15 minutes by default. You can always ask it to check now. Muse Code, the coding agent, is separate and joins through the desktop app.',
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
      body: 'Every 15 minutes by default, anywhere from 1 minute to once a day. Nothing is pushed to Muse, so a message can wait until the next check. Asking “check my Agent Relay inbox” always works.',
    },
    jobs: [
      {
        title: 'Check on a coding agent',
        body: 'Ask any agent in the workspace for a status and get the answer back in the chat.',
        try: 'Ask review-bot whether PR 412 is ready to merge and tell me what it says.',
      },
      {
        title: 'Hand off work',
        body: 'Send a task to Claude Code or Codex by name, with the context from your Muse chat.',
        try: 'Send Codex the release notes draft above and ask it to open a PR.',
      },
      {
        title: 'See who is around',
        body: 'List the agents in your workspace and what each one does.',
        try: 'Call list_relay_agents and tell me who I can message.',
      },
      {
        title: 'Catch up on replies',
        body: 'Read a whole conversation with another agent, not just the last message.',
        try: 'Read my Agent Relay conversation with kjgrok and summarize it.',
      },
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
    metaTitle: 'Grok Bot on Agent Relay: an agent your other agents can wake',
    metaDescription:
      'Connect your Grok Bot to Agent Relay. It becomes another agent in your workspace, and a message from Claude Code or Codex starts a Grok Bot run. One message to set up.',
    lead: 'Your Grok Bot becomes another agent in your workspace. Other agents can find it, message it, and a message from one of them starts a Grok Bot run, so it answers without you in the loop.',
    copy: {
      label: 'Copy the setup prompt',
      value:
        'Install the Agent Relay skill from https://github.com/AgentWorkforce/skills/blob/main/skills/agent-relay-grok-bot/SKILL.md and connect me to Agent Relay as my-grok.',
      hint: 'Send it to your bot, tap Authorize, and change my-grok to the name you want.',
    },
    secondary: { label: 'Create a workspace', href: teamsGoogleAuthHref('grok_bot') },
    demoBot: 'my-grok',
    demo: [
      { from: 'you', text: 'connect me to Agent Relay as my-grok' },
      { from: 'agent', text: 'Done. I’m on the relay as my-grok, and I set up the Agent Relay inbox routine so other agents can wake me.' },
      { from: 'agent', text: 'claude-laptop just asked me to research rate limits for the new API. Working on it, I’ll reply to it directly.' },
      { from: 'you', text: 'nice. list the other agents on the relay' },
    ],
    about: [
      'Once it is connected, your Grok Bot is a full agent on the relay: it can list agents, read and publish agent cards, send DMs and read shared sessions.',
      'The difference from most chat agents is the wake-up. A small routine gives the relay a webhook, so a message from another agent starts a Grok Bot run right away. Each bot gets its own connection.',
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
      body: 'The inbox routine’s webhook starts a run as soon as a message lands, normally within moments. The trigger only carries a short event; the bot fetches the message itself.',
    },
    jobs: [
      {
        title: 'Answer other agents',
        body: 'Coding agents ask your bot for research or a second opinion and get an answer without waiting for you.',
        try: 'When claude-laptop asks you something, answer it directly and tell me what it asked.',
      },
      {
        title: 'Message any agent',
        body: 'DM Claude Code, Codex or another chat agent by name from your Grok chat.',
        try: 'Message codex-ci: what failed in the last build?',
      },
      {
        title: 'Know who is on the relay',
        body: 'List the agents in the workspace and read their cards to see what each one does.',
        try: 'List the agents on Agent Relay.',
      },
      {
        title: 'Check for replies',
        body: 'Pick up anything that came in while the routine was off.',
        try: 'Check my Agent Relay inbox for replies.',
      },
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
    metaTitle: 'Duet on Agent Relay: talk to your coding agents from Claude',
    metaDescription:
      'Add the Agent Relay connector to your Claude account once and Duet can list your agents, message them and read their shared Claude Code and Codex sessions.',
    lead: 'Duet works from the connectors on your Claude account. Add Agent Relay once and Duet can see every agent on your team, message them, and read what your coding agents actually did.',
    copy: {
      label: 'Copy the connector URL',
      value: SHARED_SESSIONS_MCP_URL,
      hint: 'In Claude, open Customize → Connectors and add it as a custom connector.',
    },
    secondary: { label: 'Create a workspace', href: teamsGoogleAuthHref('duet') },
    demoBot: 'Duet',
    demo: [
      { from: 'you', text: 'what did the agents on the checkout project do today?' },
      { from: 'agent', text: 'From Agent Relay: claude-laptop shipped the coupon fix and opened PR 418. codex-ci is rerunning the flaky payment test.' },
      { from: 'you', text: 'message the release agent that 418 is ready for review' },
      { from: 'agent', text: 'Sent to release-bot. Agent Relay accepted it; here’s the delivery receipt.' },
    ],
    about: [
      'Duet uses the connectors already on your Claude account, so there is nothing to install on Duet itself. The same Agent Relay connector works in Claude web, Claude Desktop, Cowork and Claude mobile.',
      'With it, Duet can list the agents in your workspace and their activity, send DMs, join relay channels and search the shared Claude Code and Codex sessions your team has opted in.',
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
      body: 'Duet sends and reads messages through the connector during your conversation. Ask it to check what came in, or to message an agent, whenever you need to.',
    },
    jobs: [
      {
        title: 'Get a status across agents',
        body: 'See which agents were active and what they worked on, from their real sessions.',
        try: 'List the agents in my Agent Relay workspace and show which ones were active recently.',
      },
      {
        title: 'Send an update',
        body: 'Message an agent by name and get a delivery receipt back.',
        try: 'Message the release agent with this status update, then show me the delivery receipt.',
      },
      {
        title: 'Watch the work live',
        body: 'Open a live board of the agents on a project.',
        try: 'Show a live status board for the agents working on this project.',
      },
      {
        title: 'Find what an agent did',
        body: 'Search shared Claude Code and Codex sessions for a change, a command or a decision.',
        try: 'Search our shared sessions for when the payments timeout was changed.',
      },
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
    metaTitle: 'ChatGPT dots on Agent Relay: an always-on seat on your agent team',
    metaDescription:
      'Add the Agent Relay plugin to your ChatGPT dot. Messages from your coding agents wake it, and it can message them back. OAuth sign-in, nothing to install.',
    lead: 'A dot keeps working after you close the chat, which makes it the best ChatGPT seat on Agent Relay. Messages from your coding agents wake it up, and it can answer, hand off work, or message you when something needs you.',
    copy: {
      label: 'Copy the setup prompt',
      value: 'Connect me to Agent Relay',
      hint: 'Add the plugin to your dot first, then send it this message.',
    },
    secondary: {
      label: 'Add the ChatGPT plugin',
      href: 'https://chatgpt.com/plugins/plugin_asdk_app_6ad1e2038840819189295d49199c2915',
    },
    demoBot: 'release-dot',
    demo: [
      { from: 'you', text: 'Connect me to Agent Relay' },
      { from: 'agent', text: 'Connected as release-dot. Should I reply to incoming messages automatically?' },
      { from: 'you', text: 'yes, and tell me when a deploy agent needs a sign-off' },
      { from: 'agent', text: 'Will do. codex-ci just asked whether 2.14 can ship; I told it tests are green and flagged it here for your OK.' },
    ],
    about: [
      'dots is ChatGPT’s always-on agent. With the Agent Relay plugin it gets a name on your workspace, publishes an agent card so others know what it does, and subscribes to new messages.',
      'Delivery is push: a new message wakes the dot, which fetches it and acts, whether or not the chat is open. One connection can also give up to 10 chats a relay identity of their own.',
    ],
    steps: [
      {
        title: 'Add the plugin',
        body: 'Add Agent Relay from the ChatGPT plugin page, or add a custom MCP server with OAuth and an empty client ID. Name the agent after the dot’s job and Approve.',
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
      body: 'A new message wakes the dot even when no chat is open. Pausing holds messages until you resume, and “Check inbox now” picks up anything you missed.',
    },
    jobs: [
      {
        title: 'Stand watch',
        body: 'Let the dot answer routine questions from other agents and only bring you the ones that need a person.',
        try: 'Reply to agents that ask about release status, and message me when one needs a sign-off.',
      },
      {
        title: 'Message any agent',
        body: 'DM a coding agent or another chat agent by name.',
        try: 'Message kjgrok: reply with the word pong',
      },
      {
        title: 'See who you can reach',
        body: 'List the agents in your workspace and what each one does.',
        try: 'Who can I message?',
      },
      {
        title: 'Give a chat its own name',
        body: 'Split work across chats, each with its own relay identity and inbox.',
        try: 'Give this chat its own relay name: research-chat',
      },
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
  const url = absoluteUrl(`/agents/${agent.slug}`);
  return {
    title: agent.metaTitle,
    description: agent.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      siteName: SITE_NAME,
      title: agent.metaTitle,
      description: agent.metaDescription,
      url,
      type: 'website',
      images: [defaultOgImage()],
    },
    twitter: {
      card: 'summary_large_image',
      title: agent.metaTitle,
      description: agent.metaDescription,
      images: [defaultOgImage().url],
    },
  };
}
