# Changelog

All notable changes to `@testdino/mcp` are documented here.

## 2.4.0

### Added

- **Shared step groups**: `list_shared_step_groups`, `get_shared_step_group`,
  `create_shared_step_group` and `update_shared_step_group` list, open, create,
  edit, archive and restore reusable steps. `create_manual_test_case` and
  `update_manual_test_case` place a group among a case's own steps with
  `sharedGroupId`, and explain how to keep it when editing. Deleting a group
  stays in the web app.
- **`list_testruns`** filters by run tags (`by_run_tags`) and keeps or hides
  re-runs (`by_rerun`).
- **`list_testcase`** filters by run tags (`by_run_tags`), and
  `by_status: "flaky"` with `summary: true` lists which tests are flaky and how
  often over up to 90 days.
- **`get_debug_evidence`** takes failures from different runs in one call
  (`tests`).
- **`debug_testcase`** takes a date range (`by_time_interval`).

### Changed

- **Maestro and other test runners**: run details, test details, error
  clusters, audit context, re-run selection and `rerun_test` answer runs from
  Maestro and other runners in their own terms instead of Playwright's, and
  error clusters gain the `crash` category.
- **`get_org_details`** no longer describes extra executions as something you
  can buy; it lists the ones already paid for.
- **Tool descriptions, the `fix_run`, `fix_case` and `fix_flake` prompts and
  the skills guide** match the hosted MCP again.

### Removed

- **AI fixes for a single test**, as on the hosted MCP: `include_ai_insights`
  on `debug_testcase` and `testcase_id` on `get_ai_insights`. They are ignored
  if sent; use `get_debug_evidence` for one failing test.

## 2.3.0

The package is back in step with the hosted TestDino MCP: the same tools,
descriptions, parameters, refusals and connect-time guidance.

### Added

- **Release Readiness**: `list_readiness_releases`, `get_readiness_release`,
  `search_readiness_tests`, `set_readiness_critical` and
  `exclude_readiness_release_run` answer "can we ship this release?" and let
  you mark tests critical or leave a run out of the report.
- **Defect types**: `list_defect_types` and `set_defect_type` label why a
  failed test failed.
- **`run_selected_tests`** runs tests you pick on a branch in GitHub Actions.
  The first call only previews; a second call with the preview's
  `confirm_token` starts the run.
- **More manual test case tools**: `edit_manual_test_case_data` (test data),
  `copy_manual_test_case`, `reorder_manual_test_cases`,
  `bulk_update_manual_test_cases`, `restore_manual_test_case_version`,
  `update_manual_test_case_comment` and `update_manual_test_suite`.
- **Guidance when an agent connects**: the server sends the hosted MCP's short
  instructions (where to start, what needs a yes first).

### Changed

- **Every tool description and parameter now matches the hosted MCP**, among
  them: `health` reports `tokenAccess` (a read-only token is refused by tools
  that change data), `get_run_details` flags incomplete run data,
  `update_manual_test_case` moves a case with `updates.suiteId` and unlinks
  issues with `updates.removeIssues`, `list_testruns` `search` also matches a
  commit SHA prefix, and `get_rerun_selection` / `rerun_test` take
  `excludeTestIds`.
- **Sentry verdicts**: `list_testcase` filters failed tests by `by_sentry`
  (`app_error`, `likely_test_problem`, `not_checked`), and the run, test
  details and debug answers describe the `sentry` block they carry;
  `debug_testcase` `testrun_id` now also picks the run the verdict comes from.
- **A re-run or test run start that times out says it may have started** and
  how to check, instead of "TestDino could not be reached".
- **Empty text is sent as given** when creating a manual test case or suite,
  or linking an automated test, instead of being dropped.

## 2.2.5

### Fixed

- **`create_manual_test_case` warns before saving a likely duplicate**, as the
  hosted TestDino MCP does. If the project already has a case for the same
  flow, nothing is saved: the agent shows you the matching cases and asks.
  Answering "create it anyway" (`allowDuplicate`) or "I compared them, they
  are different" (`comparedCaseIds`) saves it.
