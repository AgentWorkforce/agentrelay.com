import { ArrowRight } from 'lucide-react';

import { POMERADO_QUOTE } from '../lib/customer-quotes';
import s from './customer-story.module.css';

export function CustomerStory() {
  return (
    <section className={s.story} aria-label="Pomerado customer story">
      <div className={s.copy}>
        <p>Pomerado</p>
        <h2>Two founders.<br />80+ agents at peak.</h2>
        <a href="/case-studies/pomerado">Read the case study <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <figure>
        <blockquote cite="/case-studies/pomerado">
          “We can coordinate across machines. We have 3 different servers, 2 different local dev machines.
          Those can all communicate.”
        </blockquote>
        <figcaption>
          <img src={POMERADO_QUOTE.avatar} alt="" width={48} height={48} loading="lazy" />
          <div>{POMERADO_QUOTE.name}<span>{POMERADO_QUOTE.title}, {POMERADO_QUOTE.company}</span></div>
        </figcaption>
      </figure>
      <dl>
        <div><dt>agent messages in under two months</dt><dd>38,000+</dd></div>
        <div><dt>messages on their busiest day</dt><dd>1,753</dd></div>
        <div><dt>faster product iteration, per the founders</dt><dd>2–4×</dd></div>
      </dl>
    </section>
  );
}
