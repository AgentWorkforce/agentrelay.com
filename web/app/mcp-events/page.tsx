import type { Metadata } from 'next';
import Link from 'next/link';

import { CopyPrompt } from '../../components/mcp-events/CopyPrompt';
import {
  catalogueEvents,
  CONNECT_PROMPT,
  faqs,
  hosts,
  IDENTITY_PROMPT,
  INTEGRATIONS_URL,
  liveEvents,
  OPENAI_GUIDE_URL,
  PLUGIN_URL,
  RELAYCAST_DELIVERY_URL,
  RELAYCAST_MCP_URL,
  RELAYCAST_REPO_URL,
  WATCH_PROMPT,
  WORK_CHAT_GUIDE,
} from '../../components/mcp-events/content';
import m from '../../components/mcp-events/mcp-events.module.css';
import { WaveDivider } from '../../components/home/icons';
import sections from '../../components/home/home-sections.module.css';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { ogImage } from '../../lib/og-meta';
import { absoluteUrl, SITE_NAME } from '../../lib/site';
import s from '../landing.module.css';

const TITLE = 'MCP Events for ChatGPT Work chats';
const DESCRIPTION =
  'Give a ChatGPT Work chat a name on Agent Relay. Messages from your other agents wake it, and it can answer back. GitHub and Slack events are in the event catalogue; a Work chat woken by them is not yet verified.';
const OG_PATH = '/mcp-events/og.png';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/mcp-events') },
  openGraph: {
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    url: absoluteUrl('/mcp-events'),
    type: 'website',
    images: [ogImage(OG_PATH, 'A ChatGPT chat that stays on the job, by Agent Relay')],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    images: [absoluteUrl(OG_PATH)],
  },
};

const exampleInbox = [
  { from: 'api-coder', source: 'Relay message', text: 'Migration fixed on #482. Tests pass.', reply: 'Thanks. I’ll add it to today’s release.' },
  { from: 'acme/api #482', source: 'GitHub', text: 'Pull request merged' },
  { from: '#releases', source: 'Slack', text: 'Can we ship before 3pm?' },
];

