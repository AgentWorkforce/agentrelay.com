#!/usr/bin/env bash
# Create the Okta app for Agent Relay sign-in, assign a group, and store the
# client secret in the cluster. Run by your Okta admin, from the
# agent-relay-install folder, with kubectl access to the cluster.
#
#   OKTA_ORG=https://<your-org>.okta.com \
#   APP_DOMAIN=<app hostname, e.g. ar.example.com> \
#   OKTA_GROUP='<Okta group allowed to sign in>' \
#   ALLOWED_DOMAIN=<email domain, e.g. example.com> \
#     bash okta-setup.sh
#
# The issuer is the org authorization server (OKTA_ORG). To use a custom
# authorization server, also set OKTA_ISSUER=https://<your-org>.okta.com/oauth2/<id>;
# it then needs an access policy and rule allowing the Authorization Code grant
# for this app, or every sign-in fails with "no_matching_policy" (the script
# stops before creating anything if that server has no access policy).
# Run it once: it refuses if an active app labelled "Agent Relay" already exists.
#
# The client secret goes into the existing Secret agent-relay-secrets as ONE
# key, oidc-client-secret, with a merge patch. Every other key in that Secret
# is left exactly as it is: the script never rebuilds the Secret from local
# files (an installer may keep keys such as selfhost-encryption-key only in the
# cluster), and it stops before creating anything in Okta if the update would
# change or remove any other key. NAMESPACE selects the namespace (default
# agent-relay).
#
# It asks for an Okta API token (Okta Admin > Security > API > Tokens) without
# echoing it. The token and the client secret are never printed. Needs curl,
# jq and kubectl.
set -euo pipefail
: "${OKTA_ORG:?set OKTA_ORG}" "${APP_DOMAIN:?set APP_DOMAIN}" "${OKTA_GROUP:?set OKTA_GROUP}" "${ALLOWED_DOMAIN:?set ALLOWED_DOMAIN}"
for t in curl jq kubectl; do command -v "$t" >/dev/null || { echo "$t is not installed" >&2; exit 1; }; done
OKTA_ORG="${OKTA_ORG%/}"
NS="${NAMESPACE:-agent-relay}"
SECRET=agent-relay-secrets
KEY=oidc-client-secret
DIR="$HOME/.agent-relay-install/secret-files/$SECRET"
WORK="$(mktemp -d)"; chmod 700 "$WORK"; trap 'rm -rf "$WORK"' EXIT

# Every key except oidc-client-secret, as a digest (values are never printed).
others() { jq -S --arg k "$KEY" '.data // {} | del(.[$k])' "$1"; }
patch_file() { # value file -> merge patch that sets only oidc-client-secret
  jq -n --rawfile s "$1" --arg k "$KEY" '{data: {($k): ($s | @base64)}}' > "$WORK/patch.json"
}
check_kept() { # before.json after.json what
  local lost
  lost="$(jq -r -n --slurpfile b "$1" --slurpfile a "$2" '($b[0].data // {} | keys) - ($a[0].data // {} | keys) | join(" ")')"
  if [ -n "$lost" ] || [ "$(others "$1")" != "$(others "$2")" ]; then
    echo "REFUSED: $3 would remove or change other keys in Secret $SECRET${lost:+ (missing: $lost)}." >&2
    echo "Nothing was changed by this step. Check the Secret with: kubectl -n $NS get secret $SECRET -o json | jq '.data | keys'" >&2
    exit 1
  fi
}

# 0. The cluster first, before anything is created in Okta: the Secret must
# exist (it is created by the install), and a server-side dry run of the patch
# must keep every key it already has.
echo "kubectl context: $(kubectl config current-context 2>/dev/null || echo unknown), namespace $NS"
kubectl -n "$NS" get secret "$SECRET" -o json > "$WORK/before.json" 2>/dev/null ||
  { echo "no Secret $SECRET in namespace $NS: finish the install first (it creates that Secret)" >&2; exit 1; }
echo "Secret $SECRET has $(jq '.data // {} | length' "$WORK/before.json") keys; only $KEY will be set"
printf 'dry-run' > "$WORK/placeholder"; patch_file "$WORK/placeholder"
kubectl -n "$NS" patch secret "$SECRET" --type merge --patch-file "$WORK/patch.json" \
  --dry-run=server -o json > "$WORK/dry.json" ||
  { echo "kubectl can't update Secret $SECRET (dry run failed): check your access" >&2; exit 1; }
check_kept "$WORK/before.json" "$WORK/dry.json" "the update"
if jq -e --arg k "$KEY" '.data[$k]' "$WORK/before.json" >/dev/null; then
  echo "note: $SECRET already has $KEY; it will be replaced by the new app's secret"
fi

read -rs -p 'Okta API token: ' OKTA_TOKEN; [ -t 0 ] && echo
CFG="$WORK/curl.cfg"
printf 'header = "Authorization: SSWS %s"\n' "$OKTA_TOKEN" > "$CFG"; unset OKTA_TOKEN
okta() { curl -fsS -K "$CFG" -H 'Accept: application/json' -H 'Content-Type: application/json' "$@"; }

