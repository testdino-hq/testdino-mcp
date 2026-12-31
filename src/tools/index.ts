/**
 * Tools index - Export all tools and handlers
 */

// Health tool
export { healthTool, handleHealth } from "./health.js";

// Test runs tools
export {
  listTestRunsTool,
  handleListTestRuns,
} from "./testruns/list-testruns.js";
export {
  getRunDetailsTool,
  handleGetRunDetails,
} from "./testruns/get-run-details.js";
export {
  getRunErrorClustersTool,
  handleGetRunErrorClusters,
} from "./testruns/get-run-error-clusters.js";
export {
  getRerunSelectionTool,
  handleGetRerunSelection,
} from "./testruns/get-rerun-selection.js";
export { rerunTestTool, handleRerunTest } from "./testruns/rerun-test.js";

// Test cases tools
export {
  listTestCasesTool,
  handleListTestCases,
} from "./testcases/list-testcase.js";
export {
  getTestCaseDetailsTool,
  handleGetTestCaseDetails,
} from "./testcases/get-testcase-details.js";
export {
  debugTestCaseTool,
  handleDebugTestCase,
} from "./testcases/debug-testcase.js";
export {
  getDebugEvidenceTool,
  handleGetDebugEvidence,
} from "./testcases/get-debug-evidence.js";
export {
  getFlakeVerdictTool,
  handleGetFlakeVerdict,
} from "./testcases/get-flake-verdict.js";
export { verifyFixTool, handleVerifyFix } from "./testcases/verify-fix.js";
export {
  getAuditReportTool,
  handleGetAuditReport,
} from "./audits/get-audit-report.js";
export {
  submitAuditReportTool,
  handleSubmitAuditReport,
} from "./audits/submit-audit-report.js";
export {
  AUDIT_REPORT_URI,
  showAuditReportTool,
  handleShowAuditReport,
} from "./audits/show-audit-report.js";

// Manual test cases tools
export {
  listManualTestCasesTool,
  handleListManualTestCases,
} from "./manual-testcases/list-manual-test-cases.js";
export {
  getManualTestCaseTool,
  handleGetManualTestCase,
} from "./manual-testcases/get-manual-test-case.js";
export {
  createManualTestCaseTool,
  handleCreateManualTestCase,
} from "./manual-testcases/create-manual-test-case.js";
export {
  updateManualTestCaseTool,
  handleUpdateManualTestCase,
} from "./manual-testcases/update-manual-test-case.js";
export {
  copyManualTestCaseTool,
  handleCopyManualTestCase,
} from "./manual-testcases/copy-manual-test-case.js";
export {
  reorderManualTestCasesTool,
  handleReorderManualTestCases,
} from "./manual-testcases/reorder-manual-test-cases.js";
export {
  bulkUpdateManualTestCasesTool,
  handleBulkUpdateManualTestCases,
} from "./manual-testcases/bulk-update-manual-test-cases.js";
export {
  restoreManualTestCaseVersionTool,
  handleRestoreManualTestCaseVersion,
} from "./manual-testcases/restore-manual-test-case-version.js";
export {
  updateManualTestCaseCommentTool,
  handleUpdateManualTestCaseComment,
} from "./manual-testcases/update-manual-test-case-comment.js";
export {
  listSharedStepGroupsTool,
  handleListSharedStepGroups,
} from "./manual-testcases/list-shared-step-groups.js";
export {
  getSharedStepGroupTool,
  handleGetSharedStepGroup,
} from "./manual-testcases/get-shared-step-group.js";
export {
  createSharedStepGroupTool,
  handleCreateSharedStepGroup,
} from "./manual-testcases/create-shared-step-group.js";
export {
  updateSharedStepGroupTool,
  handleUpdateSharedStepGroup,
} from "./manual-testcases/update-shared-step-group.js";
export {
  editManualTestCaseDataTool,
  handleEditManualTestCaseData,
} from "./manual-testcases/edit-manual-test-case-data.js";

// Manual test suites tools
export {
  listManualTestSuitesTool,
  handleListManualTestSuites,
} from "./manual-testsuites/list-manual-test-suites.js";
export {
  createManualTestSuiteTool,
  handleCreateManualTestSuite,
} from "./manual-testsuites/create-manual-test-suite.js";
export {
  updateManualTestSuiteTool,
  handleUpdateManualTestSuite,
} from "./manual-testsuites/update-manual-test-suite.js";

// Automation links (manual case ↔ automated test)
export {
  listAutomatedTestsTool,
  handleListAutomatedTests,
} from "./automation-links/list-automated-tests.js";
export {
  getTestCaseLinksTool,
  handleGetTestCaseLinks,
} from "./automation-links/get-test-case-links.js";
export {
  linkAutomatedTestTool,
  handleLinkAutomatedTest,
} from "./automation-links/link-automated-test.js";
export {
  unlinkAutomatedTestTool,
  handleUnlinkAutomatedTest,
} from "./automation-links/unlink-automated-test.js";
export {
  bulkLinkAutomatedTestsTool,
  handleBulkLinkAutomatedTests,
} from "./automation-links/bulk-link-automated-tests.js";

