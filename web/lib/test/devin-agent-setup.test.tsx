import { readFileSync } from 'node:fs';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { mdxComponents } from '../../components/docs/mdx-components';
import { getAgentSetupPrompt } from '../agent-setup-prompts';
import { getProductDoc, getProductDocMarkdown } from '../product-docs';

describe('Devin agent-led setup', () => {
  it('offers the computer-use prompt in the rendered guide before the manual steps', async () => {
    const guide = getProductDoc('guides', 'devin')!;
    const { default: Content } = await evaluate(guide.content, runtime);
    const stream = await renderToReadableStream(<Content components={mdxComponents} />);
    const html = await new Response(stream).text();

    expect(html).toContain('aria-label="Agent-led setup"');
    expect(html).toContain('Copy prompt');
    expect(html).toContain('href="/prompts/devin-setup.md" download');
    expect(html).toContain('>Preview</summary>');
    expect(html).toContain('role="status"');
    expect(html).toContain('tabindex="0" role="region" aria-label="Setup prompt text"');
    expect(html.indexOf('Copy prompt')).toBeLessThan(html.indexOf('Before you start'));
  });

  it('keeps the downloaded, copied, and agent-readable instructions identical', () => {
    const prompt = readFileSync(new URL('../../public/prompts/devin-setup.md', import.meta.url), 'utf8').trim();
    const setup = getAgentSetupPrompt('devin')!;
    const markdown = getProductDocMarkdown('guides', 'devin')!.markdown;

    expect(setup.prompt).toBe(prompt);
    expect(markdown).toContain(`\`\`\`text\n${prompt}\n\`\`\``);
    expect(markdown).toContain('https://agentrelay.com/prompts/devin-setup.md');
    expect(markdown).not.toContain('<AgentSetupPrompt');
  });
});
