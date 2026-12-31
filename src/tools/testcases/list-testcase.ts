/**
 * List test cases tool
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListTestCasesArgs {
  projectId: string;
  by_testrun_id?: string;
  counter?: string | number;
  by_status?:
    | "passed"
    | "failed"
    | "flaky"
    | "skipped"
    | "interrupted"
    | "incomplete"
    | "running";
  by_testsuite_id?: string;
  by_shard?: number;
  by_machine?: string;
  search?: string;
  sort?: "name_asc" | "name_desc" | "duration_asc" | "duration_desc";
  by_tag?: string;
  by_test_controls?: string;
  by_sentry?: string;
  by_total_runtime?: string;
  by_artifacts?: boolean;
  by_attempt_number?: number;
  by_pages?: number;
  by_branch?: string;
  by_time_interval?: string;
  limit?: number;
  by_environment?: string;
  by_author?: string;
  by_commit?: string;
  by_run_tags?: string;
  summary?: boolean;
  page?: number;
}

interface ListTestCasesParams {
  projectId: string;
  by_testrun_id?: string;
  counter?: string | number;
  by_status?: string;
  by_testsuite_id?: string;
  by_shard?: number;
  by_machine?: string;
  search?: string;
  sort?: string;
  by_tag?: string;
  by_test_controls?: string;
  by_sentry?: string;
  by_total_runtime?: string;
  by_artifacts?: string;
  by_attempt_number?: number;
  by_pages?: number;
  by_branch?: string;
  by_time_interval?: string;
  limit?: number;
  by_environment?: string;
  by_author?: string;
  by_commit?: string;
  by_run_tags?: string;
  summary?: boolean;
  page?: number;
}

export const listTestCasesTool = hostedTool("list_testcase");

export async function handleListTestCases(args?: ListTestCasesArgs) {
  // Read PAT from environment variable (set in mcp.json) or from args
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  try {
    const params: ListTestCasesParams = {
      projectId: String(args?.projectId),
    };

    if (args?.by_testrun_id) {
      params.by_testrun_id = String(args.by_testrun_id);
    }
    if (args?.counter !== undefined) {
      // Forward as-is: number for a single run, comma-separated string for a
      // batch. Number() would turn "43,44" into NaN and drop the batch.
      params.counter = args.counter;
    }
    if (args?.by_status) {
      params.by_status = String(args.by_status);
    }
    if (args?.by_testsuite_id) {
      params.by_testsuite_id = String(args.by_testsuite_id);
    }
    if (args?.by_shard !== undefined) {
      params.by_shard = Number(args.by_shard);
    }
    if (args?.by_machine) {
      params.by_machine = String(args.by_machine);
    }
    if (args?.search) {
      params.search = String(args.search);
    }
    if (args?.sort) {
      params.sort = String(args.sort);
    }
    if (args?.by_tag) {
      params.by_tag = String(args.by_tag);
    }
    if (args?.by_test_controls) {
      params.by_test_controls = String(args.by_test_controls);
    }
    if (args?.by_sentry) {
      params.by_sentry = String(args.by_sentry);
    }
    if (args?.by_total_runtime) {
      params.by_total_runtime = String(args.by_total_runtime);
    }
    if (args?.by_artifacts !== undefined) {
      params.by_artifacts = String(args.by_artifacts);
    }
    if (args?.by_attempt_number !== undefined) {
      params.by_attempt_number = Number(args.by_attempt_number);
    }
    if (args?.by_pages !== undefined) {
      params.by_pages = Number(args.by_pages);
    }
    if (args?.by_branch) {
      params.by_branch = String(args.by_branch);
    }
    if (args?.by_time_interval) {
      params.by_time_interval = String(args.by_time_interval);
    }
    if (args?.limit !== undefined) {
      params.limit = Number(args.limit);
    }
    if (args?.by_environment) {
      params.by_environment = String(args.by_environment);
    }
    if (args?.by_author) {
      params.by_author = String(args.by_author);
    }
    if (args?.by_commit) {
      params.by_commit = String(args.by_commit);
    }
    if (args?.by_run_tags) {
      params.by_run_tags = String(args.by_run_tags);
    }
    if (args?.summary === true) {
      params.summary = true;
    }
    if (args?.page !== undefined) {
      params.page = Number(args.page);
    }

    const listTestCasesUrl = endpoints.listTestCases(params);

    const response = await apiRequestJson<unknown>(listTestCasesUrl, {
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
    throw new Error(`Failed to list test cases: ${errorMessage}`, {
      cause: error,
    });
  }
}
