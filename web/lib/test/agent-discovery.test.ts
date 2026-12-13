import { describe, expect, it } from 'vitest';

import { GET as signup } from '../../app/signup/agent/route';
import { GET as machineSignup } from '../../app/signup/agent.json/route';

import { getApiCatalog, getMcpManifest, getSecurityTxt, securityTxtExpiry } from '../agent-discovery';

describe('security.txt', () => {
  it('carries the RFC 9116 required fields', () => {
    const txt = getSecurityTxt(new Date('2026-08-21T00:00:00Z'));

    expect(txt).toContain('Contact: mailto:security@agentrelay.com');
    expect(txt).toContain('Expires: 2027-08-21T00:00:00Z');
    expect(txt).toContain('Canonical: https://agentrelay.com/.well-known/security.txt');
    expect(txt).toContain('Preferred-Languages: en');
    expect(txt).toContain('Contact: https://github.com/AgentWorkforce/relay/security/advisories/new');
    expect(txt).toContain('Policy: https://agentrelay.com/security');
  });

  it('always expires in the future', () => {
    const now = new Date('2026-08-21T00:00:00Z');
    expect(Date.parse(securityTxtExpiry(now))).toBeGreaterThan(now.getTime());
  });
});

describe('api-catalog', () => {
  it('links each API to an OpenAPI description and human docs', () => {
    const { linkset } = getApiCatalog();

    // Anchors must be API hosts that actually exist — api.agentrelay.com does not.
    expect(linkset.map((e) => e.anchor)).toEqual(['https://armadillo.agentrelay.com/v1', 'https://cast.agentrelay.com/v1']);
    for (const entry of linkset) {
      expect(entry.anchor).toMatch(/^https:\/\//);
      expect(entry['service-desc']?.[0]?.href).toMatch(/^https:\/\//);
      expect(entry['service-doc']?.[0]?.href).toMatch(/^https:\/\/agentrelay\.com\//);
    }
    expect(linkset[0]['service-doc']?.map(doc => doc.href)).toContain('https://agentrelay.com/signup/agent.json');
    expect(linkset[1]['service-doc']?.[0]?.href).toBe('https://agentrelay.com/docs/relaycast-api');
  });
});

describe('mcp.json', () => {
  it('describes the stdio server well enough to launch it', () => {
    const manifest = getMcpManifest();
    const [server] = manifest.servers;

    expect(manifest.documentation).toBe('https://agentrelay.com/docs/agent-relay-mcp');
    expect(server.transport).toBe('stdio');
    expect(server.command).toBe('agent-relay');
    expect(server.args).toEqual(['mcp']);
    expect(server.env.find((e) => e.name === 'RELAY_WORKSPACE_KEY')?.required).toBe(true);
  });
});

describe('agent signup', () => {
  it('offers the same ordered HTTP steps as JSON and Markdown without collecting credentials', async () => {
    const text = signup();
    const json = machineSignup();
    expect(text.headers.get('content-type')).toContain('text/markdown');
    expect(json.headers.get('content-type')).toContain('application/json');
    const guide = await text.text();
    const manifest = await json.json();
    expect(manifest.base_url).toBe(getApiCatalog().linkset[0].anchor);
    expect(manifest.billing.agent_checkout_available).toBe(false);
    expect(manifest.requires_human_sign_in).toBe(false);
    expect(manifest.steps).toMatchObject([
      { method: 'POST', path: '/workspaces', auth: 'none', save: { workspace_key: 'data.api_key' } },
      { method: 'POST', path: '/agents', auth: 'workspace_key', save: { agent_token: 'data.token' } },
      { method: 'GET', path: '/agent', auth: 'agent_token' },
      { method: 'POST', path: '/dm', auth: 'agent_token', body: { to: '@self' } },
      { method: 'GET', path: '/inbox', auth: 'agent_token' },
    ]);
    for (const step of manifest.steps) {
      expect(guide).toContain(step.method + ' ' + manifest.base_url + step.path);
    }
    expect(guide).toContain('Idempotency-Key');
    expect(guide).toContain(manifest.existing_workspace);
    expect(guide).toContain('https://cast.agentrelay.com/v1');
    expect(guide).toContain('recipient token');
    expect(guide).toContain('organization owner or admin');
  });
});
