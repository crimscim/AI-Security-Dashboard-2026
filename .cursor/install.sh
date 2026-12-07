#!/usr/bin/env bash
# Idempotent Cloud Agent bootstrap for the 2026 SaaS workspace.
# Runs from /agent after checkout. Safe to run more than once.
set -euo pipefail

PROD_REQ="/agent/repos/AI-Productivity-SaaS-2026/requirements.txt"
if [ -f "$PROD_REQ" ]; then
  python3 -m pip install --user --disable-pip-version-check -r "$PROD_REQ"
fi

# Node ships through nvm on the default image and is loaded from ~/.bashrc.
# Put it on the default PATH so shells that skip rc files can run the dashboard.
if [ ! -x /usr/local/bin/node ] && [ -d "${HOME}/.nvm/versions/node" ]; then
  nvm_node="$(ls -d "${HOME}/.nvm/versions/node/"*/bin/node 2>/dev/null | sort -V | tail -n 1 || true)"
  if [ -n "${nvm_node}" ] && [ -x "${nvm_node}" ]; then
    bin_dir="$(dirname "${nvm_node}")"
    sudo ln -sfn "${nvm_node}" /usr/local/bin/node
    if [ -x "${bin_dir}/npm" ]; then
      sudo ln -sfn "${bin_dir}/npm" /usr/local/bin/npm
    fi
    if [ -x "${bin_dir}/npx" ]; then
      sudo ln -sfn "${bin_dir}/npx" /usr/local/bin/npx
    fi
  fi
fi

command -v python3 >/dev/null
command -v node >/dev/null
python3 -c 'import importlib.metadata as metadata; import flask, openai, pandas; print("deps", metadata.version("flask"), metadata.version("openai"), metadata.version("pandas"))'
