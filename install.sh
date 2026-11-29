#!/usr/bin/env bash
# Install these skills for Claude Code (~/.claude/skills) or into a project (.claude/skills).
# Usage: ./install.sh            -> all skills, for your user
#        ./install.sh --project  -> all skills, into ./.claude/skills of the current folder
#        ./install.sh site-steward device-check   -> only the named skills
# Re-running updates them. Nothing outside the target skills folder is touched.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
dest="$HOME/.claude/skills"
names=()
for a in "$@"; do
  case "$a" in
    --project) dest="$PWD/.claude/skills" ;;
    -h|--help) sed -n '2,6p' "$0"; exit 0 ;;
    *) names+=("$a") ;;
  esac
done
[ ${#names[@]} -eq 0 ] && for d in "$here"/skills/*/; do names+=("$(basename "$d")"); done
mkdir -p "$dest"
for n in "${names[@]}"; do
  [ -f "$here/skills/$n/SKILL.md" ] || { echo "no skill named '$n'"; exit 1; }
  rm -rf "${dest:?}/$n"
  cp -R "$here/skills/$n" "$dest/$n"
  echo "installed $n -> $dest/$n"
done
echo "Done. Start a new Claude Code session to load them."
