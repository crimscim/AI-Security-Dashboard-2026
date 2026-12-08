#!/usr/bin/env bash
# Idempotent Cloud Agent bootstrap for the 2026 SaaS workspace.
# Runs from /agent after checkout. Safe to run more than once.
set -euo pipefail

link_into_usr_local() {
  local source_path="$1"
  local name
  name="$(basename "$source_path")"
  if [ ! -e "/usr/local/bin/${name}" ]; then
    sudo ln -sfn "$source_path" "/usr/local/bin/${name}"
  fi
}

link_user_bin() {
  if [ -d "${HOME}/.local/bin" ]; then
    shopt -s nullglob
    for cmd in "${HOME}/.local/bin"/*; do
      if [ -x "$cmd" ] && [ ! -d "$cmd" ]; then
        link_into_usr_local "$cmd"
      fi
    done
    shopt -u nullglob
  fi
}

# Both Python repos run `python3 -m pytest`. Productivity also lists
# planned runtime packages; the current apps do not import them.
python3 -m pip install --user --disable-pip-version-check pytest

PROD_REQ="/agent/repos/AI-Productivity-SaaS-2026/requirements.txt"
if [ -f "$PROD_REQ" ]; then
  python3 -m pip install --user --disable-pip-version-check -r "$PROD_REQ"
  python3 -c 'import importlib.metadata as metadata; import flask, openai, pandas; print("deps", metadata.version("flask"), metadata.version("openai"), metadata.version("pandas"))'
fi

link_user_bin

if [ ! -x /usr/local/bin/node ] && [ -d "${HOME}/.nvm/versions/node" ]; then
  shopt -s nullglob
  nvm_nodes=("${HOME}/.nvm/versions/node/"*/bin/node)
  shopt -u nullglob
  if [ "${#nvm_nodes[@]}" -gt 0 ]; then
    nvm_node="$(printf '%s\n' "${nvm_nodes[@]}" | sort -V | tail -n 1)"
    if [ -x "$nvm_node" ]; then
      bin_dir="$(dirname "$nvm_node")"
      link_into_usr_local "$nvm_node"
      if [ -x "${bin_dir}/npm" ]; then
        link_into_usr_local "${bin_dir}/npm"
      fi
      if [ -x "${bin_dir}/npx" ]; then
        link_into_usr_local "${bin_dir}/npx"
      fi
    fi
  fi
fi

command -v python3 >/dev/null
command -v node >/dev/null
python3 -m pytest --version
node -e 'const major = Number(process.versions.node.split(".")[0]); if (!(major >= 22)) { console.error("Node.js " + process.versions.node + " is below 22"); process.exit(1); } console.log("node", process.versions.node);'
