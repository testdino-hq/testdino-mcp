// Runs inside an archived copy of the hosted MCP (services/mcp/node), started by
// sync-hosted.ts. Writes what an agent receives from the hosted server as JSON.
// Usage: tsx dump-hosted.ts <serviceDir> <requestsFile> <outFile>

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

interface Requests {
  promptSamples: Record<
    string,
    { prompt: string; arguments: Record<string, string> }
  >;
  validationCases: {
    label: string;
    tool: string;
    arguments: Record<string, unknown>;
  }[];
}

const [serviceDir, requestsFile, outFile] = process.argv.slice(2);
if (!serviceDir || !requestsFile || !outFile) {
  throw new Error(
    "usage: dump-hosted.ts <serviceDir> <requestsFile> <outFile>"
  );
}

// The hosted server and the client must share one SDK copy: the service's own.
const fromService = (path: string) =>
  import(pathToFileURL(join(serviceDir, path)).href);

const { buildMcpServer } = await fromService("src/mcp/streaming/sdk/server.ts");
const { Client } = await fromService(
  "node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js"
);
const { InMemoryTransport } = await fromService(
  "node_modules/@modelcontextprotocol/sdk/dist/esm/inMemory.js"
);

const requests = JSON.parse(readFileSync(requestsFile, "utf-8")) as Requests;

const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
await buildMcpServer().connect(serverSide);
const client = new Client({ name: "testdino-mcp-sync", version: "0" });
await client.connect(clientSide);

const { tools } = await client.listTools();
const { prompts } = await client.listPrompts();
const { resources } = await client.listResources();
const guide = await client.readResource({ uri: "testdino://skills/guide" });

const promptSamples: Record<string, unknown> = {};
for (const [sample, req] of Object.entries(requests.promptSamples)) {
  promptSamples[sample] = await client.getPrompt({
    name: req.prompt,
    arguments: req.arguments,
  });
}

// Each case must be refused by input validation; anything else means the case
// reached a handler, and its text would not be a validation refusal.
const validationTexts: Record<string, string> = {};
for (const c of requests.validationCases) {
  let text: string;
  try {
    const result = await client.callTool({
      name: c.tool,
      arguments: c.arguments,
    });
    text = (result.content as { text: string }[])[0]?.text ?? "";
  } catch (error) {
    text = error instanceof Error ? error.message : String(error);
  }
  if (!text.startsWith("MCP error -32602: Input validation error: ")) {
    throw new Error(
      `validation case "${c.label}" was not refused by validation: ${text.slice(0, 200)}`
    );
  }
  validationTexts[c.label] = text;
}

writeFileSync(
  outFile,
  JSON.stringify({
    instructions: client.getInstructions() ?? null,
    tools,
    prompts,
    resources,
    guide: (guide.contents[0] as { text: string }).text,
    promptSamples,
    validationTexts,
  })
);
await client.close();
process.exit(0);
