// Readiness and defect-type tools reach the gateway route hosted uses: ids in
// the path, filters in the query, the rest in the body.

import { afterEach, describe, expect, it } from "vitest";
import {
  getLastFetchOptions,
  getLastFetchUrl,
  mockFetchSuccess,
  restoreFetch,
} from "../../../helpers/mockFetch.js";
import { createArgs } from "../../../helpers/mockTypes.js";
import * as tools from "../../../../src/tools/index.js";

type Handler = (args: Record<string, unknown>) => Promise<unknown>;
type Case = {
  label: string;
  handler: Handler;
  args: Record<string, unknown>;
  method: string;
  path: string;
  query?: Record<string, string>;
  body?: unknown;
};

const cases: Case[] = [
  {
    label: "list_readiness_releases",
    handler: tools.handleListReadinessReleases,
    args: {
      status: "open",
      verdict: "blocked",
      run_id: "test_run_1",
      branch: "main",
    },
    method: "GET",
    path: "/api/mcp/readiness/p1/releases",
    query: {
      status: "open",
      verdict: "blocked",
      run_id: "test_run_1",
      branch: "main",
    },
  },
  {
    label: "get_readiness_release",
    handler: tools.handleGetReadinessRelease,
    args: { release_id: "rel_1" },
    method: "GET",
    path: "/api/mcp/readiness/p1/releases/rel_1",
    query: {},
  },
  {
    label: "search_readiness_tests",
    handler: tools.handleSearchReadinessTests,
    args: { release_id: "rel_1", search: "login", limit: 5 },
    method: "GET",
    path: "/api/mcp/readiness/p1/releases/rel_1/tests",
    query: { search: "login", limit: "5" },
  },
  {
    label: "set_readiness_critical",
    handler: tools.handleSetReadinessCritical,
    args: { logical_key: "e2e/a.spec.ts::login works", critical: true },
    method: "PUT",
    path: "/api/mcp/readiness/p1/critical/e2e%2Fa.spec.ts%3A%3Alogin%20works",
    body: { critical: true },
  },
  {
    label: "set_readiness_critical, clear",
    handler: tools.handleSetReadinessCritical,
    args: { logical_key: "k", critical: null },
    method: "PUT",
    path: "/api/mcp/readiness/p1/critical/k",
    body: { critical: null },
  },
  {
    label: "exclude_readiness_release_run",
    handler: tools.handleExcludeReadinessReleaseRun,
    args: { release_id: "rel_1", run_id: "test_run_1", excluded: false },
    method: "PUT",
    path: "/api/mcp/readiness/p1/releases/rel_1/runs/test_run_1/exclusion",
    body: { excluded: false },
  },
  {
    label: "list_defect_types",
    handler: tools.handleListDefectTypes,
    args: {},
    method: "GET",
    path: "/api/mcp/defect-types/p1",
    query: {},
  },
  {
    label: "set_defect_type",
    handler: tools.handleSetDefectType,
    args: {
      testrun_id: "test_run_1",
      testcase_id: "pw-1",
      defect_type: "product_bug",
      note: "n",
    },
    method: "PUT",
    path: "/api/mcp/defect-types/p1/runs/test_run_1/tests/pw-1",
    body: { defect_type: "product_bug", note: "n" },
  },
  {
    label: "set_defect_type, clear",
    handler: tools.handleSetDefectType,
    args: { testrun_id: "test_run_1", testcase_id: "pw-1", defect_type: null },
    method: "PUT",
    path: "/api/mcp/defect-types/p1/runs/test_run_1/tests/pw-1",
    body: { defect_type: null },
  },
];

describe("readiness and defect types reach the hosted route", () => {
  afterEach(() => restoreFetch());

  it.each(cases.map((c) => [c.label, c] as const))("%s", async (_, c) => {
    mockFetchSuccess({ success: true });
    await c.handler(createArgs({ projectId: "p1", ...c.args }));
    const url = new URL(getLastFetchUrl()!);
    expect(url.pathname).toBe(c.path);
    const options = getLastFetchOptions();
    expect(options?.method ?? "GET").toBe(c.method);
    if (c.query) {
      expect(Object.fromEntries(url.searchParams)).toEqual(c.query);
      expect(options?.body).toBeUndefined();
    } else {
      expect(url.search).toBe("");
      expect(JSON.parse(options?.body as string)).toEqual(c.body);
    }
  });
});
