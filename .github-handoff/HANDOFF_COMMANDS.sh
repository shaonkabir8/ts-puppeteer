#!/usr/bin/env bash
# ============================================================
# GITHUB HANDOFF SCRIPT
# Run this as the repository owner (shaonkabir8) with a valid
# GitHub PAT that has: repo (read+write), issues, pull_requests
#
# Usage:
#   export GITHUB_TOKEN=<your-PAT>
#   bash .github-handoff/HANDOFF_COMMANDS.sh
# ============================================================
set -euo pipefail

REPO="shaonkabir8/ts-puppeteer"
BRANCH="feat/scaffold-automation-migration"
BASE_BRANCH="master"

echo "=== Step 1: Authenticate gh CLI ==="
gh auth status || gh auth login --with-token <<< "$GITHUB_TOKEN"

echo ""
echo "=== Step 2: Configure git remote with token ==="
git remote set-url origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${REPO}.git"

echo ""
echo "=== Step 3: Push feature branch ==="
git push -u origin "$BRANCH"

# Verify push
git ls-remote --heads origin "$BRANCH"

echo ""
echo "=== Step 4: Create GitHub Issue ==="
ISSUE_URL=$(gh issue create \
  --repo "$REPO" \
  --title "feat: migrate package identity to scaffold-automation and add provider architecture docs" \
  --body-file ".github-handoff/ISSUE_BODY.md" \
  --label "documentation,enhancement")
echo "Issue created: $ISSUE_URL"
ISSUE_NUMBER=$(echo "$ISSUE_URL" | grep -oE '[0-9]+$')

echo ""
echo "=== Step 5: Update PR body with correct issue number ==="
sed -i "s/Closes #ISSUE_NUMBER/Closes #${ISSUE_NUMBER}/" .github-handoff/PR_BODY.md

echo ""
echo "=== Step 6: Create Pull Request ==="
PR_URL=$(gh pr create \
  --repo "$REPO" \
  --base "$BASE_BRANCH" \
  --head "$BRANCH" \
  --title "feat: migrate package identity to scaffold-automation (ts-puppeteer provider preserved)" \
  --body-file ".github-handoff/PR_BODY.md")
echo "PR created: $PR_URL"

echo ""
echo "=== Step 7: Final verification ==="
git status --short
git branch -vv
git log --oneline --decorate -4
echo ""
echo "Issue: $ISSUE_URL"
echo "PR:    $PR_URL"
echo ""
echo "PR READY — MANUAL REVIEW AND MERGE REQUIRED."
echo "DO NOT AUTO-MERGE."