# 1. Issuer: the org authorization server, which needs no extra Okta setup.
# Set OKTA_ISSUER to use a custom authorization server instead (for example
# $OKTA_ORG/oauth2/default); it must have an access policy that allows this app.
ISSUER="${OKTA_ISSUER:-$OKTA_ORG}"
ISSUER="${ISSUER%/}"
curl -fsS -o /dev/null "$ISSUER/.well-known/openid-configuration" ||
  { echo "no OpenID configuration at $ISSUER" >&2; exit 1; }
echo "issuer: $ISSUER"
if [ "$ISSUER" != "$OKTA_ORG" ]; then
  AS_ID="${ISSUER##*/oauth2/}"
  POLICIES="$(okta "$OKTA_ORG/api/v1/authorizationServers/$AS_ID/policies" 2>/dev/null)" || POLICIES=unknown
  if [ "$POLICIES" = "[]" ]; then
    echo "authorization server $AS_ID has no access policy, so every sign-in would fail." >&2
    echo "Add an access policy and rule for this app in Okta, or unset OKTA_ISSUER to use the org issuer." >&2
    exit 1
  fi
fi

# Run once: a second run would create a second app and replace the stored secret.
EXISTING="$(okta -G "$OKTA_ORG/api/v1/apps" --data-urlencode 'q=Agent Relay' --data-urlencode 'limit=200' |
  jq -r '[.[] | select(.label == "Agent Relay" and .status == "ACTIVE")][0].id // empty')"
[ -z "$EXISTING" ] || { echo "an active Okta app labelled \"Agent Relay\" already exists ($EXISTING). To start over, deactivate and delete it in Okta first." >&2; exit 1; }

# 2. The group must exist.
GROUP_ID="$(okta -G "$OKTA_ORG/api/v1/groups" --data-urlencode "q=$OKTA_GROUP" |
  jq -r --arg n "$OKTA_GROUP" '[.[] | select(.profile.name == $n)][0].id // empty')"
[ -n "$GROUP_ID" ] || { echo "Okta group '$OKTA_GROUP' not found" >&2; exit 1; }

# 3. Create the app (OIDC web app, authorization code).
APP="$(jq -n --arg d "$APP_DOMAIN" '{
  name: "oidc_client", label: "Agent Relay", signOnMode: "OPENID_CONNECT",
  credentials: {oauthClient: {token_endpoint_auth_method: "client_secret_basic"}},
  settings: {oauthClient: {
    client_uri: ("https://" + $d),
    redirect_uris: [("https://" + $d + "/login/oidc/callback")],
    response_types: ["code"], grant_types: ["authorization_code"],
    application_type: "web", consent_method: "TRUSTED"}}}' |
  okta -X POST "$OKTA_ORG/api/v1/apps" --data-binary @-)"
APP_ID="$(jq -r .id <<<"$APP")"
CLIENT_ID="$(jq -r .credentials.oauthClient.client_id <<<"$APP")"
echo "app created: $APP_ID (client id $CLIENT_ID)"

# 4. Assign the group.
okta -X PUT "$OKTA_ORG/api/v1/apps/$APP_ID/groups/$GROUP_ID" --data-binary '{}' >/dev/null
echo "group assigned: $OKTA_GROUP"

# 5. Store the client secret: one key, merge patch. A merge patch only sets the
# keys it names, so the Secret's other keys stay as they are (checked below).
# Never rebuild this Secret with "kubectl create secret --from-file | kubectl
# replace": it holds keys that may exist only in the cluster.
( umask 077; jq -jr .credentials.oauthClient.client_secret <<<"$APP" > "$WORK/client-secret" )
unset APP
patch_file "$WORK/client-secret"
kubectl -n "$NS" get secret "$SECRET" -o json > "$WORK/before.json"
kubectl -n "$NS" patch secret "$SECRET" --type merge --patch-file "$WORK/patch.json" >/dev/null
kubectl -n "$NS" get secret "$SECRET" -o json > "$WORK/after.json"
check_kept "$WORK/before.json" "$WORK/after.json" "storing the client secret"
cmp -s <(jq -jr --arg k "$KEY" '.data[$k] | @base64d' "$WORK/after.json") "$WORK/client-secret" ||
  { echo "Secret $SECRET does not hold the new $KEY; store it by hand (see the Okta guide, console steps)" >&2; exit 1; }
# A backup copy beside the install's other credential files.
( umask 077; mkdir -p "$DIR"; cp "$WORK/client-secret" "$DIR/$KEY" )
echo "client secret stored in Secret $SECRET (key $KEY; its other $(jq '.data | length - 1' "$WORK/after.json") keys unchanged)"

cat <<EOF

Next, in values.yaml under relay-control:
  in secretKeys:, add
    oidcClientSecret: $KEY
  in auth:, add
    oidc:
      issuer: $ISSUER
      clientId: $CLIENT_ID
      allowedDomains: [$ALLOWED_DOMAIN]
      displayName: Okta
    autoJoinDomains: [$ALLOWED_DOMAIN]   # beside oidc:, lets these users join without an invite

Then run the helm upgrade from step 11 of the install guide (agentrelay.com/docs/self-hosting).
Back up ~/.agent-relay-install again: it now holds the Okta client secret ($DIR/$KEY).
EOF