- **`create_manual_test_case` saves test data and issue links**: `variables`,
  `datasets` and `issues` are now sent, the same as on the hosted MCP.
- **`list_manual_test_cases` accepts your project's own statuses**, such as
  "Needs Review", instead of refusing anything but active, draft and
  deprecated.

## 2.2.4

### Added

- **`health` shows a "Your access" card** in AI tools that render MCP Apps
  (Claude Desktop): your organizations and projects with your role in each,
  the token's expiry date and a warning from 7 days before it, and a link to
  manage tokens in TestDino. It is the same card as the hosted TestDino MCP
  and is served by it. The text answer is unchanged.
- **Test run tools show cards too**, the same as the hosted TestDino MCP:
  - tables for `list_testruns` and `list_testcase`, where clicking a run or a
    test opens it in TestDino;
  - summaries for `get_run_details`, `get_run_error_clusters`,
    `get_testcase_details`, `get_flake_verdict`, `get_rerun_selection` and
    `get_ai_insights`;
  - a receipt for `rerun_test` (started, waiting for your go-ahead, or
    refused and why).

- **Manual test case and automation link tools show cards too**: tables for
  `list_manual_test_cases`, `list_manual_test_suites` and
  `list_automated_tests`; summaries for `get_manual_test_case` and
  `get_test_case_links`; receipts for `create_manual_test_case`,
  `update_manual_test_case`, `create_manual_test_suite`,
  `link_automated_test`, `unlink_automated_test` and
  `bulk_link_automated_tests` ("8 of 10 automated tests linked").

- **Test Controls tools show cards too**: tables for each `list_test_controls`
  view (quarantined, released, critical, watched, candidates); summaries for
  `get_test_controls` and `get_quarantine`; receipts for `quarantine_tests`
  (including whether a dry run fits the quarantine limit),
  `update_quarantine`, `release_quarantine`, `set_test_critical`,
  `assign_test` and `watch_test`.

- **Organization, project and pull request tools show cards too**:
  `get_org_details` (plan, executions left, seats and projects),
  `get_project_details` (health, the most failing, flakiest and slowest tests)
  and `get_pull_requests` (each PR with its latest run, or one PR with its
  runs). Prices and CI config snippets are never shown.

- **Release, manual run and session tools show cards too**: tables for
  `list_releases`, `list_manual_runs`, `list_run_test_cases` and
  `list_sessions`; summaries for `get_release`, `get_manual_run` and
  `get_session`; receipts for `create_release`, `update_release`,
  `create_manual_run`, `update_manual_run`, `update_run_test_case`,
  `create_session` and `update_session`.

- **Integration tools show cards too**: `get_integration_status` (connected,
  and the default site and project), `connect_integration` (already connected,
  or open the link in the chat; the link itself is never drawn),
  `get_external_issue` (Jira, Linear and Asana issues in one table) and
  `create_external_issue` (the new issue, a draft preview, or created but not
  linked back).

  Cards never show emails, user ids, stack traces, logs, download links,
  shell commands, descriptions or steps. Text answers are unchanged.

- **`testcase_ids`** on `get_debug_evidence` and `get_trace_analysis`: several
  tests from one run in one call, with shared text sent once.
- **`find`** on `get_trace_analysis`: search an analysed trace without a
  download. It answers `not_available` until trace analysis is on.
- **`playwright_project`** on `debug_testcase` and `verify_fix`: picks one
  test when the same title runs under several Playwright projects. A `409
AMBIGUOUS_IDENTITY` now says to call again with it.

### Changed

- **Every tool now says plainly whether it reads, changes or deletes data,
  and whether it reaches outside TestDino.** `update_quarantine` and
  `assign_test` are now marked as changes that can overwrite what someone
  else set. Only `rerun_test`, `connect_integration`,
  `get_integration_status`, `create_external_issue` and
  `get_external_issue` are marked as reaching another system.
- Every card names a ChatGPT widget origin (`openai/widgetDomain`), which
  ChatGPT needs before an app with cards can be listed. Cards in Claude are
  unchanged.
- **`get_testcase_details` answers stay a readable size.** A batch stops at
  about 100,000 characters and lists each test left to ask for, with its run
  (`remaining`), instead of returning an answer too big for the AI tool to
  read.
