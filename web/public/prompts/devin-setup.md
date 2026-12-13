Set up Devin with Agent Relay for me using computer use. Handle the routine navigation, configuration, and verification; bring me in only for missing choices, credentials, consent, or controls reserved for a person.

Read the current setup guide first:
https://agentrelay.com/docs/guides/devin
Agent-readable guide: https://agentrelay.com/docs/guides/markdown/devin.md
If fetching over HTTP, use a truthful User-Agent naming your tool. Follow your own computer-use permissions and handoff rules throughout.

1. Establish the target.
Determine whether I want Devin Cloud, a local Devin Desktop session on macOS, or both. Ask only if the context does not already say. Confirm the intended Relay workspace and Devin organization; reuse existing connections and test sessions. Do not switch my workspace or create a billable Cloud session without asking first.

2. Complete the appropriate setup.
For Cloud, follow the guide for a current cog_ credential and the full organization ID. Reuse a valid connection. Prefer an organization-scoped service-user key for a shared workspace, and explain who can access the saved credential and how a personal token's authority differs. Do not rotate, delete, or replace an existing valid credential just because discovery is delayed.
For Devin's Relay MCP, use the guide's HTTP endpoint with Automatic OAuth and personal scope. A Devin PAT does not belong in MCP headers. Summarize the actual requested permissions, including agent lifecycle access if present, before asking me to consent.
For local macOS sessions, use the normal Agent Relay app's Settings > Providers > Devin and its Messages > Devin sessions control. Alpha and development profiles may be separate. Prepare the person-only Turn On action for me; do not bypass it with a file edit, script, or another settings API. After hook installation or repair, reload Devin's ACP connections or open a new session as the guide describes.

3. Keep the human handoffs focused.
Prepare the correct screen, explain the exact action I need to take, transfer control using your computer-use handoff mechanism, and wait for me to return control. Let me handle sign-in secrets, credential creation and entry, OAuth or permission consent, and person-only settings. Never ask me to paste a token or password into chat, or expose a secret in logs, screenshots, files, or your final report. If a token is shown once, let me securely save and enter it rather than reading or copying it yourself.
Keep spawned-agent full access off. Preserve existing capture, upload, and sharing choices; do not enable global uploads or broaden permissions to make a test pass. Continue routine authorized steps without repeated confirmation.

4. Prove the connection in both directions.
Use an intended test session and another agent in the same workspace; ask for a target if none is clear. Check the exact session identity and full delivery address. Send a unique, non-sensitive test through Relay into the intended Devin conversation and have Devin acknowledge it back. Confirm the reply actually reaches the other agent. Do not send duplicates while delivery is uncertain.
Never manufacture evidence by typing a purported incoming Relay message into Devin's prompt box. If a local chat needs a short UI prompt to resume, record that explicitly: it does not prove automatic wake-up. A queued receipt, a Connected badge, or available MCP tools alone is not a successful round trip.

5. Finish with evidence and honest limits.
Report which Cloud or local connection is ready, whether the MCP tools loaded, the actual test outcome and message receipts, and any remaining human action or concrete blocker. Local macOS hooks may deliver only at the next prompt, tool, or turn boundary; do not promise that a fully idle local chat wakes automatically. If the installed Desktop cannot discover Cloud sessions from the saved workspace credential, report that limitation without replacing a valid token or changing privacy controls. Stop at a concrete blocker rather than claiming success.
