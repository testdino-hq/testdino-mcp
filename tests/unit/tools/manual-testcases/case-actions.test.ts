// Each tool reaches the gateway route hosted uses, with ids in the path and
// only the rest in the body.

import { afterEach, describe, expect, it } from "vitest";
import {
  getLastFetchOptions,
  getLastFetchUrl,
  mockFetchSuccess,
  restoreFetch,
} from "../../../helpers/mockFetch.js";
import { createArgs } from "../../../helpers/mockTypes.js";
import * as tools from "../../../../src/tools/index.js";

const base = "/api/mcp/manual-tests/p1";
type Handler = (args: Record<string, unknown>) => Promise<unknown>;

const cases: [
  string,
  Handler,
  Record<string, unknown>,
  string,
  string,
  unknown,
][] = [
  [
    "copy_manual_test_case",
    tools.handleCopyManualTestCase,
    { caseId: "TC-1" },
    "POST",
    `${base}/test-cases/TC-1/copy`,
    {},
  ],
  [
    "reorder_manual_test_cases",
    tools.handleReorderManualTestCases,
    { caseOrders: [{ caseId: "TC-1", order: 2 }] },
    "POST",
    `${base}/test-cases/reorder`,
    { caseOrders: [{ caseId: "TC-1", order: 2 }] },
  ],
  [
    "bulk_update_manual_test_cases",
    tools.handleBulkUpdateManualTestCases,
    { caseIds: ["TC-1", "TC-2"], updates: { priority: "high" } },
    "POST",
    `${base}/test-cases/bulk-update`,
    { caseIds: ["TC-1", "TC-2"], updates: { priority: "high" } },
  ],
  [
    "restore_manual_test_case_version",
    tools.handleRestoreManualTestCaseVersion,
    { caseId: "TC-1", versionNumber: 3, reason: "undo" },
    "POST",
    `${base}/test-cases/TC-1/versions/3/restore`,
    { reason: "undo" },
  ],
  [
    "restore_manual_test_case_version, no reason",
    tools.handleRestoreManualTestCaseVersion,
    { caseId: "TC-1", versionNumber: 3, reason: "" },
    "POST",
    `${base}/test-cases/TC-1/versions/3/restore`,
    {},
  ],
  [
    "update_manual_test_case_comment",
    tools.handleUpdateManualTestCaseComment,
    { caseId: "TC-1", commentId: "c9", body: "new text" },
    "PATCH",
    `${base}/test-cases/TC-1/comments/c9`,
    { body: "new text" },
  ],
  [
    "edit_manual_test_case_data",
    tools.handleEditManualTestCaseData,
    { caseId: "TC-1", variables: [{ name: "user" }] },
    "POST",
    `${base}/test-cases/TC-1/test-data`,
    { variables: [{ name: "user" }] },
  ],
  [
    "update_manual_test_suite",
    tools.handleUpdateManualTestSuite,
    { suiteId: "s1", name: "Checkout" },
    "PATCH",
    `${base}/test-suites/s1`,
    { name: "Checkout" },
  ],
];

describe("manual case actions reach the hosted route", () => {
  afterEach(() => restoreFetch());

  it.each(cases)("%s", async (_, handler, args, method, path, body) => {
    mockFetchSuccess({ success: true });
    await handler(createArgs({ projectId: "p1", ...args }));
    expect(new URL(getLastFetchUrl()!).pathname).toBe(path);
    const options = getLastFetchOptions();
    expect(options?.method).toBe(method);
    expect(JSON.parse(options?.body as string)).toEqual(body);
  });

  it("encodes an id, so it cannot add a path segment", async () => {
    mockFetchSuccess({ success: true });
    await tools.handleCopyManualTestCase(
      createArgs({ projectId: "p1", caseId: "../x" })
    );
    expect(getLastFetchUrl()).toContain("/test-cases/..%2Fx/copy");
  });
});
