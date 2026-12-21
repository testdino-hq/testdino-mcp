// Copies the hosted MCP's catalogue into this package: tool definitions and
// connect-time instructions (src/hosted/catalogue.ts), the parity fixtures and
// the skills guide. The source is microservices origin/master, never a working
// tree, so a feature branch or local edit there cannot leak in.
//
// Usage: npm run sync:hosted -- <microservicesDir> [--only tool_a,tool_b] [--out <dir>]
//   --only  refresh only these tools, which must already be in the fixture: their
//           catalogue and fixture entries and validation cases. Everything else
//           (other tools, instructions, guide, catalogue source) stays as captured
//   --out   write under this directory instead of the repository (for a dry run)
//
// The shared @testdino libs load from the microservices checkout's built dist;
// nothing this script copies is defined in them.

import { execFileSync } from "node:child_process";
import { hostedCatalogue } from "../src/hosted/catalogue.js";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SERVICE = "services/mcp/node";
const CARD_BUILD = ["--config", "tsup.card.config.ts"];
const AUDIT_CARD_URI = "ui://testdino/audit-report/v1";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILES = {
  catalogue: "src/hosted/catalogue.ts",
  fixture: "tests/fixtures/hosted-catalogue.json",
  validation: "tests/fixtures/hosted-validation.json",
  guide: "docs/skill.md",
};

type Json = Record<string, unknown>;
export interface Tool extends Json {
  name: string;
  _meta?: { ui?: { resourceUri?: string } };
}
export interface Dump {
  instructions: string | null;
  tools: Tool[];
  prompts: Json[];
  resources: { uri: string }[];
  guide: string;
  promptSamples: Record<string, Json>;
  validationTexts: Record<string, string>;
}
interface PromptSample {
  prompt: string;
  arguments: Record<string, string>;
  result: Json;
}
interface Fixture {
  _source: string;
  tools: Tool[];
  prompts: Json[];
  promptSamples: Record<string, PromptSample>;
  guideSha256: string;
  resources: Json[];
  instructions?: string | null;
}
interface ValidationCase {
  label: string;
  tool: string;
  arguments: Json;
  text?: string;
}
interface ValidationFixture {
  source: string;
  cases: ValidationCase[];
}

// Without its built HTML the hosted server drops every card silently: no tool
// carries _meta and no card is listed, so a dump like that must never be written.
export function assertCardsPresent(dump: Pick<Dump, "tools" | "resources">) {
  const uris = new Set(dump.resources.map((r) => r.uri));
  const cardTools = dump.tools.filter((t) => t._meta?.ui?.resourceUri);
  if (cardTools.length === 0 || !uris.has(AUDIT_CARD_URI)) {
    throw new Error(
      "the hosted dump has no cards: the card HTML was not built, so the copy would drop every card"
    );
  }
  for (const tool of cardTools) {
    if (!uris.has(tool._meta!.ui!.resourceUri!)) {
      throw new Error(`${tool.name} names a card that is not listed`);
    }
  }
}

// A partial refresh replaces the named tools in place and nothing else.
export function refreshTools<T extends { name: string }>(
  current: T[],
  hosted: T[],
  only: string[]
): T[] {
  const missing = only.filter((name) => !current.some((t) => t.name === name));
  if (missing.length > 0) {
    throw new Error(
      `${missing.join(", ")} not captured yet: a new tool needs a full refresh`
    );
  }
  return current.map((tool) => {
    if (!only.includes(tool.name)) return tool;
    const fresh = hosted.find((t) => t.name === tool.name);
    if (!fresh) throw new Error(`${tool.name} is not on the hosted MCP`);
    return fresh;
  });
}

// A repeat refresh of the same tools replaces its own note instead of stacking one.
export function withNote(source: string, prefix: string, note: string) {
  const start = source.indexOf(prefix);
  if (start === -1) return source + note;
  const end =
    source.indexOf("removes this note.", start) + "removes this note.".length;
  return source.slice(0, start) + note + source.slice(end);
}

function git(msDir: string, ...args: string[]): string {
  return execFileSync("git", ["-C", msDir, ...args], {
    encoding: "utf-8",
  }).trim();
}

