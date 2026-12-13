#!/bin/sh
# One-time setup for a checkout or worktree: enable the repository hooks.
set -eu
cd "$(dirname "$0")/.."
git config core.hooksPath .githooks
echo "Hooks enabled. Install Python 3 and Gitleaks 8.30.1 before committing."