// Releases (a.k.a. Milestones) tools
export {
  listReleasesTool,
  handleListReleases,
} from "./releases/list-releases.js";
export { getReleaseTool, handleGetRelease } from "./releases/get-release.js";
export {
  createReleaseTool,
  handleCreateRelease,
} from "./releases/create-release.js";
export {
  updateReleaseTool,
  handleUpdateRelease,
} from "./releases/update-release.js";

// Manual runs tools
export {
  listManualRunsTool,
  handleListManualRuns,
} from "./manual-runs/list-manual-runs.js";
export {
  getManualRunTool,
  handleGetManualRun,
} from "./manual-runs/get-manual-run.js";
export {
  createManualRunTool,
  handleCreateManualRun,
} from "./manual-runs/create-manual-run.js";
export {
  updateManualRunTool,
  handleUpdateManualRun,
} from "./manual-runs/update-manual-run.js";
export {
  listRunTestCasesTool,
  handleListRunTestCases,
} from "./manual-runs/list-run-test-cases.js";
export {
  updateRunTestCaseTool,
  handleUpdateRunTestCase,
} from "./manual-runs/update-run-test-case.js";

// Exploratory sessions tools
export {
  listSessionsTool,
  handleListSessions,
} from "./sessions/list-sessions.js";
export { getSessionTool, handleGetSession } from "./sessions/get-session.js";
export {
  createSessionTool,
  handleCreateSession,
} from "./sessions/create-session.js";
export {
  updateSessionTool,
  handleUpdateSession,
} from "./sessions/update-session.js";

// Integrations tools
export {
  getIntegrationStatusTool,
  handleGetIntegrationStatus,
} from "./integrations/get-integration-status.js";
export {
  connectIntegrationTool,
  handleConnectIntegration,
} from "./integrations/connect-integration.js";
export {
  createExternalIssueTool,
  handleCreateExternalIssue,
} from "./integrations/create-external-issue.js";
export {
  getExternalIssueTool,
  handleGetExternalIssue,
} from "./integrations/get-external-issue.js";

// AI Insights tools
export {
  getAiInsightsTool,
  handleGetAiInsights,
} from "./ai-insights/get-ai-insights.js";
export {
  getTraceAnalysisTool,
  handleGetTraceAnalysis,
} from "./ai-insights/get-trace-analysis.js";

// Test Controls
export {
  listTestControlsTool,
  handleListTestControls,
} from "./test-controls/list-test-controls.js";
export {
  getTestControlsTool,
  handleGetTestControls,
} from "./test-controls/get-test-controls.js";
export {
  getQuarantineTool,
  handleGetQuarantine,
} from "./test-controls/get-quarantine.js";
export {
  quarantineTestsTool,
  handleQuarantineTests,
} from "./test-controls/quarantine-tests.js";
export {
  updateQuarantineTool,
  handleUpdateQuarantine,
} from "./test-controls/update-quarantine.js";
export {
  releaseQuarantineTool,
  handleReleaseQuarantine,
} from "./test-controls/release-quarantine.js";
export {
  setTestCriticalTool,
  handleSetTestCritical,
} from "./test-controls/set-test-critical.js";
export {
  assignTestTool,
  handleAssignTest,
} from "./test-controls/assign-test.js";
export { watchTestTool, handleWatchTest } from "./test-controls/watch-test.js";
export {
  getOrgDetailsTool,
  handleGetOrgDetails,
} from "./account/get-org-details.js";
export {
  getProjectDetailsTool,
  handleGetProjectDetails,
} from "./account/get-project-details.js";
export {
  getPullRequestsTool,
  handleGetPullRequests,
} from "./account/get-pull-requests.js";

// Release Readiness
export {
  listReadinessReleasesTool,
  handleListReadinessReleases,
} from "./readiness/list-readiness-releases.js";
export {
  getReadinessReleaseTool,
  handleGetReadinessRelease,
} from "./readiness/get-readiness-release.js";
export {
  searchReadinessTestsTool,
  handleSearchReadinessTests,
} from "./readiness/search-readiness-tests.js";
export {
  setReadinessCriticalTool,
  handleSetReadinessCritical,
} from "./readiness/set-readiness-critical.js";
export {
  excludeReadinessReleaseRunTool,
  handleExcludeReadinessReleaseRun,
} from "./readiness/exclude-readiness-release-run.js";

// Defect types
export {
  listDefectTypesTool,
  handleListDefectTypes,
} from "./defect-types/list-defect-types.js";
export {
  setDefectTypeTool,
  handleSetDefectType,
} from "./defect-types/set-defect-type.js";

// Run picked tests in CI
export {
  runSelectedTestsTool,
  handleRunSelectedTests,
} from "./testruns/run-selected-tests.js";
