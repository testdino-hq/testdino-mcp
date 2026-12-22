import { endpoints } from "../../lib/endpoints.js";
import { callAccount } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const getPullRequestsTool = hostedTool("get_pull_requests");

export async function handleGetPullRequests(args?: Record<string, unknown>) {
  // Every other argument travels as the query; the single-PR route ignores
  // status and limit, exactly as the hosted tool does when pr_id is given.
  const { projectId, pr_id, token: _token, ...query } = args ?? {};
  const url =
    typeof pr_id === "string"
      ? endpoints.pullRequest(String(projectId), pr_id, query)
      : endpoints.pullRequests(String(projectId), query);
  return callAccount(args, url, "get pull requests");
}
