import { endpoints } from "../../lib/endpoints.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";
import { postRerun } from "./_rerun.js";

export const runSelectedTestsTool = hostedTool("run_selected_tests");

export async function handleRunSelectedTests(args?: Record<string, unknown>) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }
  // The gateway checks the body with the hosted schema and refuses unknown keys;
  // confirm_token goes as given, so a run starts only with the preview's token.
  const { projectId, token: _token, ...body } = args ?? {};
  try {
    return await postRerun(
      endpoints.runSelectedTests(String(projectId)),
      token,
      body,
      "run"
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to run the selected tests: ${msg}`, {
      cause: error,
    });
  }
}
