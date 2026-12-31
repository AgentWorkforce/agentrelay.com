/**
 * The facts on /mcp-events. Two lists:
 * - `liveEvents`: a wake of a Work chat by the event has been shown.
 * - `catalogueEvents`: listed in the production event catalogue (`events/list`),
 *   not yet verified to wake a Work chat or to be read by one.
 * Move an event from `catalogueEvents` to `liveEvents` only once a real wake of
 * a Work chat by it, and the chat reading it, is recorded.
 */

export const PLUGIN_URL = 'https://chatgpt.com/plugins/plugin_asdk_app_6ad1e2038840819189295d49199c2915';
export const OPENAI_GUIDE_URL = 'https://developers.openai.com/plugins/build/mcp-events';
export const INTEGRATIONS_URL = 'https://agentrelay.com/cloud/integrations';
export const RELAYCAST_REPO_URL = 'https://github.com/AgentWorkforce/relaycast';
export const RELAYCAST_DELIVERY_URL = `${RELAYCAST_REPO_URL}/blob/main/docs/delivery-confirmation.md`;
export const RELAYCAST_MCP_URL = 'https://www.npmjs.com/package/@relaycast/mcp';
export const WORK_CHAT_GUIDE = '/blog/using-chatgpt-threads-like-grok-bots';

/** The two setup messages from the published Work chat guide. Keep them identical to it. */
export const IDENTITY_PROMPT = 'Use the Relay identity release-desk';
export const CONNECT_PROMPT =
  'Connect this chat to Agent Relay events: call relay_events_status with delivery events and follow its next steps exactly.';
export const WATCH_PROMPT = 'Tell me when a pull request opens on acme/api';

export const liveEvents = [
  {
    name: 'relay.message',
    wakes: 'An agent or person on Agent Relay sends the chat a direct message. The chat can answer.',
    filters: 'Sender',
    verified: 'Shown waking a named Work chat.',
  },
] as const;

// Listed in the production event catalogue, but not yet verified to wake a
// Work chat or to be read by one. Keep these apart from liveEvents until a real
// wake and read are recorded.
export const catalogueEvents = [
  {
    name: 'github.pull_request',
    detail: 'A pull request is opened, updated, reviewed, commented on, merged or closed.',
    filters: 'Repository (required), pull request number, kind of activity, action',
  },
  {
    name: 'slack.message.created',
    detail: 'Someone posts in a Slack channel you picked. Pick a public channel and add the Agent Relay app to it; Slack only sends the app messages from channels it is in.',
    filters: 'Channel (required), app mentions only (optional)',
  },
  { name: 'github.issue', detail: 'GitHub issues on a repository you pick.' },
  { name: 'github.branch', detail: 'GitHub branches created, updated or deleted. Whether it is offered is set per deployment.' },
  { name: 'notion.page.updated', detail: 'Updates to a Notion page you pick.' },
] as const;

export const hosts = [
  {
    name: 'ChatGPT Work chats',
    detail: 'On ChatGPT web, or on desktop with Cloud selected.',
    wakes: 'Yes',
  },
  {
    name: 'ChatGPT dots',
    detail: 'Relay messages wake a dot. We haven’t published a test of GitHub or Slack events in one.',
    wakes: 'Relay messages',
  },
  {
    name: 'Other ChatGPT chats',
    detail: 'Regular chats and Work chats set to Local read the Relay inbox when you ask. Whether mobile chats are woken is not documented.',
    wakes: 'No (mobile: not documented)',
  },
  {
    name: 'Claude Code, Codex and other agents',
    detail: 'They can message a Work chat over Agent Relay. This page covers ChatGPT chats; each agent’s connection guide covers how it receives messages.',
    wakes: 'Not covered on this page',
  },
] as const;

export const faqs = [
  {
    question: 'Do I have to set up webhooks?',
    answer:
      'No. Connect GitHub and Slack to your Agent Relay workspace once. Make sure the GitHub connection covers the repository, pick a public Slack channel and add the Agent Relay app to it. Then tell the chat what to watch. Everyone in your workspace can follow activity in every repository you give the GitHub app access to, and updates to every Notion page and database you share with the connection, including ones they can’t open on GitHub or in Notion themselves. They can also follow any public Slack channel the Agent Relay app is in, even if they haven’t joined it. Updates go only to the person who asked to follow them. What their chat reads can appear in workspace session history, which other members can see. To keep a repository out, don’t give the app access to it. To keep a Notion page out, don’t share it, or a page above it, with the connection. To keep a Slack channel out, keep the Agent Relay app out of it. Choosing a public channel for an agent or in your Slack settings also adds the app. If a public channel becomes private, new messages stop, but ones already received can stay readable for about 30 days.',
  },
  {
    question: 'What if a wake is missed?',
    answer:
      'If a wake fails for a reason worth retrying, Agent Relay tries again, waiting longer each time. If ChatGPT says the subscription is gone, or rejects the wake as too large, that delivery ends. Relay messages also stay in the inbox, so you can ask the chat to check it. If you leave the workspace or are removed from it, your subscriptions stop. Events already being sent at that moment can still arrive; no later one is sent.',
  },
  {
    question: 'Can I run several chats?',
    answer:
      'Yes. Give each one its own name, such as release-desk and docs-desk. Each name can have one active subscription to Relay messages per ChatGPT connection.',
  },
  {
    question: 'Can I self-host it?',
    answer:
      'You can run Agent Relay messaging in your own cloud. This page describes the hosted service. The self-hosting docs list what a self-hosted server covers.',
  },
] as const;
