import { describe, it, expect, afterEach } from "vitest";
import {
  mockFetchSuccess,
  restoreFetch,
  getLastFetchUrl,
  getLastFetchOptions,
} from "../../../helpers/mockFetch.js";
import { createArgs } from "../../../helpers/mockTypes.js";
import { handleDebugTestCase } from "../../../../src/tools/testcases/debug-testcase.js";

describe("handleDebugTestCase", () => {
  afterEach(() => {
    restoreFetch();
  });

  it("refuses an unnamed test with the hosted tool's 400", async () => {
    await expect(
      handleDebugTestCase(createArgs() as never)
    ).rejects.toMatchObject({
      statusCode: 400,
      body: {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Provide testcase_id (the pw_test_id) or testcase_name.",
        },
      },
    });
  });

  // A title shared by several Playwright projects answers 409; the gateway then asks for testcase_id.
  it("should debug a test named by testcase_id alone", async () => {
    mockFetchSuccess({ debugging_prompt: "x" });

    await handleDebugTestCase(
      createArgs({ testcase_id: "pw_chromium_1" }) as never
    );

    const url = new URL(getLastFetchUrl());
    expect(url.searchParams.get("testcase_id")).toBe("pw_chromium_1");
    expect(url.searchParams.has("testcase_name")).toBe(false);
  });

  it("should throw when projectId is missing", async () => {
    await expect(
      handleDebugTestCase(
        createArgs({
          projectId: undefined,
          testcase_name: "Some test",
        }) as never
      )
    ).rejects.toThrow("projectId is required");
  });

  it("forwards testrun_id and by_time_interval when set", async () => {
    mockFetchSuccess({ debugging_prompt: "x" });

    await handleDebugTestCase(
      createArgs({
        projectId: "proj-1",
        testcase_name: "Verify login",
        testrun_id: "run-1",
        by_time_interval: "2026-12-01,2026-12-30",
      }) as never
    );

    const url = new URL(getLastFetchUrl());
    expect(url.searchParams.get("testrun_id")).toBe("run-1");
    expect(url.searchParams.get("by_time_interval")).toBe(
      "2026-12-01,2026-12-30"
    );
  });

  it("returns the body unchanged, with no added fields", async () => {
    const mockData = {
      historicalData: [
        {
          attempts: [
            {
              attachments: [
                { name: "screenshot", path: "https://example.com/img.png" },
              ],
            },
          ],
        },
      ],
    };
    mockFetchSuccess(mockData);

    const result = await handleDebugTestCase(
      createArgs({ testcase_name: "Verify user login" }) as never
    );

    expect(JSON.parse(result.content[0].text)).toEqual(mockData);
  });

  it("should forward suite_file_path into the request URL", async () => {
    mockFetchSuccess({ historicalData: [] });

    await handleDebugTestCase(
      createArgs({
        testcase_name: "Verify user login",
        suite_file_path: "tests/checkout.spec.ts",
      }) as never
    );

    const url = getLastFetchUrl();
    expect(url).toContain(
      `suite_file_path=${encodeURIComponent("tests/checkout.spec.ts")}`
    );
  });

  it("should forward playwright_project into the request URL", async () => {
    mockFetchSuccess({ historicalData: [] });

    await handleDebugTestCase(
      createArgs({
        testcase_name: "Verify user login",
        playwright_project: "chromium",
      }) as never
    );

    expect(getLastFetchUrl()).toContain("playwright_project=chromium");
  });

  it("should forward params through full handler pipeline", async () => {
    const mockData = {
      historicalData: [
        {
          testRunId: "run-101",
          testRunCounter: 5,
          branch: "feature/auth",
          status: "failed",
          attempts: [{ error: "Element not found" }],
        },
      ],
      debugging_prompt: "Analyze the failure pattern",
    };
    mockFetchSuccess(mockData);

    const result = await handleDebugTestCase(
      createArgs({
        projectId: "proj-debug",
        testcase_name: "Verify user login",
      }) as never
    );

    // Verify URL was built with correct path and query param
    const url = getLastFetchUrl();
    expect(url).toContain("/api/mcp/proj-debug/debug-testcase");
    expect(url).toContain("testcase_name=Verify+user+login");

    // Verify auth header
    const options = getLastFetchOptions();
    expect(options?.headers).toEqual(
      expect.objectContaining({ Authorization: "Bearer test-pat-token" })
    );

    // Verify MCP response format with actual data
    expect(result.content).toHaveLength(1);
    expect(result.content[0].type).toBe("text");
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.historicalData).toHaveLength(1);
    expect(parsed.historicalData[0].branch).toBe("feature/auth");
    expect(parsed.debugging_prompt).toBe("Analyze the failure pattern");
  });
});
