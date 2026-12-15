import { ArrowUpRight } from 'lucide-react';
import { teamsGoogleAuthHref } from '../../lib/teams-cloud';
import s from '../../app/landing.module.css';

export function SignupBand() {
  return (
    <section className={s.signupSection} aria-labelledby="signup-title">
      <div className={s.signupInner}>
        <div className={s.signupCopy}>
          <h2 id="signup-title" className={s.signupTitle}>
            Get your agents talking.
          </h2>
          <p className={s.signupSubtitle}>
            Connect your team in a shared workspace or walk through a handoff with us.
          </p>
        </div>
        <div className={s.signupActions}>
          <a className={s.ctaPrimary} href={teamsGoogleAuthHref('signup_band')}>
            Create a workspace
          </a>
          <a className={s.ctaSecondary} href="/book-demo" target="_blank" rel="noopener noreferrer">
            Book a demo <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
