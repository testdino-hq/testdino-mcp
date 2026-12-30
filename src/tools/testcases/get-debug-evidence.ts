/**
 * Get Debug Evidence tool — one call for the cheap tier of the debug ladder:
 * flake verdict, regression boundary, and the artifact links. Mirrors the
 * streaming `get_debug_evidence` tool; the composition runs on the gateway.
 */

import { endpoints } from "../../lib/endpoints.js";
import {
  ApiError,
  apiRequest,
  apiRequestJson,
  formatApiErrorBody,
} from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetDebugEvidenceArgs {
  projectId: string;
  testcase_name?: string;
  testcase_id?: string;
  testcase_ids?: string[] | null;
  tests?: { testcase_id: string; testrun_id: string }[] | null;
  testrun_id?: string;
  suite_file_path?: string;
  format?: "json" | "md";
  include_instructions?: boolean;
  maxLength?: number;
}

export const getDebugEvidenceTool = hostedTool("get_debug_evidence");

export async function handleGetDebugEvidence(args?: GetDebugEvidenceArgs) {
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  if (!args?.projectId) {
    throw new Error("projectId is required");
  }

  const testcaseIds = args.testcase_ids ?? [];
  const tests = args.tests ?? [];
  const format = args.format === "md" ? "md" : "json";
  // A batch is always JSON, so it must not take the raw-text path below.
  const isMarkdown =
    format === "md" && testcaseIds.length === 0 && tests.length === 0;

  try {
    const url = endpoints.getDebugEvidence({
      projectId: String(args.projectId),
      ...(args.testcase_name
        ? { testcase_name: String(args.testcase_name) }
        : {}),
      ...(args.testcase_id ? { testcase_id: String(args.testcase_id) } : {}),
      ...(testcaseIds.length > 0
        ? { testcase_ids: testcaseIds.join(",") }
        : {}),
      // The route reads each test as <testcase_id>@<testrun_id>.
      ...(tests.length > 0
        ? {
            tests: tests
              .map((t) => `${t.testcase_id}@${t.testrun_id}`)
              .join(","),
          }
        : {}),
      ...(args.testrun_id ? { testrun_id: String(args.testrun_id) } : {}),
      ...(args.suite_file_path
        ? { suite_file_path: String(args.suite_file_path) }
        : {}),
      ...(format === "md" ? { format } : {}),
      // Query-string boolean: only an explicit true opts in.
      ...(args.include_instructions === true
        ? { include_instructions: "true" }
        : {}),
      ...(typeof args.maxLength === "number" && args.maxLength > 0
        ? { maxLength: Math.floor(args.maxLength) }
        : {}),
    });
    const headers = { Authorization: `Bearer ${token}` };

    // Markdown must reach the agent as raw text; parsing it as JSON would fail.
    if (isMarkdown) {
      const response = await apiRequest(url, { headers });
      const text = await response.text();
      if (!response.ok) {
        const formattedErrorText = formatApiErrorBody(text);
        let body: unknown = text;
        try {
          body = JSON.parse(text);
        } catch {
          // A non-JSON error body stays text.
        }
        throw new ApiError(
          `API request failed: ${response.status} ${response.statusText}${
            formattedErrorText ? `\n${formattedErrorText}` : ""
          }`,
          response.status,
          body
        );
      }
      return { content: [{ type: "text", text }] };
    }

    const response = await apiRequestJson<unknown>(url, { headers });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get debug evidence: ${errorMessage}`, {
      cause: error,
    });
  }
}
