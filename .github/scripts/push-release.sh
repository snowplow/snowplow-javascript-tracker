#!/usr/bin/env bash
#
# Tag a published release and, for a stable one, push its version bump to master.
# Safe to run again: everything goes in one atomic push, and tags that already
# exist are left alone.
#
# Needs RELEASE_TYPE, VERSION and SOURCE_SHA, plus BUNDLE for a stable release.

set -euo pipefail

# The only files a release commit may change.
readonly ALLOWED_RE='^(api-docs/docs/|common/changes/|common/config/rush/version-policies\.json$|(libraries|plugins|trackers)/[^/]+/(package\.json|CHANGELOG\.(json|md))$)'

tag() {
  if ! git rev-parse --quiet --verify "refs/tags/$1" > /dev/null; then
    git tag -a "$1" -m "$2" "$commit"
  fi
  refs+=("refs/tags/$1")
}

refs=()

if [[ "$RELEASE_TYPE" == stable ]]; then
  git fetch --quiet "$BUNDLE" HEAD
  commit="$(git rev-parse FETCH_HEAD)"

  git merge-base --is-ancestor "$SOURCE_SHA" "$commit"
  if unexpected="$(git diff --no-renames --name-only "$SOURCE_SHA" "$commit" | grep -vE "$ALLOWED_RE")"; then
    echo "::error::The release commits change unexpected files:"
    echo "$unexpected"
    exit 1
  fi

  git fetch --quiet origin master
  git checkout --quiet --detach FETCH_HEAD
  git merge --ff --no-verify -m "Merge branch 'release/$VERSION'" "$commit"
  refs+=("HEAD:refs/heads/master")

  while read -r name; do
    tag "${name}_v$VERSION" "$name v$VERSION"
  done < <(sed -nE 's/^[[:space:]]*"packageName":[[:space:]]*"([^"]+)".*/\1/p' rush.json)
else
  git fetch --quiet origin "$SOURCE_SHA"
  commit="$SOURCE_SHA"
fi

tag "$VERSION" "Version $VERSION"

git push --atomic --no-verify origin "${refs[@]}"
