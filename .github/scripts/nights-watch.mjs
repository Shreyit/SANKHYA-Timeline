// nights-watch: tracks a finished workflow run on main (see watch-issues.mjs).
// Env: GH_TOKEN, GITHUB_REPOSITORY, WATCH_NAME, WATCH_CONCLUSION, WATCH_RUN_ID, WATCH_BRANCH.
import { track } from './watch-issues.mjs'

const { WATCH_NAME: name, WATCH_CONCLUSION: conclusion, WATCH_RUN_ID: runId, WATCH_BRANCH: branch } = process.env
track({ name, runId, branch, ok: ['success', 'skipped', 'neutral'].includes(conclusion) })
