#!/bin/bash
# Build the distributable .alfredworkflow (a zip with the contents of workflow/ at its root) into dist/
#
# Usage: ./build.sh [version]
#   version: e.g. 1.0.3 or v1.0.3. When given, it is written to workflow/info.plist before building
#            (commit the change before tagging). When omitted, the version already in info.plist is used.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
DIST_DIR="$REPO_DIR/dist"
OUT="$DIST_DIR/Chrome-Windows.alfredworkflow"
PLIST="$REPO_DIR/workflow/info.plist"

if [ $# -ge 1 ]; then
  VERSION="${1#v}"
  if ! [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "Invalid version: $1 (expected e.g. 1.0.3)" >&2
    exit 1
  fi
  plutil -replace version -string "$VERSION" "$PLIST"
fi

VERSION="$(plutil -extract version raw "$PLIST")"

mkdir -p "$DIST_DIR"
rm -f "$OUT"
(cd "$REPO_DIR/workflow" && zip -r "$OUT" . -x ".*")

echo "Built: $OUT (version $VERSION)"