function dumpHosted(
  msDir: string,
  requests: Json
): {
  dump: Dump;
  commit: string;
  date: string;
} {
  git(msDir, "fetch", "--quiet", "origin", "master");
  const commit = git(msDir, "rev-parse", "--verify", "origin/master^{commit}");
  const date = git(msDir, "show", "-s", "--format=%cs", commit);
  const work = mkdtempSync(join(tmpdir(), "testdino-mcp-sync-"));
  try {
    const archive = join(work, "archive.tar");
    git(msDir, "archive", "--output", archive, commit, SERVICE);
    execFileSync("tar", ["-xf", archive, "-C", work]);
    const serviceDir = join(work, SERVICE);
    const modules = join(msDir, SERVICE, "node_modules");
    if (!existsSync(modules)) {
      throw new Error(
        `${modules} is missing: install the mcp service's dependencies in microservices first`
      );
    }
    symlinkSync(modules, join(serviceDir, "node_modules"));
    execFileSync(join(serviceDir, "node_modules/.bin/tsup"), CARD_BUILD, {
      cwd: serviceDir,
      stdio: "ignore",
    });
    const requestsFile = join(work, "requests.json");
    const outFile = join(work, "dump.json");
    writeFileSync(requestsFile, JSON.stringify(requests));
    execFileSync(
      join(repoRoot, "node_modules/.bin/tsx"),
      [
        join(repoRoot, "scripts/dump-hosted.ts"),
        serviceDir,
        requestsFile,
        outFile,
      ],
      {
        cwd: serviceDir,
        stdio: ["ignore", "ignore", "inherit"],
        env: {
          ...process.env,
          MONGODB_URI: "mongodb://sync.invalid:27017/none",
          LOG_LEVEL: "error",
          NODE_ENV: "development",
        },
      }
    );
    const dump = JSON.parse(readFileSync(outFile, "utf-8")) as Dump;
    return { dump, commit, date };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

function catalogueModule(data: {
  source: { commit: string; date: string };
  instructions: string | null;
  tools: unknown[];
}): string {
  return `// Generated by scripts/sync-hosted.ts from the hosted MCP. Do not edit: run npm run sync:hosted.

export interface HostedTool {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: Record<string, unknown>;
  execution?: Record<string, unknown>;
  _meta?: Record<string, unknown>;
}

export interface HostedCatalogue {
  source: { commit: string; date: string };
  instructions: string | null;
  tools: HostedTool[];
}

export const hostedCatalogue: HostedCatalogue = ${JSON.stringify(data, null, 2)};
`;
}

function main() {
  const args = process.argv.slice(2);
  const msDir = args.find(
    (a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")
  );
  if (!msDir) {
    throw new Error(
      "usage: npm run sync:hosted -- <microservicesDir> [--only a,b] [--out dir]"
    );
  }
  const flag = (name: string) => {
    const i = args.indexOf(name);
    return i === -1 ? undefined : args[i + 1];
  };
  const only = flag("--only")?.split(",").filter(Boolean);
  const out = resolve(flag("--out") ?? repoRoot);
  const read = <T>(file: string) =>
    JSON.parse(readFileSync(join(repoRoot, file), "utf-8")) as T;
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(out, file)), { recursive: true });
    writeFileSync(join(out, file), text);
  };

  const fixture = read<Fixture>(FILES.fixture);
  const validation = read<ValidationFixture>(FILES.validation);
  const { dump, commit, date } = dumpHosted(resolve(msDir), {
    promptSamples: Object.fromEntries(
      Object.entries(fixture.promptSamples).map(([k, s]) => [
        k,
        { prompt: s.prompt, arguments: s.arguments },
      ])
    ),
    validationCases: validation.cases
      .filter((c) => !only || only.includes(c.tool))
      .map(({ label, tool, arguments: a }) => ({ label, tool, arguments: a })),
  });
  assertCardsPresent(dump);
  const short = commit.slice(0, 9);

  write(
    FILES.catalogue,
    catalogueModule(
      only
        ? {
            ...hostedCatalogue,
            tools: refreshTools<{ name: string }>(
              hostedCatalogue.tools,
              dump.tools,
              only
            ),
          }
        : {
            source: { commit, date },
            instructions: dump.instructions,
            tools: dump.tools,
          }
    )
  );

  const inScope = (tool: string) => !only || only.includes(tool);
  const cases = validation.cases.map((c) =>
    inScope(c.tool) ? { ...c, text: dump.validationTexts[c.label] } : c
  );

  if (only) {
    const prefix = ` Partial refresh: ${only.join(", ")} from`;
    const note = `${prefix} microservices master @ ${short} (${date}); the rest is from the earlier capture. The next full refresh removes this note.`;
    write(
      FILES.fixture,
      JSON.stringify(
        {
          ...fixture,
          _source: withNote(fixture._source, prefix, note),
          tools: refreshTools(fixture.tools, dump.tools, only),
        },
        null,
        1
      )
    );
    write(
      FILES.validation,
      JSON.stringify(
        { source: withNote(validation.source, prefix, note), cases },
        null,
        2
      ) + "\n"
    );
    return;
  }

  const fullSource = `tools/list, resources/list, prompts/list, prompts/get samples, the connect-time instructions and the skills guide of the hosted MCP: testdino-hq/microservices master @ ${short} (${date}), dumped in-process with the card HTML built by scripts/sync-hosted.ts. Refresh with npm run sync:hosted, never by hand.`;
  const promptSamples = Object.fromEntries(
    Object.entries(fixture.promptSamples).map(([k, s]) => [
      k,
      {
        prompt: s.prompt,
        arguments: s.arguments,
        result: dump.promptSamples[k],
      },
    ])
  );
  write(
    FILES.fixture,
    JSON.stringify(
      {
        _source: fullSource,
        tools: dump.tools,
        prompts: dump.prompts,
        promptSamples,
        guideSha256: createHash("sha256").update(dump.guide).digest("hex"),
        resources: dump.resources,
        instructions: dump.instructions,
      },
      null,
      1
    )
  );
  write(
    FILES.validation,
    JSON.stringify(
      {
        source: `zod refusals of the hosted MCP, captured by scripts/sync-hosted.ts from microservices master @ ${short} (${date}).`,
        cases,
      },
      null,
      2
    ) + "\n"
  );
  write(FILES.guide, dump.guide);
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
