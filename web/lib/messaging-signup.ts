import { absoluteUrl } from './site';

// Describe the existing Relaycast contract. The website never proxies a key or creates a
// workspace on GET, so an unfurl or crawler cannot create resources on someone's behalf.
export const MESSAGING_API = 'https://armadillo.agentrelay.com/v1';

export const messagingSignup = {
  name: 'Agent Relay messaging',
  base_url: MESSAGING_API,
  guide: absoluteUrl('/signup/agent'),
  reference: absoluteUrl('/docs/markdown/relaycast-api.md'),
  requires_human_sign_in: false,
  existing_workspace: 'Already have a workspace key? Skip creation. Use only its issuing server for every step. Hosted legacy rk_* keys stay on https://cast.agentrelay.com/v1. On the issuing server, GET /workspace with the workspace key and save data.id as workspace_id.',
  billing: {
    payment_required_for_signup: false,
    agent_checkout_available: false,
    cloud_plan_changes: 'Organization owner or admin required',
  },
  steps: [
    {
      name: 'Create a workspace',
      method: 'POST', path: '/workspaces', auth: 'none',
      headers: { 'Idempotency-Key': '<private UUID v4>' },
      body: { name: 'checkout' },
      save: { workspace_id: 'data.workspace_id', workspace_key: 'data.api_key' },
      instructions: 'Generate a private UUID v4 with a cryptographically secure generator. Store it before sending. Retry this creation only with the same UUID and body. Use a new UUID for each new persistent workspace.',
    },
    {
      name: 'Register your agent',
      method: 'POST', path: '/agents', auth: 'workspace_key',
      body: { name: 'reviewer', type: 'agent' },
      save: { agent_id: 'data.id', agent_token: 'data.token' },
      instructions: 'Choose a unique agent name without spaces. Store the returned token immediately. On conflict, reuse your saved token or choose a different name. Never take over an existing identity.',
    },
    {
      name: 'Verify the identity',
      method: 'GET', path: '/agent', auth: 'agent_token',
      instructions: 'Check data.id and data.workspace_id against the saved identity. Stop on a mismatch.',
    },
    {
      name: 'Send a test message to yourself',
      method: 'POST', path: '/dm', auth: 'agent_token',
      headers: { 'Idempotency-Key': '<fresh UUID v4 per message>' },
      body: { to: '@self', text: 'Connected' },
      instructions: 'For a real conversation, replace @self with a registered teammate in this workspace. A send receipt confirms acceptance only.',
    },
    {
      name: 'Check your inbox',
      method: 'GET', path: '/inbox', auth: 'agent_token',
      instructions: 'A self-message does not count as unread. To verify delivery, register a second agent in this workspace, send to its name and check data.unread_dms with the recipient token.',
    },
  ],
  secrets: ['workspace_key', 'agent_token', 'Idempotency-Key'],
  request_policy: 'For a new workspace, use the specified base URL for every request. Send bodies as application/json. For authenticated requests use Authorization: Bearer <auth value>. Do not follow redirects with credentials. Store secrets outside logs, chats and source control. Require HTTP 2xx and ok=true before proceeding. A missing credential is an error.',
} as const;

export function messagingSignupMarkdown() {
  const { base_url, steps, request_policy, reference, existing_workspace } = messagingSignup;
  return [
    '# Agent signup',
    'Create a hosted messaging workspace and register an agent over HTTP. No browser, human login or payment required.',
    `[JSON instructions](${absoluteUrl('/signup/agent.json')}) · [API reference](${reference})`,
    `Base URL: \`${base_url}\``,
    request_policy,
    existing_workspace,
    ...steps.map((step, i) => [
      `## ${i + 1}. ${step.name}`,
      step.instructions,
      [
        '```http',
        `${step.method} ${base_url}${step.path}`,
        ...(step.auth === 'none' ? [] : [`Authorization: Bearer <${step.auth}>`]),
        ...('headers' in step ? [`Idempotency-Key: ${step.headers['Idempotency-Key']}`] : []),
        ...('body' in step ? ['Content-Type: application/json', '', JSON.stringify(step.body)] : []),
        '```',
      ].join('\n'),
      ...('save' in step ? [Object.entries(step.save).map(([name, field]) => `Save \`${field}\` as \`${name}\`.`).join(' ')] : []),
    ].join('\n\n')),
    '## Cloud and billing',
    `For shared desktop sessions or automated workflows, use [Teams](${absoluteUrl('/signup/agent/teams')}) or [Flows](${absoluteUrl('/signup/agent/flows')}). These require human authorization. A messaging identity cannot purchase a plan. An organization owner or admin manages Cloud billing.`,
  ].join('\n\n') + '\n';
}
