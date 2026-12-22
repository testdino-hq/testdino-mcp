/**
 * Re-run tests in CI — the tool that spends CI minutes. Refusals arrive as a
 * 400 body, not an exception; see _rerun.ts.
 */

import { endpoints } from "../../lib/endpoints.js";
import { getApiKey } from "../../lib/env.js";
import { postRerun } from "./_rerun.js";
import { hostedTool } from "../../hosted/index.js";

interface RerunTestArgs {
  projectId?: string;
  runId?: string;
  workflow?: string;
  ref?: string;
  mode?: string;
  scope?: string;
  testIds?: string[];
  excludeTestIds?: string[];
  tags?: string[];
  confirm?: boolean;
}

export const rerunTestTool = hostedTool("rerun_test");

export async function handleRerunTest(args?: RerunTestArgs) {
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

  if (!args?.runId) {
    throw new Error("runId is required");
  }

  try {
    return await postRerun(
      endpoints.rerunTest(String(args.projectId)),
      token,
      // An unset field is absent from the JSON, not null.
      {
        runId: String(args.runId),
        workflow: args.workflow,
        ref: args.ref,
        mode: args.mode,
        scope: args.scope,
        testIds: args.testIds,
        excludeTestIds: args.excludeTestIds,
        tags: args.tags,
        // Forwarded as given, never coerced: the gateway refuses a non-boolean,
        // and coercing the string "false" would start a re-run nobody approved.
        confirm: args.confirm,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to re-run the tests: ${errorMessage}`, {
      cause: error,
    });
  }
}
