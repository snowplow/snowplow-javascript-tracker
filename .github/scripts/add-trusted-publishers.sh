#!/usr/bin/env bash
#
# Let this repository's publish.yml publish to npm, for every package in
# rush.json or only the ones given.
#
#   add-trusted-publishers.sh [--dry-run] [package...]
#
# Needs npm 11.15.0 or later and `npm login` as a maintainer with 2FA. At the
# first 2FA prompt, choose to skip 2FA for the next 5 minutes.
#
# npm removes a trusted publisher that isn't used within 2 days, so run this
# right before a release.

set -euo pipefail

rush_json="$(dirname "$0")/../../rush.json"
options=(
  --repo snowplow/snowplow-javascript-tracker
  --file publish.yml
  --env release
  --allow-publish
  --yes
)

if [[ "${1:-}" == --dry-run ]]; then
  options+=(--dry-run)
  shift
fi

if [[ "${1:-}" == -* ]]; then
  echo "Unknown option: $1" >&2
  exit 1
fi

packages=("$@")
if [[ ${#packages[@]} -eq 0 ]]; then
  while read -r name; do packages+=("$name"); done \
    < <(sed -nE 's/^[[:space:]]*"packageName":[[:space:]]*"([^"]+)".*/\1/p' "$rush_json")
fi

failed=()
for package in "${packages[@]}"; do
  npm trust github "$package" "${options[@]}" || failed+=("$package")
  sleep 2 # npm's advice, to avoid rate limits
done

echo "Added $((${#packages[@]} - ${#failed[@]})) of ${#packages[@]}"
if [[ ${#failed[@]} -gt 0 ]]; then
  printf 'Failed: %s\n' "${failed[@]}"
  exit 1
fi
