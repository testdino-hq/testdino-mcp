/**
 * Centralized API endpoints configuration
 */

import { getApiUrl } from "./env.js";
import { ApiError } from "./request.js";

/**
 * Get the  base URL for API requests
 */
export function getBaseUrl(): string {
  const baseUrl = getApiUrl();
  return baseUrl;
}

/**
 * Build query string from parameters object
 */
function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const queryParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      queryParams.append(key, String(value));
    }
  }

  const queryString = queryParams.toString();
  return queryString ? `?${queryString}` : "";
}

/**
 * MCP API endpoints
 */
export const endpoints = {
  /**
   * List test runs with filters
   * GET /api/mcp/:projectId/list-testruns
   */
  listTestRuns: (params?: {
    projectId?: string;
    by_branch?: string;
    by_time_interval?: string;
    by_author?: string;
    by_commit?: string;
    by_environment?: string;
    by_status?: string;
    by_test_case_tags?: string;
    by_test_controls?: string;
    by_run_tags?: string;
    by_rerun?: string;
    search?: string;
    sort?: string;
    limit?: number;
    page?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const projectId = params?.projectId || "";
    const { projectId: _, ...queryParams } = params || {};
    const queryString = queryParams ? buildQueryString(queryParams) : "";
    return `${baseUrl}/api/mcp/${projectId}/list-testruns${queryString}`;
  },

  /**
   * Get detailed test run information by test run ID(s) - supports batch operations
   * GET /api/mcp/:projectId/get-run-details
   * @param params.projectId - Required: Project ID
   * @param params.testrun_id - Optional: Single ID or comma-separated IDs (max 20). Example: 'run1' or 'run1,run2,run3'
   * @param params.counter - Optional: Filter by test run counter number
   */
  getRunDetails: (params: {
    projectId: string;
    testrun_id?: string; // Optional: Single ID or comma-separated IDs for batch (max 20)
    counter?: string | number; // Number for a single run, or comma-separated string for a batch (max 20)
    include_ai_insights?: boolean; // Attach the run's AI Insights under `ai_insights` (single testrun_id only)
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/get-run-details${queryString}`;
  },

  /**
   * Resolve what a re-run would execute, and how — read-only
   * POST /api/mcp/:projectId/get-rerun-selection — POST, unlike the reads
   * above, because a selection can carry up to 10000 test ids. Body = selection.
   */
  getRerunSelection: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/${projectId}/get-rerun-selection`;
  },

  /**
   * Preview or start a run of picked tests in CI
   * POST /api/mcp/:projectId/run-selected-tests
   */
  runSelectedTests: (projectId: string): string =>
    `${getBaseUrl()}/api/mcp/${encodeURIComponent(projectId)}/run-selected-tests`,

  /**
   * Start a re-run in CI
   * POST /api/mcp/:projectId/rerun-test
   */
  rerunTest: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/${projectId}/rerun-test`;
  },

  /**
   * List test cases with comprehensive filtering options
   * GET /api/mcp/:projectId/list-testcase
   * @param params.projectId - Required: Project ID
   * @param params.by_testrun_id - Optional: Single ID or comma-separated IDs (max 20). Required unless using counter, by_pages, or by_branch
   * @param params.counter - Optional: Test run counter number. Alternative to by_testrun_id
   * @param params.by_status - Optional: passed, failed, flaky, skipped, interrupted, incomplete, running
   * @param params.by_testsuite_id - Optional: Filter by suite ID
   * @param params.by_shard - Optional: 1-based shard index
   * @param params.search - Optional: Search test title or title path
   * @param params.sort - Optional: name_asc, name_desc, duration_asc, duration_desc
   * @param params.by_tag - Optional: Filter by tag(s)
   * @param params.by_total_runtime - Optional: Per-test duration filter; seconds by default, ms/s suffix (e.g., '>10', '<1000ms', '>5s')
   * @param params.by_artifacts - Optional: Filter by artifacts availability
   * @param params.by_attempt_number - Optional: Exact retry count (0 = initial/no-retry)
   * @param params.by_pages - Optional: List by page number (doesn't require testrun_id/counter)
   * @param params.by_branch - Optional: Filter by branch (doesn't require testrun_id/counter)
   * @param params.by_time_interval - Optional: Filter by time interval
   * @param params.limit - Optional: Results per page
   * @param params.by_environment - Optional: Filter by environment
   * @param params.by_author - Optional: Filter by author
   * @param params.by_commit - Optional: Filter by commit hash
   * @param params.page - Optional: Page number
   */
  listTestCases: (params?: {
    projectId?: string;
    by_testrun_id?: string; // Single ID or comma-separated IDs for batch (max 20)
    counter?: string | number;
    by_status?: string;
    by_testsuite_id?: string;
    by_shard?: number;
    by_machine?: string;
    search?: string;
    sort?: string;
    by_tag?: string;
    by_test_controls?: string;
    by_total_runtime?: string;
    by_artifacts?: string | boolean;
    by_attempt_number?: number;
    by_pages?: number;
    by_branch?: string;
    by_time_interval?: string;
    limit?: number;
    by_environment?: string;
    by_author?: string;
    by_commit?: string;
    page?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const projectId = params?.projectId || "";
    const { projectId: _, ...queryParams } = params || {};
    const queryString = queryParams ? buildQueryString(queryParams) : "";
    return `${baseUrl}/api/mcp/${projectId}/list-testcase${queryString}`;
  },

  /**
   * Get detailed test case information
   * GET /api/mcp/:projectId/get-testcase-details
   * @param params.projectId - Required: Project ID
   * @param params.testcase_id - Optional: Exact pw_test_id(s), comma-separated (max 50)
   * @param params.testcase_name - Optional: Test case title (resolves through test history)
   * @param params.testrun_id - Optional: Run scope, comma-separated (max 20)
   * @param params.by_fulltitle - Optional: Full title path match
   * @param params.by_testrun_ids - Optional: Comma-separated run IDs (max 20)
   * @param params.include_history - Optional: Attach test-history output
   * @param params.history_limit - Optional: Max history timeline cells (1-100)
   * @param params.steps_filter - Optional: 'failed_only' to drop passing steps
   * Deprecated aliases (still accepted): testcaseid, by_title, by_testrun_id
   */
  getTestCaseDetails: (params?: {
    projectId?: string;
    testcase_id?: string;
    testcase_name?: string;
    testrun_id?: string;
    by_fulltitle?: string;
    by_testrun_ids?: string;
    // Deprecated aliases retained for backward compatibility (mirrors streaming).
    testcaseid?: string;
    by_title?: string;
    by_testrun_id?: string;
    include_history?: boolean | string;
    history_limit?: number;
    steps_filter?: "failed_only";
  }): string => {
    const baseUrl = getBaseUrl();
    const projectId = params?.projectId || "";
    const { projectId: _, ...queryParams } = params || {};
    const queryString = queryParams ? buildQueryString(queryParams) : "";
    return `${baseUrl}/api/mcp/${projectId}/get-testcase-details${queryString}`;
  },

  /**
   * Hello/health check endpoint - validates PAT and returns access information
   * GET /api/mcp/hello
   */
  hello: (): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/hello`;
  },

  /**
   * List manual test cases with filtering
   * GET /api/mcp/manual-tests/:projectId/test-cases
   */
  listManualTestCases: (params?: {
    projectId: string;
    time?: string;
    search?: string;
    suiteId?: string;
    status?: string;
    priority?: string;
    severity?: string;
    type?: string;
    layer?: string;
    behavior?: string;
    automationStatus?: string;
    tags?: string;
    limit?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params || {};
    const queryString = queryParams ? buildQueryString(queryParams) : "";
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases${queryString}`;
  },

  /**
   * Get manual test case details
   * GET /api/mcp/manual-tests/:projectId/test-cases/:caseId
   */
  getManualTestCase: (params: {
    projectId: string;
    caseId: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, caseId } = params;
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases/${caseId}`;
  },

  /**
   * Create manual test case
   * POST /api/mcp/manual-tests/:projectId/test-cases
   */
  createManualTestCase: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases`;
  },

  /**
   * Update manual test case
   * PATCH /api/mcp/manual-tests/:projectId/test-cases/:caseId
   */
  updateManualTestCase: (projectId: string, caseId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases/${caseId}`;
  },

  /**
   * List manual test suites
   * GET /api/mcp/manual-tests/:projectId/test-suites
   */
  listManualTestSuites: (params?: {
    projectId: string;
    parentSuiteId?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params || {};
    const queryString = queryParams ? buildQueryString(queryParams) : "";
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-suites${queryString}`;
  },

  /**
   * Create manual test suite
   * POST /api/mcp/manual-tests/:projectId/test-suites
   */
  createManualTestSuite: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-suites`;
  },

  // ─── Automation links (manual case ↔ automated test) ───────────────────────

  /**
   * List automated test identities available for linking
   * GET /api/mcp/manual-tests/:projectId/automated-tests
   */
  listAutomatedTests: (params: {
    projectId: string;
    search?: string;
    linkStatus?: string;
    cursor?: string;
    limit?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/automated-tests${buildQueryString(queryParams)}`;
  },

  /**
   * Get a manual test case's automated-test links
   * GET /api/mcp/manual-tests/:projectId/test-cases/:caseId/links
   */
  getTestCaseLinks: (params: {
    projectId: string;
    caseId: string;
    days?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, caseId, ...queryParams } = params;
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases/${caseId}/links${buildQueryString(queryParams)}`;
  },

  /**
   * Link one automated test to a manual test case
   * POST /api/mcp/manual-tests/:projectId/test-cases/:caseId/links
   */
  linkAutomatedTest: (projectId: string, caseId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases/${caseId}/links`;
  },

  /**
   * Remove one automated-test link from a manual test case
   * DELETE /api/mcp/manual-tests/:projectId/test-cases/:caseId/links/:linkId
   */
  unlinkAutomatedTest: (
    projectId: string,
    caseId: string,
    linkId: string
  ): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-cases/${caseId}/links/${linkId}`;
  },

  /**
   * Bulk-link manual test cases to automated tests
   * POST /api/mcp/manual-tests/:projectId/test-case-links/bulk
   */
  bulkLinkAutomatedTests: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-tests/${projectId}/test-case-links/bulk`;
  },

  /**
   * Debug test case - returns aggregated debug data with debugging_prompt
   * GET /api/mcp/:projectId/debug-testcase
   * @param params.projectId - Required: Project ID or Project Name
   * @param params.testcase_id - The test's pw_test_id (exact); one of testcase_id / testcase_name is required
   * @param params.testcase_name - Test case name/title
   * Note: The debugging_prompt is provided by the API endpoint as part of the structured response
   */
  debugTestCase: (params: {
    projectId: string;
    testcase_id?: string;
    testcase_name?: string;
    suite_file_path?: string;
    playwright_project?: string;
    include_ai_insights?: boolean;
    testrun_id?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const {
      projectId,
      testcase_id,
      testcase_name,
      suite_file_path,
      playwright_project,
      include_ai_insights,
      testrun_id,
    } = params;
    const queryParams = new URLSearchParams();
    if (testcase_id) {
      queryParams.append("testcase_id", testcase_id);
    }
    if (testcase_name) {
      queryParams.append("testcase_name", testcase_name);
    }
    if (suite_file_path) {
      queryParams.append("suite_file_path", suite_file_path);
    }
    if (playwright_project) {
      queryParams.append("playwright_project", playwright_project);
    }
    if (include_ai_insights) {
      queryParams.append("include_ai_insights", "true");
    }
    if (testrun_id) {
      queryParams.append("testrun_id", testrun_id);
    }
    return `${baseUrl}/api/mcp/${projectId}/debug-testcase?${queryParams.toString()}`;
  },

  /**
   * Get audit context (prompt + branch signals + last audit)
   * GET /api/mcp/:projectId/audit-context?branch=main
   */
  getAuditContext: (params: { projectId: string; branch?: string }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/audit-context${queryString}`;
  },

  /**
   * Submit completed audit report
   * POST /api/mcp/:projectId/audit-report
   */
  submitAuditReport: (params: { projectId: string }): string => {
    const baseUrl = getBaseUrl();
    const { projectId } = params;
    return `${baseUrl}/api/mcp/${projectId}/audit-report`;
  },

  /**
   * List audit reports
   * GET /api/mcp/:projectId/audit-reports
   */
  listAuditReports: (params: {
    projectId: string;
    branch?: string;
    limit?: number;
    page?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/audit-reports${queryString}`;
  },

  /**
   * Get single audit report
   * GET /api/mcp/:projectId/audit-reports/:reportId
   */
  getAuditReport: (params: { projectId: string; reportId: string }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, reportId } = params;
    return `${baseUrl}/api/mcp/${projectId}/audit-reports/${reportId}`;
  },

  /**
   * Audit scorecard: the hosted show_audit_report result, returned as the body
   * GET /api/mcp/:projectId/audit-card?reportId=&branch=
   */
  showAuditReport: (params: {
    projectId: string;
    reportId?: string;
    branch?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/audit-card${queryString}`;
  },

  /**
   * The audit scorecard's HTML, as resources/read contents
   * GET /api/mcp/ui/audit-report
   */
  auditCardResource: (): string => `${getBaseUrl()}/api/mcp/ui/audit-report`,

  /**
   * A tool card's HTML, as resources/read contents
   * GET /api/mcp/ui/tools/:tool
   */
  toolCardResource: (tool: string): string =>
    `${getBaseUrl()}/api/mcp/ui/tools/${encodeURIComponent(tool)}`,

  // ─── Releases (UI label) / Milestones (data model) ─────────────────────────

  /**
   * List releases
   * GET /api/mcp/releases/:projectId
   */
  listReleases: (params: {
    projectId: string;
    search?: string;
    type?: string;
    isCompleted?: boolean;
    parentMilestone?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/releases/${projectId}${queryString}`;
  },

  /**
   * Get a single release
   * GET /api/mcp/releases/:projectId/:releaseId
   */
  getRelease: (params: { projectId: string; releaseId: string }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, releaseId } = params;
    return `${baseUrl}/api/mcp/releases/${projectId}/${releaseId}`;
  },

  /**
   * Create a new release
   * POST /api/mcp/releases/:projectId
   */
  createRelease: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/releases/${projectId}`;
  },

  /**
   * Update an existing release
   * PATCH /api/mcp/releases/:projectId/:releaseId
   */
  updateRelease: (projectId: string, releaseId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/releases/${projectId}/${releaseId}`;
  },

  // ─── Manual Runs ───────────────────────────────────────────────────────────

  /**
   * List manual test runs
   * GET /api/mcp/manual-runs/:projectId
   */
  listManualRuns: (params: {
    projectId: string;
    search?: string;
    status?: string;
    state?: string;
    environment?: string;
    milestone?: string;
    tags?: string;
    isClosed?: boolean;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/manual-runs/${projectId}${queryString}`;
  },

  /**
   * Get a single manual test run
   * GET /api/mcp/manual-runs/:projectId/:runId
   */
  getManualRun: (params: { projectId: string; runId: string }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, runId } = params;
    return `${baseUrl}/api/mcp/manual-runs/${projectId}/${runId}`;
  },

  /**
   * Create a new manual test run
   * POST /api/mcp/manual-runs/:projectId
   */
  createManualRun: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-runs/${projectId}`;
  },

  /**
   * Update a manual test run
   * PATCH /api/mcp/manual-runs/:projectId/:runId
   */
  updateManualRun: (projectId: string, runId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-runs/${projectId}/${runId}`;
  },

  /**
   * List the per-case execution records inside a run
   * GET /api/mcp/manual-runs/:projectId/:runId/test-cases
   */
  listRunTestCases: (params: {
    projectId: string;
    runId: string;
    search?: string;
    assignee?: string;
    result?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, runId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/manual-runs/${projectId}/${runId}/test-cases${queryString}`;
  },

  /**
   * Update one per-case record inside a run (assignee, result, elapsed)
   * PATCH /api/mcp/manual-runs/:projectId/:runId/test-cases/:rtcRef
   */
  updateRunTestCase: (
    projectId: string,
    runId: string,
    rtcRef: string
  ): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/manual-runs/${projectId}/${runId}/test-cases/${rtcRef}`;
  },

  // ─── Exploratory Sessions ──────────────────────────────────────────────────

  /**
   * List exploratory sessions
   * GET /api/mcp/sessions/:projectId
   */
  listSessions: (params: {
    projectId: string;
    search?: string;
    status?: string;
    state?: string;
    sessionType?: string;
    assignee?: string;
    milestone?: string;
    tags?: string;
    isClosed?: boolean;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/sessions/${projectId}${queryString}`;
  },

  /**
   * Get a single exploratory session
   * GET /api/mcp/sessions/:projectId/:sessionId
   */
  getSession: (params: { projectId: string; sessionId: string }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, sessionId } = params;
    return `${baseUrl}/api/mcp/sessions/${projectId}/${sessionId}`;
  },

  /**
   * Create a new exploratory session
   * POST /api/mcp/sessions/:projectId
   */
  createSession: (projectId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/sessions/${projectId}`;
  },

  /**
   * Update an exploratory session
   * PATCH /api/mcp/sessions/:projectId/:sessionId
   */
  updateSession: (projectId: string, sessionId: string): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/sessions/${projectId}/${sessionId}`;
  },

  // ─── Test Run Error Clusters ───────────────────────────────────────────────

  /**
   * Get error clusters for a test run grouped by error signature
   * GET /api/mcp/:projectId/get-run-error-clusters?testrun_id=…&status=…
   */
  runErrorClusters: (params: {
    projectId: string;
    testrun_id: string;
    status?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/get-run-error-clusters${queryString}`;
  },

  // ─── Integrations ──────────────────────────────────────────────────────────
  // Provider lives in the path on this surface:
  // /api/mcp/integrations/:projectId/:provider/…

  /**
   * Get integration connection status for a project + provider
   * GET /api/mcp/integrations/:projectId/:provider/status?includeCreateOptions=…
   */
  getIntegrationStatus: (params: {
    projectId: string;
    provider: string;
    includeCreateOptions?: boolean;
    // Provider-specific target values (e.g. jiraProjectKey, issueType, teamId).
    // Flattened into the query string; the stdio backend rebuilds `target` from
    // the extra query keys (minus includeCreateOptions).
    target?: Record<string, string | number | boolean>;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, provider, includeCreateOptions, target } = params;
    const queryParams: Record<string, string | number | boolean | undefined> = {
      includeCreateOptions,
      ...(target ?? {}),
    };
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/integrations/${projectId}/${provider}/status${queryString}`;
  },

  /**
   * Get OAuth connect URL for an integration provider
   * POST /api/mcp/integrations/:projectId/:provider/connect
   */
  connectIntegration: (params: {
    projectId: string;
    provider: string;
  }): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/integrations/${params.projectId}/${params.provider}/connect`;
  },

  /**
   * Create an external issue in Jira / Linear / Asana / monday.com / GitHub
   * POST /api/mcp/integrations/:projectId/:provider/issues
   */
  createExternalIssue: (params: {
    projectId: string;
    provider: string;
  }): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/integrations/${params.projectId}/${params.provider}/issues`;
  },

  /**
   * Get a previously created external issue by ID
   * GET /api/mcp/integrations/:projectId/:provider/issues/:issueId
   */
  lookupExternalIssues: (params: {
    projectId: string;
    provider: string;
  }): string => {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/mcp/integrations/${encodeURIComponent(params.projectId)}/${encodeURIComponent(params.provider)}/issues/lookup`;
  },

  // ─── AI Insights ─────────────────────────────────────────────────────────

  /**
   * Get AI Insights at project / run / case level (mirrors the streaming tool).
   * GET /api/mcp/:projectId/get-ai-insights
   * @param params.projectId - Required: Project ID
   * @param params.testrun_id - Optional: run mode; also required for case mode
   * @param params.testcase_id - Optional: case mode (requires testrun_id)
   * @param params.environment - Optional: project overview filter
   * @param params.dateRange - Optional: project overview window (e.g. '7d', '30d')
   * @param params.fromDate - Optional: project overview custom range start (YYYY-MM-DD)
   * @param params.toDate - Optional: project overview custom range end (YYYY-MM-DD)
   */
  getAiInsights: (params: {
    projectId: string;
    testrun_id?: string;
    testcase_id?: string;
    environment?: string;
    dateRange?: string;
    fromDate?: string;
    toDate?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/get-ai-insights${queryString}`;
  },

  /**
   * Get the server-side trace analysis, or the trace-CLI runbook plus a signed hosted-trace URL.
   * GET /api/mcp/:projectId/get-trace-analysis
   * @param params.projectId - Required: Project ID (path param on this surface)
   * @param params.testcase_id - Optional: pw_test_id whose hosted trace to resolve
   * @param params.testcase_ids - Optional: up to 10 pw_test_ids from one run, comma-joined; needs testrun_id
   * @param params.testrun_id - Optional: run scope for testcase_id
   * @param params.find - Optional: text to search in one analysed trace
   */
  getTraceAnalysis: (params: {
    projectId: string;
    testcase_id?: string;
    testcase_ids?: string;
    testrun_id?: string;
    find?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/get-trace-analysis${queryString}`;
  },

  /**
   * Compare a failing test's retry attempts within one run and return a flake verdict.
   * GET /api/mcp/:projectId/get-flake-verdict
   * @param params.projectId - Required: Project ID
   * @param params.testcase_id - Required: pw_test_id of the failing case
   * @param params.testrun_id - Optional: run scope (default: most recently started run carrying the case)
   */
  getFlakeVerdict: (params: {
    projectId: string;
    testcase_id: string;
    testrun_id?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/get-flake-verdict${queryString}`;
  },

  /**
   * Check whether a fix held for one test against a baseline run.
   * GET /api/mcp/:projectId/verify-fix
   * @param params.projectId - Required: Project ID
   * @param params.testcase_id - Optional: pw_test_id (exact, preferred)
   * @param params.testcase_name - Optional: full test title; give this or testcase_id
   * @param params.baseline_run_id - Required: the run the failure was seen in
   * @param params.suite_file_path - Optional: spec file path when the title is shared across files
   * @param params.playwright_project - Optional: Playwright project name when the title runs under several
   */
  verifyFix: (params: {
    projectId: string;
    testcase_id?: string;
    testcase_name?: string;
    baseline_run_id: string;
    suite_file_path?: string;
    playwright_project?: string;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/verify-fix${queryString}`;
  },

  /**
   * One-call debug bundle: flake verdict, regression boundary, artifact links.
   * GET /api/mcp/:projectId/get-debug-evidence
   * @param params.projectId - Required: Project ID
   * @param params.testcase_name - Optional: full test title; give this or testcase_id
   * @param params.testcase_id - Optional: pw_test_id (exact, preferred)
   * @param params.testcase_ids - Optional: up to 10 pw_test_ids from one run, comma-joined; needs testrun_id
   * @param params.testrun_id - Optional: run scope
   * @param params.suite_file_path - Optional: spec file path when the title is shared across files
   * @param params.format - Optional: "json" (default) or "md"
   * @param params.include_instructions - Optional: "true" for the full procedure and trace runbook; sent only when true
   * @param params.maxLength - Optional: markdown cap, format="md" only
   */
  getDebugEvidence: (params: {
    projectId: string;
    testcase_name?: string;
    testcase_id?: string;
    testcase_ids?: string;
    testrun_id?: string;
    suite_file_path?: string;
    format?: "json" | "md";
    include_instructions?: string;
    maxLength?: number;
  }): string => {
    const baseUrl = getBaseUrl();
    const { projectId, ...queryParams } = params;
    const queryString = buildQueryString(queryParams);
    return `${baseUrl}/api/mcp/${projectId}/get-debug-evidence${queryString}`;
  },

  // Test Controls (`/api/mcp/test-controls/*`)
  listTestControls: (params: Record<string, unknown>): string => {
    const { projectId, token: _token, ...query } = params;
    return `${getBaseUrl()}/api/mcp/test-controls/${encodeURIComponent(String(projectId))}${buildQueryString(query as Record<string, string | number | boolean | undefined>)}`;
  },
  quarantines: (projectId: string): string =>
    `${getBaseUrl()}/api/mcp/test-controls/${encodeURIComponent(projectId)}/quarantines`,
  quarantine: (projectId: string, quarantineId: string): string =>
    `${getBaseUrl()}/api/mcp/test-controls/${encodeURIComponent(projectId)}/quarantines/${encodeURIComponent(quarantineId)}`,
  testControl: (projectId: string, testcaseId: string): string =>
    `${getBaseUrl()}/api/mcp/test-controls/${encodeURIComponent(projectId)}/tests/${encodeURIComponent(testcaseId)}`,

  /** GET /api/mcp/orgs/:orgId/details */
  orgDetails: (orgId: string, query: Record<string, unknown>): string =>
    `${getBaseUrl()}/api/mcp/orgs/${encodeURIComponent(orgId)}/details${buildQueryString(query as Record<string, string | number | boolean | undefined>)}`,
  /** GET /api/mcp/projects/:projectId/details */
  projectDetails: (projectId: string, query: Record<string, unknown>): string =>
    `${getBaseUrl()}/api/mcp/projects/${encodeURIComponent(projectId)}/details${buildQueryString(query as Record<string, string | number | boolean | undefined>)}`,
  /** GET /api/mcp/projects/:projectId/pull-requests */
  pullRequests: (projectId: string, query: Record<string, unknown>): string =>
    `${getBaseUrl()}/api/mcp/projects/${encodeURIComponent(projectId)}/pull-requests${buildQueryString(query as Record<string, string | number | boolean | undefined>)}`,
  /** GET /api/mcp/projects/:projectId/pull-requests/:prId */
  pullRequest: (
    projectId: string,
    prId: string,
    query: Record<string, unknown>
  ): string =>
    `${getBaseUrl()}/api/mcp/projects/${encodeURIComponent(projectId)}/pull-requests/${encodeURIComponent(prId)}${buildQueryString(query as Record<string, string | number | boolean | undefined>)}`,

  /**
   * Manual test case actions: copy, reorder, bulk update, restore a version,
   * edit a comment, edit test data; and update a suite.
   */
  manualTestCaseAction: (
    projectId: string,
    caseId: string,
    action: string
  ): string =>
    `${getBaseUrl()}/api/mcp/manual-tests/${encodeURIComponent(projectId)}/test-cases/${encodeURIComponent(caseId)}/${action}`,

  manualTestCases: (
    projectId: string,
    action: "reorder" | "bulk-update"
  ): string =>
    `${getBaseUrl()}/api/mcp/manual-tests/${encodeURIComponent(projectId)}/test-cases/${action}`,

  manualTestSuite: (projectId: string, suiteId: string): string =>
    `${getBaseUrl()}/api/mcp/manual-tests/${encodeURIComponent(projectId)}/test-suites/${encodeURIComponent(suiteId)}`,

  sharedStepGroups: (
    projectId: string,
    query: Record<string, unknown> = {}
  ): string =>
    `${getBaseUrl()}/api/mcp/manual-tests/${encodeURIComponent(projectId)}/shared-step-groups${buildQueryString(query as Record<string, string | number | undefined>)}`,

  sharedStepGroup: (projectId: string, groupId: string): string => {
    // These segments disappear from the URL before the gateway can validate the id.
    if (groupId === "" || groupId === "." || groupId === "..") {
      const message = "groupId must be a shared step group id (tcm_ssg_…)";
      throw new ApiError(message, 400, { success: false, message });
    }
    return `${endpoints.sharedStepGroups(projectId)}/${encodeURIComponent(groupId)}`;
  },

  /**
   * Release Readiness: GET reads take the tool's filters as the query, PUT writes its values as the body.
   * GET /api/mcp/readiness/:projectId/<path>
   */
  readiness: (
    projectId: string,
    path: string,
    query: Record<string, unknown> = {}
  ): string =>
    `${getBaseUrl()}/api/mcp/readiness/${encodeURIComponent(projectId)}/${path}${buildQueryString(query as Record<string, string | number | boolean | undefined>)}`,

  /**
   * Defect types: GET /api/mcp/defect-types/:projectId[/<path>]
   */
  defectTypes: (projectId: string, path = ""): string =>
    `${getBaseUrl()}/api/mcp/defect-types/${encodeURIComponent(projectId)}${path ? `/${path}` : ""}`,
};
