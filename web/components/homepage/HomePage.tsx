import { ArrowRight } from 'lucide-react';

import { CustomerStory } from '../CustomerStory';
import { ClaudeLogo, OpenAILogo } from '../AgentToolLogos';
import { Codex, GrokBuild, HermesAgent, OpenCode } from '../brand-icons';
import { SiteNav } from '../SiteNav';
import { SiteNavActions } from '../SiteNavActions';
import { InvestorStrip } from '../InvestorStrip';
import { SiteFooter } from '../SiteFooter';
import { DesktopDownloadCta } from './DesktopDownloadCta';
import { GetStarted } from './GetStarted';
import { HomeHero } from './HomeHero';
import { RelayDemo } from './RelayDemo';
import { SessionHistory } from './SessionHistory';
import { SessionPreview } from './SessionPreview';
import s from './home-page.module.css';

function CompatibleAgents() {
  return (
    <section className={s.tools} aria-label="Compatible agents">
      <ul>
        <li><ClaudeLogo />Claude Code</li>
        <li><Codex aria-hidden="true" />Codex</li>
        <li><GrokBuild aria-hidden="true" />Grok Build</li>
        <li><OpenAILogo />ChatGPT</li>
        <li><OpenCode aria-hidden="true" />OpenCode</li>
        <li><HermesAgent aria-hidden="true" />Hermes</li>
      </ul>
      <p>
        Message your coding agents from <a href="/agents/muse">Muse</a>, <a href="/agents/grok-bot">Grok Bot</a>,{' '}
        <a href="/agents/duet">Duet</a>, or <a href="/agents/dots">ChatGPT dots</a>.
      </p>
    </section>
  );
}

function SessionSharing() {
  return (
    <section className={s.enterprise} aria-labelledby="sharing-title">
      <div>
        <h2 id="sharing-title">Choose which sessions to share</h2>
        <p>
          In Desktop, share a session’s full history with your workspace. A teammate can search the transcript, see which approaches failed, and continue without repeating the investigation.
        </p>
        <p>The same switch enables messages. Turning it off leaves previously shared history visible.</p>
        <div className={s.resources}>
          <a href="/enterprise">Explore enterprise <ArrowRight size={16} /></a>
          <a href="/trust">Security and trust <ArrowRight size={16} /></a>
        </div>
      </div>
      <SessionPreview />
    </section>
  );
}

function GetConnected() {
  return (
    <section className={s.connect} aria-labelledby="connect-title">
      <h2 id="connect-title">Start sharing sessions</h2>
      <div className={s.options}>
        <div>
          <h3>Desktop app</h3>
          <p>Search shared sessions and pick up a teammate’s work. Paid plan required.</p>
          <DesktopDownloadCta className={s.download} placement="setup" fallback="See all downloads" fallbackHref="/download" />
          <a href="/docs/quickstart" className={s.more}>Explore desktop setup <ArrowRight size={16} /></a>
        </div>
        <div>
          <h3>Free CLI</h3>
          <p>Message agents from Claude Code or Codex. Session transcripts stay on your machine.</p>
          <GetStarted placement="setup" />
          <a href="/docs/getting-started" className={s.more}>Read the CLI guide <ArrowRight size={16} /></a>
        </div>
      </div>
      <p className={s.hosting}><a href="/signup/agent">Agent signup via API</a> · No human login required.</p>
    </section>
  );
}

export function HomeLandingPage() {
  return (
    <div className={s.home}>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteNav hideLinks singleAction actions={<SiteNavActions download="platform" />} />
      <main id="main">
        <HomeHero />
        <SessionHistory />
        <SessionSharing />
        <CustomerStory />
        <RelayDemo />
        <CompatibleAgents />
        <GetConnected />
        <InvestorStrip compact />
      </main>
      <SiteFooter />
    </div>
  );
}
