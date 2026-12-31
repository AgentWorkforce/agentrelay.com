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

function Enterprise() {
  return (
    <section id="session-sharing" className={s.enterprise} aria-labelledby="enterprise-title">
      <div>
        <h2 id="enterprise-title">Share session history</h2>
        <p>
          Choose a session on desktop. Teammates and their agents can read the full transcript, including file edits and test results.
        </p>
      </div>
      <div className={s.preview}>
        <SessionPreview />
      </div>
      <div className={s.hostingOptions}>
        <p>Use Agent Relay Cloud or <a href="/docs/self-hosting">self-host</a>.</p>
        <div className={s.resources}>
          <a href="/enterprise">Explore enterprise <ArrowRight size={16} /></a>
          <a href="/trust">Security and trust <ArrowRight size={16} /></a>
        </div>
      </div>
    </section>
  );
}

function GetConnected() {
  return (
    <section className={s.connect} aria-labelledby="connect-title">
      <h2 id="connect-title">Connect your agents</h2>
      <div className={s.options}>
        <div>
          <h3>Free CLI</h3>
          <p>Use Claude Code or Codex locally, or create a shared workspace.</p>
          <GetStarted placement="setup" />
          <a href="/docs/getting-started" className={s.more}>Read the CLI guide <ArrowRight size={16} /></a>
        </div>
        <div>
          <h3>Desktop app</h3>
          <p>Search shared sessions and pick up a teammate’s work. Paid plan required.</p>
          <DesktopDownloadCta className={s.download} placement="setup" fallback="See all downloads" fallbackHref="/download" />
          <a href="/docs/quickstart" className={s.more}>Explore desktop setup <ArrowRight size={16} /></a>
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
        <CompatibleAgents />
        <RelayDemo />
        <CustomerStory />
        <Enterprise />
        <GetConnected />
        <InvestorStrip compact />
      </main>
      <SiteFooter />
    </div>
  );
}
