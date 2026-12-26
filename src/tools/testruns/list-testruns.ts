/**
 * List test runs tool
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListTestRunsArgs {
  projectId: string;
  by_branch?: string;
  by_time_interval?: string;
  by_author?: string;
  by_commit?: string;
  by_environment?: string;
  by_status?: "passed" | "failed" | "interrupted" | "incomplete" | "running";
  by_test_case_tags?: string;
  by_test_controls?: string;
  by_run_tags?: string;
  by_rerun?: "only" | "hide";
  search?: string;
  sort?: "counter_desc" | "counter_asc" | "duration_asc" | "duration_desc";
  limit?: number;
  page?: number;
}

interface ListTestRunsParams {
  projectId: string;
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
}

export const listTestRunsTool = hostedTool("list_testruns");

export async function handleListTestRuns(args?: ListTestRunsArgs) {
  // Read PAT from environment variable (set in mcp.json) or from args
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

  try {
    const params: ListTestRunsParams = {
      projectId: String(args.projectId),
    };

    if (args?.by_branch) {
      params.by_branch = String(args.by_branch);
    }
    if (args?.by_time_interval) {
      params.by_time_interval = String(args.by_time_interval);
    }
    if (args?.by_author) {
      params.by_author = String(args.by_author);
    }
    if (args?.by_commit) {
      params.by_commit = String(args.by_commit);
    }
    if (args?.by_environment) {
      params.by_environment = String(args.by_environment);
    }
    if (args?.by_status) {
      params.by_status = String(args.by_status);
    }
    if (args?.by_test_case_tags) {
      params.by_test_case_tags = String(args.by_test_case_tags);
    }
    if (args?.by_test_controls) {
      params.by_test_controls = String(args.by_test_controls);
    }
    if (args?.by_run_tags) {
      params.by_run_tags = String(args.by_run_tags);
    }
    if (args?.by_rerun) {
      params.by_rerun = String(args.by_rerun);
    }
    if (args?.search) {
      params.search = String(args.search);
    }
    if (args?.sort) {
      params.sort = String(args.sort);
    }
    if (args?.limit !== undefined) {
      params.limit = Number(args.limit);
    }
    if (args?.page !== undefined) {
      params.page = Number(args.page);
    }

    const listTestRunsUrl = endpoints.listTestRuns(params);

    const response = await apiRequestJson<unknown>(listTestRunsUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list test runs: ${errorMessage}`, {
      cause: error,
    });
  }
}
