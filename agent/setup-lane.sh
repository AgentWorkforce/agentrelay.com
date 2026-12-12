#!/bin/bash
# layered-product lane setup, run as root at the end of kit/setup.sh. Idempotent.
# Maintains lightweight sparse checkouts of cross-repo product repos under
# /home/agent/sparse/<repo> so the 80 GiB root volume stays lean while giving
# the lead and its workers read context across the platform.
set -euo pipefail

SPARSE_REPOS=(
  "AgentWorkforce/relay"
  "AgentWorkforce/relay-control"
  "AgentWorkforce/relayhistory"
  "AgentWorkforce/relayhistory-pipeline"
  "AgentWorkforce/relaycast"
  "AgentWorkforce/relayfile"
)

sudo -H -u agent mkdir -p /home/agent/sparse /home/agent/state

if [ -x /usr/local/bin/gh ] && [ -s /run/agent-host/gh-token ]; then
  for repo in "${SPARSE_REPOS[@]}"; do
    name=${repo##*/}
    dir="/home/agent/sparse/$name"
    if [ ! -d "$dir/.git" ]; then
      if ! sudo -H -u agent git clone --filter=blob:none --no-checkout --sparse "https://github.com/$repo.git" "$dir" 2>/dev/null; then
        echo "warning: sparse clone failed for $repo; will retry on next setup" >&2
        rm -rf "$dir"
        continue
      fi
      sudo -H -u agent git -C "$dir" sparse-checkout init --no-cone >/dev/null 2>&1 || true
      sudo -H -u agent git -C "$dir" sparse-checkout set \
        '/README*' '/AGENTS.md' '/CLAUDE.md' '/docs/**' '/specs/**' '/packages/*/README*' '/*/README*' \
        >/dev/null 2>&1 || true
      sudo -H -u agent git -C "$dir" checkout >/dev/null 2>&1 || true
    else
      sudo -H -u agent git -C "$dir" fetch -q --depth=1 origin 2>/dev/null || true
    fi
  done
else
  echo "setup-lane: GitHub token not ready yet; skipping sparse checkouts this pass" >&2
fi
