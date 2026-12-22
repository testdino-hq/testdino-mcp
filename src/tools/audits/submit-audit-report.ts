/**
 * submit_audit_report — write. FINAL STEP of the TestDino Playwright audit flow.
 *
 * Persists a completed audit report to the MCP-owned Mongo store. Call this
 * only AFTER `get_audit_report(action='context')` and after you have analyzed
 * the local Playwright code and produced findings.
 *
 * orgId is required — resolve via health() if the caller does not have it.
 * Matches the streaming `submit_audit_report` contract.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import {
  detectBranch,
  normalizeAuditErrorMessage,
  normalizeMarkdownReport,
  readMarkdownFromPath,
  writeLocalReport,
} from "./shared.js";
import { hostedTool } from "../../hosted/index.js";

interface SubmitAuditReportArgs {
  token?: string;
  projectId: string;
  orgId: string;
  branch?: string;
  scope?: "testcase" | "feature" | "spec_file" | "suite";
  target?: Record<string, unknown>;
  reportName?: string;
  score: number;
  findings?: Array<Record<string, unknown>>;
  recommendations?: string[];
  markdownReport?: string;
  markdownReportPath?: string;
  writeMarkdown?: boolean;
  outputPath?: string;
}

const hostedSubmit = hostedTool("submit_audit_report");
const hostedSchema = hostedSubmit.inputSchema as {
  properties: Record<string, unknown>;
  required?: string[];
};

// The hosted definition plus the audit-file arguments only a local package can serve.
export const submitAuditReportTool = {
  ...hostedSubmit,
  inputSchema: {
    ...hostedSchema,
    properties: {
      ...hostedSchema.properties,
      markdownReportPath: {
        type: "string",
        description:
          "Path to a local markdown file to read for submission. Relative from TESTDINO_MCP_WORKSPACE (or an absolute path). Preferred over markdownReport.",
      },
      writeMarkdown: {
        type: "boolean",
        description:
          "When true, also write the submitted markdown to a local file. Ignored when markdownReportPath was supplied (the file already exists on disk).",
      },
      outputPath: {
        type: "string",
        description:
          "Relative file path for the local save (see writeMarkdown). Resolved from TESTDINO_MCP_WORKSPACE. Defaults to TEST-AUDIT.md.",
      },
    },
    // markdownReportPath can stand in for markdownReport here.
    required: (hostedSchema.required ?? []).filter(
      (r) => r !== "markdownReport"
    ),
  },
};

export async function handleSubmitAuditReport(args?: SubmitAuditReportArgs) {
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

  const explicitBranch =
    typeof args.branch === "string" && args.branch.trim()
      ? args.branch.trim()
      : undefined;
  const inferredBranch = explicitBranch || detectBranch();

  try {
    // Resolve markdown: prefer file path, fall back to inline.
    let markdownReport = args.markdownReport;
    if (!markdownReport && args.markdownReportPath) {
      markdownReport = await readMarkdownFromPath(args.markdownReportPath);
    }
    const normalizedMarkdownReport =
      typeof markdownReport === "string"
        ? normalizeMarkdownReport(markdownReport)
        : "";

    if (!normalizedMarkdownReport) {
      throw new Error(
        "markdownReport (or a valid markdownReportPath) is required to submit an audit report"
      );
    }

    const submitUrl = endpoints.submitAuditReport({
      projectId: String(args.projectId),
    });

    let response = await apiRequestJson(submitUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: {
        orgId: args.orgId,
        ...(inferredBranch ? { branch: inferredBranch } : {}),
        scope: args.scope,
        target: args.target,
        reportName: args.reportName,
        score: args.score,
        findings: args.findings,
        recommendations: args.recommendations,
        markdownReport: normalizedMarkdownReport,
      },
    });

    // Local file save only when the markdown was NOT read from a path
    // (path implies the file already exists on disk).
    if (args.writeMarkdown && !args.markdownReportPath) {
      try {
        const writeResult = await writeLocalReport(
          normalizedMarkdownReport,
          args.outputPath
        );
        response = {
          ...(response as Record<string, unknown>),
          localReportWrite: writeResult,
        };
      } catch (writeError) {
        response = {
          ...(response as Record<string, unknown>),
          localReportWrite: {
            saved: false,
            reason:
              writeError instanceof Error
                ? writeError.message
                : String(writeError),
          },
        };
      }
    }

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
    throw new Error(
      `Failed to submit audit report: ${normalizeAuditErrorMessage(errorMessage)}`,
      { cause: error }
    );
  }
}
