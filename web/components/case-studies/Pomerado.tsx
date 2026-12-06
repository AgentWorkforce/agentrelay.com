import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import styles from './pomerado.module.css';

const pomeradoFont = localFont({
  src: '../../public/fonts/pomerado-inter.woff2',
  weight: '100 900',
  display: 'swap',
});

const founders = {
  alan: {
    name: 'Alan Ma',
    role: 'Co-founder',
    portrait: '/img/customers/alan-ma-portrait.png',
  },
  akshay: {
    name: 'Akshay Manglik',
    role: 'CEO & co-founder',
    portrait: '/img/customers/akshay-manglik-portrait.jpg',
  },
};

export function PomeradoBrand({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href="https://pomerado.ai/"
      className={`${styles.brand} ${pomeradoFont.className} ${compact ? styles.compact : ''}`}
      aria-label="Pomerado website"
    >
      <img src="/img/customers/pomerado-logo.png" alt="" width={36} height={36} />
      <span>Pomerado</span>
    </a>
  );
}

export function FounderQuote({
  founder,
  children,
}: {
  founder: keyof typeof founders;
  children: ReactNode;
}) {
  const { name, role, portrait } = founders[founder];

  return (
    <figure className={styles.quote}>
      <blockquote>{children}</blockquote>
      <figcaption className={styles.attribution}>
        <span className={styles.portrait}>
          <img src={portrait} alt="" width={64} height={64} loading="lazy" />
        </span>
        <span className={styles.details}>
          <span className={styles.name}>{name}</span>
          <span className={styles.role}>
            <span>{role},</span>
            <PomeradoBrand compact />
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
