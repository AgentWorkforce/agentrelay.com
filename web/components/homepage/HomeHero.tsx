import { ArrowUpRight } from 'lucide-react';

import { HOME_HERO_SUBTITLE, HOME_HERO_TITLE_LINES } from '../../lib/home-copy';
import { AgentExchange } from './AgentExchange';
import { GetStarted } from './GetStarted';
import s from './home-hero.module.css';

export function HomeHero() {
  return (
    <section className={s.hero} aria-labelledby="home-title">
      <div className={s.content}>
        <h1 id="home-title">
          {HOME_HERO_TITLE_LINES[0]} <span>{HOME_HERO_TITLE_LINES[1]}</span>
        </h1>
        <p>{HOME_HERO_SUBTITLE}</p>
        <div className={s.actions}>
          <GetStarted placement="hero" />
          <a className={s.book} href="/book-demo" target="_blank" rel="noopener noreferrer">
            Book a demo <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
      <AgentExchange />
    </section>
  );
}
