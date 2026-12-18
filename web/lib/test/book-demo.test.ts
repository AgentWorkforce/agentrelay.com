import { beforeEach, describe, expect, it, vi } from 'vitest';

const context = vi.hoisted(() => vi.fn());
vi.mock('@opennextjs/cloudflare', () => ({ getCloudflareContext: context }));

import { GET } from '../../app/book-demo/route';

describe('demo booking', () => {
  beforeEach(() => {
    context.mockReset();
  });

  it.each([
    ['EU', 'NO', '/khaliq'],
    ['EU', 'GB', '/khaliq'],
    ['EU', 'FR', '/khaliq'],
    ['NA', 'US', '/will'],
    ['AS', 'JP', '/will'],
  ])('routes %s visitors from %s to %s', (continent, country, expected) => {
    context.mockReturnValue({ cf: { continent, country } });
    const response = GET(new Request('https://agentrelay.com/book-demo'));
    expect(response.headers.get('location')).toBe(expected);
    expect(response.headers.get('cache-control')).toContain('no-store');
  });

  it('uses the visitor country when the continent is missing', () => {
    context.mockReturnValue({ cf: { country: 'NO' } });
    expect(GET(new Request('https://agentrelay.com/book-demo')).headers.get('location')).toBe('/khaliq');
  });

  it('keeps the default calendar when geolocation is unavailable', () => {
    context.mockReturnValue({ cf: undefined });
    expect(GET(new Request('https://agentrelay.com/book-demo')).headers.get('location')).toBe('/will');
  });

  it('keeps the original query and ignores attempts to supply a destination', () => {
    context.mockReturnValue({ cf: { continent: 'EU' } });
    const query = '?tag=one&tag=two&next=https%3A%2F%2Fexample.org';
    const response = GET(new Request('https://agentrelay.com/book-demo' + query));
    expect(response.headers.get('location')).toBe('/khaliq' + query);
  });
});
