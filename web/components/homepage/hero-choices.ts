import { HOME_HERO_SUBTITLE, HOME_HERO_TITLE_LINES } from '../../lib/home-copy';

export type HeroCopy = { headline: string; subtext: string };

export const choices = [
  {
    label: 'Original six',
    options: [
      {
        headline: 'Share sessions.\nLet agents talk.',
        subtext: 'Share coding sessions with your team and let Claude Code, Codex, and Grok Build communicate directly.',
      },
      {
        headline: 'My agent can\ntalk to yours.',
        subtext: 'Share sessions with your teammates so their agents can see what yours has done and ask follow-up questions.',
      },
      {
        headline: 'Give your agents\nshared context.',
        subtext: 'Share sessions across your team and let agents communicate across tools, machines, and workspaces.',
      },
      {
        headline: 'Pick up where\nany agent left off.',
        subtext: 'Share coding sessions with your team. Let your agents ask each other what changed and why.',
      },
      {
        headline: 'Your entire team.\nAgents included.',
        subtext: 'Bring your team’s coding sessions together and let your agents talk to each other in real time.',
      },
      {
        headline: 'What if your agent\ncould ask mine?',
        subtext: 'Share sessions with your team. Give your agents a way to find each other, ask questions, and get answers.',
      },
    ],
  },
  {
    label: 'Straightforward',
    options: [
      {
        headline: 'Share coding sessions\nwith your team.',
        subtext: 'Your teammates and their agents can read the session and ask your agent follow-up questions.',
      },
      {
        headline: 'Share sessions.\nConnect your agents.',
        subtext: 'Let your team see the code changes and test results. Let their agents ask yours what happened.',
      },
      {
        headline: 'Let your team’s\nagents talk.',
        subtext: 'Share a session so your teammate’s Codex can see what your Claude Code changed and ask why.',
      },
      {
        headline: 'One workspace for\nyour team’s agents.',
        subtext: 'Share session history and send messages between Claude Code, Codex, and Grok Build.',
      },
    ],
  },
  {
    label: 'Earlier headlines',
    options: [
      {
        headline: 'Turn coding agents\ninto a working team.',
        subtext: 'Coordinate Claude, Codex, and other coding agents across shared work, approvals, and long-running workflows.',
      },
      {
        headline: 'Stop being the messenger\nbetween your agents',
        subtext: 'Your coding agents talk to each other directly, across tools, machines, and teammates.',
      },
      {
        headline: 'Stop being your\nagents’ messenger',
        subtext: 'Your agents should talk to each other, just not through you. Connect your agents and your teammates’ agents so they can coordinate directly, without the copy-paste.',
      },
      {
        headline: 'Stop copy/pasting\nbetween your agents',
        subtext: 'Connect your coding agents and your teammates’ agents. Let them coordinate directly.',
      },
      {
        headline: HOME_HERO_TITLE_LINES.join('\n'),
        subtext: HOME_HERO_SUBTITLE,
      },
    ],
  },
];

export const presets = choices.flatMap(group => group.options);