- `get_run_details` now says what it returns: the run summary, not the list
  of tests (use `list_testcase` for those).
- **Errors say what to do.** A server error now carries a short hint (try
  again; contact support if it keeps failing), and an error page from a
  gateway is shown as a plain message instead of raw HTML.
- **`health` no longer asks to be called first in every session**, and no
  longer tells the AI tool to read the skills guide before any call. Call
  it when you need a project or organization ID. The guide is still there
  to open.
- Clearer wording for the audit context and the `debug_testcase` debugging
  checklist, the same as the hosted TestDino MCP.
- **An audit is saved to TestDino only after you agree.** The AI tool shows
  the findings and asks before calling `submit_audit_report`, unless you
  explicitly asked it to save the audit. If you say no, it doesn't ask again.
- **`list_testruns` says when it changed your request.** A `limit` other than
  10, 25, 50 or 100 is rounded to the nearest, and a filter it can't use is
  dropped; the answer now starts with `warnings` saying so, instead of
  silently returning a different set.
- `update_manual_run` and `update_session` now say first that closing a run
  or session is permanent and only happens when you ask for it.
- **`get_debug_evidence` is shorter by default.** It carries short debugging
  rules, the real error message, and the trace and error-context links.
  `include_instructions=true` returns the full procedure and the trace runbook.
- `get_run_error_clusters` names the new `setup` category (an e2e run that
  could not get started), and `get_trace_analysis` says `find` matches
  requests by file name and that no match does not prove the text is absent.

### Removed

- **`get_audit_report` no longer saves a report to a file** (`writeMarkdown`
  and `outputPath` are gone from it), so it stays read-only. A call that
  still passes them works as before, except that nothing is saved. Save the
  report's `markdownReport` yourself, or use `writeMarkdown` on
  `submit_audit_report`, which is unchanged.

## 2.2.3

### Added

- **`show_audit_report`** — shows a saved TestDino audit as a scorecard: the
  score and its band, where the points were lost, the top issues, and a link
  to the report in TestDino. In an AI tool that renders MCP Apps (Claude
  Desktop) it appears as an interactive card, the same card as the hosted
  TestDino MCP; everywhere else it is a one-paragraph summary. The card is
  served by the TestDino MCP, so the package never ships its own copy.

## 2.2.2

### Changed

- **Manual testing no longer offers attachments.** `create_manual_test_case`,
  `update_manual_test_case`, `update_run_test_case`, `create_manual_run`,
  `update_manual_run`, `create_session` and `update_session` match the hosted
  MCP: the TestDino server refuses attachments sent through MCP with a clear
  error before anything is saved. Add files in the TestDino UI.
- `get_external_issue`, `list_test_controls`, `quarantine_tests` and
  `update_quarantine` take the hosted limits and descriptions.

## 2.2.1

### Added

- **`get_org_details`** — an organization's plan, executions limit / used /
  remaining and reset date, seats and projects against the plan, extra
  executions on offer and active, what happens when executions run out and
  what to do, the projects your token can see, and per-project test health.
- **`get_project_details`** — one project's health summary, executions used
  this period, connected integrations (connected / healthy only), branch →
  environment mapping, branches / environments / tags seen, the top 10
  flakiest, slowest, failing, chronically broken and slowing tests, tag health
  and CI suggestions.
- **`get_pull_requests`** — the newest pull requests of the project's connected
  repo with their latest test run, or one pull request with its branches, merge
  state, size and latest test runs.

All three are read-only and need the TestDino backend released on the same day.

## 2.2.0

The package now exposes exactly what the hosted TestDino MCP exposes — the same
tools, descriptions, parameters, prompts and skills guide — and answers every
call the way the hosted server does. Only the audit report file arguments
(`markdownReportPath` / `writeMarkdown` / `outputPath`), which need the local
disk, stay package-only.

### Breaking

- **Errors are tool results, not protocol errors.** A refused or failed call
  returns `isError: true` with the server's JSON body and its `statusCode`,
  instead of throwing `Failed to …: API request failed: 404 …`. Clients that
  caught the thrown error should read `isError` instead.
