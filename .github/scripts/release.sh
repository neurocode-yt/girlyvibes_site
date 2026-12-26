#!/usr/bin/env bash
# Only called by the production environment after the independent site build.
set -euo pipefail
domain=girly-vibes.com
project=girlyvibesyt
[[ "$GITHUB_REF" == refs/heads/main && "$GITHUB_REPOSITORY" == neurocode-yt/girlyvibes_site ]]
[[ "$GITHUB_SHA" =~ ^[0-9a-f]{40}$ && "$(git rev-parse HEAD)" == "$GITHUB_SHA" ]]
if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  echo "::error::Save VERCEL_TOKEN in the production environment. No deployment was attempted."
  exit 1
fi

# Keep the token off the command line and never follow API redirects.
api() {
  printf 'Authorization: Bearer %s\n' "$VERCEL_TOKEN" |
    curl --silent --show-error --fail --max-time 30 --retry 2 --header @- "https://api.vercel.com/$1"
}
require_current_head() {
  local head
  head=$(git ls-remote --exit-code https://github.com/neurocode-yt/girlyvibes_site.git refs/heads/main | cut -f1)
  [[ "$head" == "$GITHUB_SHA" ]] || { echo "::error::A newer commit is on main. Stopping this run."; exit 1; }
}
live_deployment() {
  api "v4/aliases/$domain" | jq -er --arg id "$VERCEL_PROJECT_ID" --arg host "$domain" '
    select(.projectId == $id and .alias == $host) | .deploymentId | select(test("^dpl_[A-Za-z0-9]+$"))'
}

case "${1:-}" in
  prepare)
    require_current_head
    # The production token selects its team. Never create a new project.
    info=$(api "v9/projects/$project" | jq -ec --arg name "$project" '
      select(.name == $name) | {id,accountId}')
    VERCEL_PROJECT_ID=$(jq -er '.id | select(test("^prj_[A-Za-z0-9]+$"))' <<<"$info")
    VERCEL_ORG_ID=$(jq -er '.accountId | select(test("^team_[A-Za-z0-9]+$"))' <<<"$info")
    export VERCEL_PROJECT_ID VERCEL_ORG_ID
    previous=$(live_deployment)
    printf 'Previous deployment for rollback: `%s`\n' "$previous" >> "$GITHUB_STEP_SUMMARY"
    printf 'VERCEL_PROJECT_ID=%s\nVERCEL_ORG_ID=%s\nPREVIOUS_DEPLOYMENT=%s\n' \
      "$VERCEL_PROJECT_ID" "$VERCEL_ORG_ID" "$previous" >> "$GITHUB_ENV"
    vercel pull --yes --environment=production
    jq -e --arg p "$VERCEL_PROJECT_ID" --arg t "$VERCEL_ORG_ID" \
      '.projectId == $p and .orgId == $t' .vercel/project.json >/dev/null
    ;;
  publish)
    require_current_head
    [[ "$(live_deployment)" == "$PREVIOUS_DEPLOYMENT" ]]
    # CLI output is JSON on non-interactive runners. Accept only a deployment ID or host.
    result=$(vercel deploy --prebuilt --prod --skip-domain --yes --json --meta "releaseCommit=$GITHUB_SHA")
    ref=$(jq -er '
      .deployment.id // .deploymentId // .id // .deployment.url // .url // .deploymentUrl |
      sub("^https://";"") | sub("/$";"") |
      select(test("^dpl_[A-Za-z0-9]+$|^[a-zA-Z0-9-]+[.]vercel[.]app$"))' <<<"$result")
    staged=$(api "v13/deployments/$ref" | jq -er \
      --arg p "$VERCEL_PROJECT_ID" --arg rev "$GITHUB_SHA" '
      select(.projectId == $p and .readyState == "READY" and .target == "production"
        and .meta.releaseCommit == $rev) | .id | select(test("^dpl_[A-Za-z0-9]+$"))')
    # Do not overwrite an intervening manual release or publish an outdated build.
    require_current_head
    [[ "$(live_deployment)" == "$PREVIOUS_DEPLOYMENT" ]]
    vercel promote "$staged" --yes
    for attempt in {1..12}; do
      if [[ "$(live_deployment)" == "$staged" ]] &&
        curl -fsSL --max-time 15 --proto '=https' "https://$domain/deployment-check.txt?rev=$GITHUB_SHA" |
          cmp -s public/deployment-check.txt -; then
        printf 'Verified production deployment `%s` at https://%s\n' "$staged" "$domain" >> "$GITHUB_STEP_SUMMARY"
        exit 0
      fi
      sleep 5
    done
    echo "::error::Promotion needs review. Check the live alias and the previous deployment in this run summary."
    exit 1
    ;;
  *) echo "Expected prepare or publish" >&2; exit 2 ;;
esac
