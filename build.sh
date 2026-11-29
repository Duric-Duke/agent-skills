#!/usr/bin/env bash
# Build versions for AIs that take one prompt or one knowledge file.
# Writes dist/ALL-IN-ONE.md (every skill and playbook) and dist/AGENTS-snippet.md.
# Run after editing any skill:  ./build.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; out="$here/dist"; mkdir -p "$out"
strip() { awk 'BEGIN{f=0} NR==1&&/^---$/{f=1;next} f&&/^---$/{f=0;next} !f' "$1"; }
{
  echo "# Agent skills: all in one"
  echo
  echo "Each section below is one skill. Use the one whose description matches the task."
  for d in "$here"/skills/*/; do
    n=$(basename "$d")
    echo; echo "---"; echo
    desc=$(grep -m1 '^description:' "$d/SKILL.md" | sed 's/^description: //')
    echo "<!-- skill: $n -->"; echo "> **When to use:** $desc"; echo
    strip "$d/SKILL.md"
    if [ -d "$d/playbooks" ]; then for p in "$d"/playbooks/*.md; do echo; cat "$p"; done; fi
  done
} > "$out/ALL-IN-ONE.md"
{
  echo "## Agent skills"
  echo
  echo "Skills live in \`.agent-skills/skills/<name>/SKILL.md\`. Before a task, read the skill whose description fits:"
  echo
  for d in "$here"/skills/*/; do
    n=$(basename "$d"); desc=$(grep -m1 '^description:' "$d/SKILL.md" | sed 's/^description: //')
    echo "- **$n**: $desc"
  done
} > "$out/AGENTS-snippet.md"
echo "built dist/ALL-IN-ONE.md ($(wc -c < "$out/ALL-IN-ONE.md") bytes) and dist/AGENTS-snippet.md"
