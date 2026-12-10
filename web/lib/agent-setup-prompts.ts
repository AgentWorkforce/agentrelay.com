import devinPrompt from '../public/prompts/devin-setup.md?raw';

const prompts = {
  devin: {
    title: 'Set up with an agent',
    description: 'Your agent does the steps; you approve access.',
    downloadPath: '/prompts/devin-setup.md',
    prompt: devinPrompt.trim(),
  },
};

export type AgentSetupGuide = keyof typeof prompts;

export function getAgentSetupPrompt(guide: string) {
  return Object.hasOwn(prompts, guide) ? prompts[guide as AgentSetupGuide] : null;
}
