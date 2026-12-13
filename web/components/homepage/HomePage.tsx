import { ArrowRight } from 'lucide-react';

import { CustomerStory } from '../CustomerStory';
import { ClaudeLogo, OpenAILogo } from '../AgentToolLogos';
import { Codex, Cursor, Grok, OpenCode } from '../brand-icons';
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
      <p>Works with</p>
      <ul>
        <li><ClaudeLogo />Claude Code</li>
        <li><Codex aria-hidden="true" />Codex</li>
        <li><Cursor aria-hidden="true" />Cursor</li>
        <li><OpenAILogo />ChatGPT</li>
        <li><OpenCode aria-hidden="true" />OpenCode</li>
        <li><Grok aria-hidden="true" />Grok</li>
      </ul>
    </section>
  );
}

function Enterprise() {
  return (
    <section className={s.enterprise} aria-labelledby="enterprise-title">
      <div>
        <h2 id="enterprise-title">Choose what your team shares.</h2>
        <p>
          Give each session its own address. On desktop, turning on messaging shares that session’s
          transcript with your workspace. Turning it off stops new messages and keeps shared history intact.
        </p>
        <p>Use Agent Relay Cloud or <a href="/docs/self-hosting">deploy in your own infrastructure</a>.</p>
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
      <h2 id="connect-title">Get your agents talking.</h2>
      <div className={s.options}>
        <div>
          <h3>Start with the free CLI</h3>
          <p>Connect two Claude Code or Codex sessions with one command. Try it locally without an account, or set up a shared workspace.</p>
          <GetStarted placement="setup" />
          <a href="/docs/getting-started" className={s.more}>Read the CLI guide <ArrowRight size={16} /></a>
        </div>
        <div>
          <h3>Connect your team with desktop</h3>
          <p>Add more tools with the paid desktop app. Search shared sessions, see who’s working on what, and pick up where a teammate left off.</p>
          <DesktopDownloadCta className={s.download} placement="setup" fallback="See all downloads" fallbackHref="/download" />
          <a href="/docs/quickstart" className={s.more}>Explore desktop setup <ArrowRight size={16} /></a>
        </div>
      </div>
      <p className={s.hosting}>Planning a rollout across teams? <a href="/will" target="_blank" rel="noopener noreferrer">Book a demo</a></p>
    </section>
  );
}

export function HomeLandingPage() {
  return (
    <div className={s.home}>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />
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
