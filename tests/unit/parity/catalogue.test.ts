// The package exposes what the hosted MCP exposed on sync day
// (tests/fixtures/hosted-catalogue.json): same tools, prompts and guide.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../../../src/server.js";

type Tool = { name: string; inputSchema: Record<string, unknown> };
const hosted = JSON.parse(
  readFileSync(join(__dirname, "../../fixtures/hosted-catalogue.json"), "utf-8")
) as {
  tools: Tool[];
  resources: unknown[];
  prompts: unknown[];
  promptSamples: Record<
    string,
    { prompt: string; arguments: Record<string, string>; result: unknown }
  >;
  guideSha256: string;
  instructions: string;
};

// The only additions: audit report files only a local package can read or write.
// get_audit_report has none: it is read-only, so it never writes a file.
const LOCAL_ARGS: Record<string, string[]> = {
  submit_audit_report: ["markdownReportPath", "writeMarkdown", "outputPath"],
};

function withoutLocalArgs(tool: Tool): Tool {
  const local = LOCAL_ARGS[tool.name];
  if (!local) return tool;
  const schema = tool.inputSchema as {
    properties: Record<string, unknown>;
    required?: string[];
  };
  const properties = Object.fromEntries(
    Object.entries(schema.properties).filter(([key]) => !local.includes(key))
  );
  return { ...tool, inputSchema: { ...schema, properties } };
}

// Hosted tools the package adds later in this re-sync (TDV2-1436); each phase
// removes its names, and the list goes when it is empty.
const NOT_YET = [
  "copy_manual_test_case",
  "reorder_manual_test_cases",
  "bulk_update_manual_test_cases",
  "restore_manual_test_case_version",
  "update_manual_test_case_comment",
  "edit_manual_test_case_data",
  "update_manual_test_suite",
  "list_readiness_releases",
  "get_readiness_release",
  "search_readiness_tests",
  "set_readiness_critical",
  "exclude_readiness_release_run",
  "list_defect_types",
  "set_defect_type",
  "run_selected_tests",
];
const isNotYet = (name: string) => NOT_YET.includes(name);
const isNotYetCard = (uri: string) =>
  NOT_YET.some((name) => uri === `ui://testdino/tool/${name}/v1`);

let client: Client;

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  client = new Client({ name: "catalogue-test", version: "0" });
  await client.connect(clientSide);
});

afterAll(() => client.close());

describe("same catalogue as the hosted MCP", () => {
  it("lists the hosted tools, definition for definition", async () => {
    const { tools } = await client.listTools();
    const hostedTools = hosted.tools
      .filter((t) => !isNotYet(t.name))
      .map((t) =>
        t.name === "submit_audit_report"
          ? {
              ...t,
              inputSchema: {
                ...t.inputSchema,
                // markdownReportPath can stand in for markdownReport here.
                required: (t.inputSchema.required as string[]).filter(
                  (r) => r !== "markdownReport"
                ),
              },
            }
          : t
      );
    expect(tools.map((t) => withoutLocalArgs(t as Tool))).toEqual(hostedTools);
  });

  it("adds only the local audit-file arguments", async () => {
    const { tools } = await client.listTools();
    for (const [name, args] of Object.entries(LOCAL_ARGS)) {
      const tool = tools.find((t) => t.name === name)!;
      const hostedTool = hosted.tools.find((t) => t.name === name)!;
      const extra = Object.keys(
        (tool.inputSchema as { properties: object }).properties
      ).filter(
        (key) =>
          !(
            key in (hostedTool.inputSchema as { properties: object }).properties
          )
      );
      expect(extra.sort()).toEqual([...args].sort());
    }
  });

  it("sends the hosted instructions when an agent connects", () => {
    expect(client.getInstructions()).toBe(hosted.instructions);
  });

  it("lists the hosted resources, the MCP Apps card included", async () => {
    const { resources } = await client.listResources();
    expect(resources).toEqual(
      (hosted.resources as { uri: string }[]).filter(
        (r) => !isNotYetCard(r.uri)
      )
    );
  });

  it("lists the hosted prompts", async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts).toEqual(hosted.prompts);
  });

  it.each(Object.entries(hosted.promptSamples))(
    "builds %s exactly as the hosted MCP",
    async (_sample, { prompt, arguments: args, result }) => {
      expect(await client.getPrompt({ name: prompt, arguments: args })).toEqual(
        result
      );
    }
  );

  it("serves the hosted skills guide, as resource and as prompt", async () => {
    const sha = (text: string) =>
      createHash("sha256").update(text).digest("hex");
    const resource = await client.readResource({
      uri: "testdino://skills/guide",
    });
    const prompt = await client.getPrompt({ name: "testdino_guide" });
    const text = (resource.contents[0] as { text: string }).text;
    expect(sha(text)).toBe(hosted.guideSha256);
    expect(prompt.messages[0].content).toEqual({ type: "text", text });
  });
});