- **Arguments are validated before any request.** A wrong type, a missing
  required argument or an out-of-range value is refused with
  `Input validation error`, in the hosted server's words and order; an argument
  a tool does not declare is ignored. Before, some of these were sent anyway —
  `limit: "ten"` was silently dropped.
- **Attachments are no longer read from local paths.** Manual test case
  attachments must be objects, as on the hosted server; a path is refused. The
  server never stored files sent this way (a case-level attachment is refused
  with `400`, a step attachment is dropped), so add files in the TestDino UI.
- **`health` returns JSON** (user, organizations, projects, token expiry), not a
  Markdown summary.
- **Results are compact JSON** with `structuredContent`, as on the hosted server.
- `debug_testcase` and `get_testcase_details` no longer add `_agent_guidance`.
- `get_external_issue` reads all ids in one call and returns the provider's
  answer; it no longer wraps each id's error in a successful `issues` list.
- `submit_audit_report` no longer requires `score` (TestDino computes it) and
  sends `findings` as given; the server checks `orgId` and normalizes categories.
- `list_testcase` without a run scope returns the server's warning instead of
  refusing locally.
- The legacy guide URI `testdino://docs/skill.md` is gone; use
  `testdino://skills/guide`.

### Added

- **Test Controls**: `list_test_controls`, `get_test_controls`,
  `get_quarantine`, `quarantine_tests`, `update_quarantine`,
  `release_quarantine`, `set_test_critical`, `assign_test`, `watch_test`, and a
  `by_test_controls` filter on `list_testruns` and `list_testcase`.
