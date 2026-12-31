'use client';

import dynamic from 'next/dynamic';

// Keep the temporary editor and presets out of the public homepage bundle.
export const HeroPreview = dynamic(() => import('./HeroEditor'));
