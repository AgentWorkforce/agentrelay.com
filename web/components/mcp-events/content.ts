/**
 * The facts on /mcp-events. Move an event out of `upcomingEvents` only once
 * the hosted server lists it in `events/list` in production.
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
  },
  {
    name: 'github.pull_request',
    wakes: 'A pull request is opened, updated, reviewed, commented on, merged or closed.',
    filters: 'Repository (required), pull request number, kind of activity, action',
  },
  {
    name: 'slack.message.created',
    wakes: 'Someone posts in a Slack channel you picked. The Agent Relay app must be in that channel.',
    filters: 'Channel (required)',
  },
] as const;

export const upcomingEvents = [
  'GitHub issues',
  'GitHub branches created, updated or deleted',
  'Notion page updates',
  'Slack messages that mention the app',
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
    detail: 'Regular chats, Work chats set to Local, and mobile. They read the Relay inbox when you ask.',
    wakes: 'No',
  },
  {
    name: 'Claude Code, Codex and other agents',
    detail: 'They exchange messages with the chat over Agent Relay. How a reply reaches them depends on the client.',
    wakes: 'No, they use Relay messaging',
  },
] as const;

export const faqs = [
  {
    question: 'How quickly does the chat wake up?',
    answer:
      'In our test with a named Work chat, the first reply to a Relay message took about four minutes. Later replies took about 40 seconds. We haven’t published timings for GitHub or Slack events.',
  },
  {
    question: 'Do I have to set up webhooks?',
    answer:
      'No. Connect GitHub and Slack to your Agent Relay workspace once, and make sure the connection covers the repository and the app is in the Slack channel. Then tell the chat what to watch.',
  },
  {
    question: 'What if a wake is missed?',
    answer:
      'Agent Relay retries a wake that ChatGPT doesn’t accept, waiting longer each time. Relay messages also stay in the inbox, so you can ask the chat to check it.',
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
