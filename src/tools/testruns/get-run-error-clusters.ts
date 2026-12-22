import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetRunErrorClustersArgs {
  token?: string;
  projectId: string;
  testrun_id: string;
  status?: "all" | "failed" | "flaky";
}

export const getRunErrorClustersTool = hostedTool("get_run_error_clusters");

export async function handleGetRunErrorClusters(
  args?: GetRunErrorClustersArgs
) {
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

  if (!args?.testrun_id) {
    throw new Error("testrun_id is required");
  }

  try {
    const url = endpoints.runErrorClusters({
      projectId: String(args.projectId),
      testrun_id: String(args.testrun_id),
      ...(args.status ? { status: String(args.status) } : {}),
    });

    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get run error clusters: ${errorMessage}`, {
      cause: error,
    });
  }
}
