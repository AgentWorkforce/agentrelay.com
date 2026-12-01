# agentrelay.com Cloudflare zone rules

## Relay Events MCP

Browser Integrity Check can return Cloudflare 1010 to a machine client before the
request reaches the OAuth-protected MCP handler. The
[reviewed rule definition](mcp-relay-events-browser-integrity-check.json) turns
off that check only for `POST /cloud/api/v1/mcp/relay-events` on
`agentrelay.com`. Use this exact URL in Muse to keep the exception limited to
the documented endpoint. MCP bearer validation, scopes, and rate limiting
continue to apply.

### Apply

The zone owner applies this change after review. Wrangler deploys the router
Worker separately from the zone's Configuration Rules.

1. Open the `agentrelay.com` zone's
   [Configuration Rules](https://developers.cloudflare.com/rules/configuration-rules/create-dashboard/).
   Check for an existing rule with the same name or rule reference and update it
   in place if present.
2. Use the expression from the JSON definition and set **Browser Integrity
   Check** to **Off**. Place the rule after any broader matching Configuration
   Rule that sets Browser Integrity Check so the endpoint-specific setting
   takes effect.
3. For the Rulesets API, append the JSON as one rule to the existing
   `http_config_settings` ruleset with
   [`POST /zones/{zone_id}/rulesets/{ruleset_id}/rules`](https://developers.cloudflare.com/ruleset-engine/rulesets-api/add-rule/).
   This preserves every existing rule. If the entry point is absent, create it
   with this rule using the
   [Configuration Rules API procedure](https://developers.cloudflare.com/rules/configuration-rules/create-api/).

### Verify and roll back

- Use the existing Muse Personal connector to run MCP `initialize` and
  `tools/list`. The saved connector URL, OAuth registration, and grant can be
  reused.
- Send an unauthenticated MCP `initialize` to the same URL and confirm the
  handler returns `401` with a `WWW-Authenticate` challenge.
- Use [Cloudflare Rules simulator](https://developers.cloudflare.com/rules/simulator/)
  to verify rule matching. Check the exact POST, a GET on the same path, a POST
  with a trailing slash, a POST to `/cloud/api/v1/mcp/shared-sessions`, and the
  same POST on another host in the zone. The rule should match only the exact
  POST on `agentrelay.com`.
- To roll back, disable this Configuration Rule in the zone and leave the
  existing OAuth connection in place.