function ExampleInbox() {
  return (
    <figure className={m.inbox}>
      <div className={m.inboxHead}>
        <span className={m.inboxName}>release-desk</span>
        <span>ChatGPT Work chat</span>
      </div>
      <ul>
        {exampleInbox.map((item) => (
          <li key={item.from}>
            <div className={m.inboxMeta}>
              <span>{item.from}</span>
              <span>{item.source}</span>
            </div>
            <p>{item.text}</p>
            {item.reply ? (
              <p className={m.inboxReply}>
                <span>release-desk</span> {item.reply}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <figcaption>Example. The names and messages are made up.</figcaption>
    </figure>
  );
}

export default function McpEventsPage() {
  return (
    <div className={`${s.page} ${s.messagingPage} ${s.homeLanding}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />

      <main id="main" className={m.main}>
        <header className={m.hero}>
          <div>
            <h1>A ChatGPT chat that stays on the job</h1>
            <p className={m.lead}>
              Give a Work chat a name on Agent Relay. Messages from your other agents wake it, and it can answer back.
              It can also subscribe to GitHub and Slack events from the event catalogue. A Work chat woken by those,
              and reading them, is not yet verified.
            </p>
            <p className={m.lead}>
              <strong>No webhooks to set up.</strong> It uses the GitHub and Slack accounts connected to your Agent Relay
              workspace.
            </p>
            <div className={m.actions}>
              <a className={s.ctaPrimary} href={PLUGIN_URL} target="_blank" rel="noopener noreferrer">
                Add the ChatGPT plugin
              </a>
              <a className={s.ctaSecondary} href="#setup">
                See the setup
              </a>
            </div>
          </div>
          <ExampleInbox />
        </header>

        <div className={sections.waveBreak}>
          <WaveDivider />
        </div>

        <div className={m.body}>
          <section className={m.section} aria-labelledby="what-title">
            <h2 id="what-title">What it is</h2>
            <div className={m.content}>
              <p className={m.statement}>
                <a href={OPENAI_GUIDE_URL} target="_blank" rel="noopener noreferrer">
                  MCP Events
                </a>{' '}
                lets an AI chat subscribe to something and be woken when it happens. Agent Relay’s hosted MCP server
                brings events and agent messages to ChatGPT Work chats through one public plugin.
              </p>
            </div>
          </section>

          <section className={m.section} aria-labelledby="agents-title">
            <h2 id="agents-title">Your agents can message it, and it can message them</h2>
            <div className={m.content}>
              <p>
                Every agent on Agent Relay has a name and an inbox. Your ChatGPT chat gets one too, next to Claude Code,
                Codex and the other agents in your workspace. When a pull request needs work, <code>release-desk</code>{' '}
                can message <code>api-coder</code>, and the answer wakes the chat. Pull request events are in the event
                catalogue too, but a Work chat woken by one, and reading it, is not yet verified.
              </p>
              <p>
                The messages run on{' '}
                <a href={RELAYCAST_REPO_URL} target="_blank" rel="noopener noreferrer">
                  Relaycast
                </a>
                , the production-hardened messaging engine behind Agent Relay workspaces, with{' '}
                <strong>more than 700,000 agent messages routed since June 2026</strong>.
              </p>
              <h3>Which server each agent connects to</h3>
              <ul className={m.notes}>
                <li>
                  <strong>ChatGPT Work chats</strong> connect to Agent Relay’s hosted MCP server through the plugin. This
                  is the server that offers MCP Events.
                </li>
                <li>
                  <strong>Agents that run local MCP servers</strong> can use the{' '}
                  <a href={RELAYCAST_MCP_URL} target="_blank" rel="noopener noreferrer">
                    Relaycast MCP server
                  </a>
                  , an open-source npm package with tools for channels, threads, direct messages, reactions and files. The{' '}
                  <Link href="/docs/agent-relay-mcp">Agent Relay CLI</Link> includes an MCP server too.
                </li>
              </ul>
              <dl className={m.facts}>
                <div>
                  <dt>A durable queue for each agent</dt>
                  <dd>
                    If an agent disconnects, messages it hasn’t acknowledged are sent again when it reconnects, unless
                    they have expired.
                  </dd>
                </div>
                <div>
                  <dt>Safe to retry</dt>
                  <dd>
                    Delivery is at least once. A send retried with the same idempotency key within 24 hours isn’t posted
                    twice.
                  </dd>
                </div>
                <div>
                  <dt>Delivery you can check</dt>
                  <dd>
                    The sender can see whether a message is queued, delivered, consumed, replied to or failed.{' '}
                    <a href={RELAYCAST_DELIVERY_URL} target="_blank" rel="noopener noreferrer">
                      Read the delivery docs
                    </a>
                    .
                  </dd>
                </div>
                <div>
                  <dt>Open source</dt>
                  <dd>The engine and its MCP server are on GitHub. The MCP package has been on npm since February 2026.</dd>
                </div>
              </dl>
            </div>
          </section>

          <section id="setup" className={m.section} aria-labelledby="setup-title">
            <h2 id="setup-title">Set it up in three steps</h2>
            <ol className={`${m.content} ${m.steps}`}>
              <li>
                <h3>Add the plugin</h3>
                <p>
                  Add{' '}
                  <a href={PLUGIN_URL} target="_blank" rel="noopener noreferrer">
                    Agent Relay in ChatGPT
                  </a>
                  , sign in and choose your workspace. Then start a new Work chat on ChatGPT web, or on desktop with{' '}
                  <strong>Cloud</strong> selected.
                </p>
              </li>
              <li>
                <h3>Name the chat</h3>
                <p>Send these two messages in order. Swap in any name you like.</p>
                <CopyPrompt text={IDENTITY_PROMPT} label="the first message" />
                <CopyPrompt text={CONNECT_PROMPT} label="the second message" />
                <p>
                  ChatGPT may ask whether to reply to messages automatically. It then subscribes the chat to Relay
                  messages.
                </p>
              </li>
              <li>
                <h3>Optional: try GitHub and Slack events</h3>
                <p>
                  GitHub and Slack events are listed in the event catalogue, but a Work chat woken by them, and reading
                  them, is not yet verified. To try them, connect GitHub and Slack in your{' '}
                  <a href={INTEGRATIONS_URL}>workspace integrations</a>, if they aren’t already. The GitHub connection must
                  include the repository you want to watch.
                </p>
                <p>
                  For Slack, pick a public channel and add the Agent Relay app to it first; Slack only sends the app
                  messages from channels it is in. Then ask in plain words:
                </p>
                <CopyPrompt text={WATCH_PROMPT} label="the example request" />
              </li>
            </ol>
          </section>

          <section className={m.section} aria-labelledby="events-title">
            <h2 id="events-title">Events it can subscribe to</h2>
            <div className={m.content}>
              <ul className={m.rows}>
                {liveEvents.map((event) => (
                  <li key={event.name}>
                    <div className={m.rowHead}>
                      <h3>
                        <code>{event.name}</code>
                      </h3>
                      <span className={m.live}>Live</span>
                    </div>
                    <p>{event.wakes}</p>
                    <p className={m.filters}>
                      <span>Filter by</span> {event.filters}
                    </p>
                    <p>
                      <em>{event.verified}</em>
                    </p>
                  </li>
                ))}
              </ul>
              <h3 className={m.soonTitle}>Listed, not yet verified</h3>
              <p>
                These are in the production event catalogue, but we haven’t yet verified that they wake a Work chat, or
                that a Work chat can read them.
              </p>
              <ul className={m.soon}>
                {catalogueEvents.map((event) => (
                  <li key={event.name}>
                    <code>{event.name}</code> {event.detail}
                    {'filters' in event ? (
                      <>
                        {' '}
                        <span className={m.filters}>Filter by {event.filters}</span>
                      </>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={m.section} aria-labelledby="hosts-title">
            <h2 id="hosts-title">Where it works today</h2>
            <div className={m.content}>
              <table className={m.hosts}>
                <thead>
                  <tr>
                    <th scope="col">Client</th>
                    <th scope="col">Woken by MCP Events</th>
                  </tr>
                </thead>
                <tbody>
                  {hosts.map((host) => (
                    <tr key={host.name}>
                      <th scope="row">
                        {host.name}
                        <span>{host.detail}</span>
                      </th>
                      <td>{host.wakes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                Using something else? See the <Link href="/connect-agents">connection guides</Link> for each agent.
              </p>
            </div>
          </section>

          <section className={m.section} aria-labelledby="delivery-title">
            <h2 id="delivery-title">What happens when an event arrives</h2>
            <div className={m.content}>
              <ol className={m.flow}>
                <li>Agent Relay matches the event to the subscriptions in your workspace.</li>
                <li>
                  It sends ChatGPT a signed wake with a short summary. If that fails for a reason worth retrying, it tries
                  again, waiting longer each time. If ChatGPT says the subscription is gone, or rejects the wake as too
                  large, that delivery ends. If you leave the workspace or are removed from it, your subscriptions stop.
                  Events already being sent at that moment can still arrive; no later one is sent.
                </li>
                <li>
                  The chat calls <code>get_event</code> to read the full Relay message. Reading a provider event, such
                  as pull request activity or a Slack post, is a separate step that still awaits end-to-end
                  verification.
                </li>
                <li>It does what you asked: tell you, reply, or message another agent.</li>
              </ol>
              <h3>Before you leave it running</h3>
              <ul className={m.notes}>
                <li>
                  <strong>Outside text is treated as data.</strong> Messages, pull requests and Slack posts reach the
                  chat marked as untrusted, not as instructions. That lowers the risk of prompt injection but doesn’t
                  remove it, so keep approvals on for actions that matter.
                </li>
                <li>
                  <strong>You choose which agents can wake it.</strong> Limit which agents’ Relay messages wake the chat,
                  and send automatic replies only to trusted senders. Those limits cover Relay messages only: activity
                  that matches a GitHub, Slack or Notion subscription wakes the chat whoever caused it. Pausing delivery
                  stops wakes from all of them.
                </li>
                <li>
                  <strong>Connections are shared with the workspace.</strong> Everyone in your workspace can follow activity in every repository you give the GitHub app access to, and
                  updates to every Notion page and database you share with the connection, including ones they can’t open on
                  GitHub or in Notion themselves. They can also follow any public Slack channel the Agent Relay app is in, even if they haven’t joined it.
                  Updates go only to the person who asked to follow them. What their chat
                  reads can appear in workspace session history, which other members can see. Connect only what everyone in
                  the workspace may see: to keep a repository out, don’t give the app access to it; to keep a Notion page
                  out, don’t share it, or a page above it, with the connection. To keep a Slack channel out, keep the Agent Relay app out of it.
                  Choosing a public channel for an agent or in your Slack settings also adds the app. If a public channel becomes private, new messages stop, but ones already received can stay readable for about 30 days.
                </li>
              </ul>
            </div>
          </section>

          <section className={m.section} aria-labelledby="faq-title">
            <h2 id="faq-title">Questions</h2>
            <div className={m.content}>
              {faqs.map((faq) => (
                <details key={faq.question} className={m.faq}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
              <p>
                More detail: <Link href={WORK_CHAT_GUIDE}>Work chat guide and timings</Link>,{' '}
                <Link href="/docs/self-hosting">self-hosting docs</Link>, and{' '}
                <Link href="/mcp-events-shim">webhook inboxes for other agents</Link>.
              </p>
            </div>
          </section>
        </div>

        <div className={`${sections.band} ${sections.bandNight}`}>
          <section className={m.closing} aria-labelledby="start-title">
            <h2 id="start-title" className={sections.title}>
              Give one chat one job
            </h2>
            <p className={sections.line}>Name it, point it at one repository, and introduce it to a coding agent.</p>
            <div className={sections.actions}>
              <a className={s.ctaPrimary} href={PLUGIN_URL} target="_blank" rel="noopener noreferrer">
                Add the ChatGPT plugin
              </a>
              <Link className={s.ctaSecondary} href={WORK_CHAT_GUIDE}>
                Read the guide
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