- **Prompts** `fix_run`, `fix_case`, `fix_flake` and `optimize_swarm`, beside `testdino_guide`.
- **Swarm runs**: `list_testcase` takes `by_machine` (one machine's cases); `get_run_details` describes the per-machine fields.
- Every tool carries the hosted `title` and its read-only / destructive
  annotations, so clients that honour them ask before a destructive call.

### Changed

- The skills guide is the hosted guide, word for word.

## 2.1.0 (2026-10-10)

### Added

- **Re-run a run's failures from your agent.** Two tools, and they work as a
  pair: `get_rerun_selection` says what a re-run would execute and what
  starting it would do, `rerun_test` starts it.
  - `get_rerun_selection` returns the exact Playwright `--test-list` lines, how
    many of the run's tests are selected, and the CLI command that runs the
    same set locally. It is read-only.
  - It also returns `rerun_mechanism`, which answers the question that actually
    matters before you agree to a re-run: whether it happens **inside the run's
    own GitHub run** — so that run's red check can turn green — or starts a
    separate workflow run, and when it cannot be the former, why.
  - `rerun_test` needs `confirm: true` after you say yes, and needs `mode`.
    **There is no default mode**, because the two answer different questions:
    `same-commit` re-runs the commit that failed (are these failures real, or
    flaky?), `latest` runs the branch tip (did the fix work?). An omitted mode
    is refused rather than guessed.
  - Every refusal happens before anything is dispatched, and where running the
    tests by hand is an option it hands you the CLI command instead.
  - A same-commit re-run runs **only the failed tests** when the run was
    recorded by `npx tdpw test` 2.7.8 or newer; older versions repeat each
    failed job in full, and the result says which happened.

## 2.0.4 (2026-10-09)

### Added

- `debug_testcase` and `verify_fix` take `testcase_id` (the test's `pw_test_id`). A title that
  matches the same test under several Playwright projects answers
  `409 AMBIGUOUS_IDENTITY`; call again with the candidate's `pw_test_id`.

### Changed

- A read that fails on a dropped connection (`fetch failed`) is retried twice
  with backoff (about 3 s in total) before the tool call fails. This rides out
  a brief connection drop, not an outage of minutes. Writes are never retried.
- A `429` error now says how long to wait (`Rate limited: retry after Ns.`),
  from the server's `Retry-After` / `RateLimit-Reset` headers.
- Requests carry a random per-process id (`mcp-session-id`) so the hosted
  service can group a session's tool calls in its usage analytics. It contains
  no user or machine data.

## 2.0.3 (2026-09-15)

### Added

- **Automation linking.** Five tools let an agent wire a manual test case to
  the Playwright test that covers it and see automation results on the case:
  `list_automated_tests` (source of `pwTestId` + `fullTitle`),
  `get_test_case_links`, `link_automated_test`, `unlink_automated_test`, and
  `bulk_link_automated_tests` (up to 500 pairs, per-item results). Same plan
  gate, 50-link cap and audit trail as the UI's link dialog.
- **Debug ladder.** Three tools already on the hosted streaming server now
  ship here too: `get_debug_evidence` (one call — flake verdict, regression
  boundary, every artifact link, JSON or markdown), `get_flake_verdict`, and
  `verify_fix` (did the fix hold against the baseline run?).

### Changed

- `update_manual_test_case` now rejects `updates.linkedTests` with a message
  naming the link tools, instead of forwarding it and reporting a success that
  linked nothing (the server strips that field from the generic update).

## 2.0.2 (2026-08-06)

### Added

- **AI Insights over MCP.** New `get_ai_insights` tool surfaces TestDino's AI
  analysis at three levels: project overview (per-category failure counts + top
  offenders over a date range), run (AI failure categorization, failure
  clusters, error-analysis table, LLM-written summary), and test case
  (recommendations + quick fixes). When AI features are turned off for a project
  (Settings → AI) it returns a `disabled` status with a message to enable them.
- **`get_trace_analysis`** - resolves a failing test's hosted Playwright trace to
  a short-lived download URL and returns a runbook for local trace-CLI debugging.
- **`include_ai_insights` flag** on `get_run_details` (attaches the run's AI
  Insights under `ai_insights`) and `debug_testcase` (attaches recommendations +
  quick fixes under `ai_fixes`).

## 2.0.1 (2026-07-20)

### Changed

- **New package name.** The server is now published as `@testdino/mcp`.
  Update your MCP config to the new name (for example
  `"args": ["-y", "@testdino/mcp"]`). The previous `testdino-mcp`
  package is no longer updated. Same tools, same behavior as 2.0.0.

## 2.0.0 (2026-07-20)

### Added

- **File issues in your tracker from a failed test.** Connect Jira,
  Linear, Asana, or monday.com once, then ask your AI assistant to open
  a ticket straight from a failing test or run, with the test context
  already attached. Check the status of tickets you have filed
  (including several at once), and see which trackers are connected for
  a project. New tools: `connect_integration`, `get_integration_status`,
  `create_external_issue`, `get_external_issue`.
- **Triage big failing runs by pattern.** Ask your assistant to cluster
  a run's failures by their underlying error, so you can see which reds
  are one real problem versus many and fix the root cause first. New
  tool: `get_run_error_clusters`.

### Improved

- **Sharper test-run and test-case filtering.** Filter runs by status,
  by test case tags, and by free-text search, with sorting. Filter for
  tests that actually have screenshots, videos, or traces available,
  including artifacts from earlier attempts of a flaky test. Pull test
  history and per-step detail for a case.
- **Health check now shows your organization role,** so you can confirm
  what you are able to do before you try it.

### Changed

- **A new PAT is required.** After updating, generate a fresh Personal
  Access Token in TestDino and use it in your MCP config. Tokens from
  earlier versions will not work with this release.
- **New service address.** The MCP now talks to `mcp.testdino.com`. If
  you set a custom API URL in your config, update it. Standard
  configurations need no changes.

## 1.0.11 (2026-07-09)

### Improved

- **TestDino audits now start with branch signals in hand.** When your
  AI agent kicks off a Playwright audit, it walks in with the top
  failing tests, top flaky tests, and top slow tests from your recent
  runs on the target branch, before it reviews any code. Findings come
  out grounded in what your suite is actually doing.

### Changed

- The audit is now driven by two focused tools, `get_audit_report` (to
  fetch context and browse past reports) and `submit_audit_report` (to
  hand in a completed audit). The previous single `test_audit` tool has
  been consolidated into these two. Update your automations and CI
  scripts if they called `test_audit` by name.
