// Module-exists check for the Task Management Playbook playbook.
//
// Answers two questions against your Semantius instance, via the
// semantius CLI (must be installed and signed in: `semantius use <host>`):
//
//   1. Exact: does module "task-management" ("Task Management") exist?
//   2. Overlap: which other modules already hold this playbook's key
//      entities, ranked by how many they hold?
//
// Exact hit means extend that module, never rebuild. Overlap is
// evidence for the agent to judge: generic entities (Vendor, Contract)
// prove nothing, domain entities (Candidate, SaaS Application) suggest
// a differently named twin. No threshold verdict. Entity matching is
// by normalized label (singular/plural), so renamed entities are missed.
//
// Usage: bun scripts/check-module.ts
// Output: JSON on stdout. Exit 0 = check ran, 1 = CLI missing or failed.

import { spawnSync } from "node:child_process";

const MODULE_NAME = "Task Management";
const MODULE_SLUG = "task-management";
const KEY_ENTITIES: string[] = ["Tasks","Projects","Team Members","Teams","Recurring Tasks","Project Sections","Checklist Items","Project Template Tasks","Project Templates","Tags","Task Tags","Project Members","Project Status Updates","Milestones","Task Dependencies","Task Assignments","Task Approvals","Time Entries","Task Templates"];

type Module = { id: number; module_name: string; module_slug: string };
type Entity = {
  table_name: string;
  singular_label: string;
  plural_label: string;
  module_id: number;
};

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const validateModules = (value: unknown): Module[] => {
  if (!Array.isArray(value)) {
    fail("semantius CLI returned unexpected output for read_module: expected a JSON array of modules.");
  }
  for (const item of value as unknown[]) {
    if (
      !isRecord(item) ||
      typeof item.id !== "number" ||
      typeof item.module_name !== "string" ||
      typeof item.module_slug !== "string"
    ) {
      fail(
        "semantius CLI returned unexpected output for read_module: each module needs a numeric id and string module_name and module_slug.",
      );
    }
  }
  return value as Module[];
};

const validateEntities = (value: unknown): Entity[] => {
  if (!Array.isArray(value)) {
    fail("semantius CLI returned unexpected output for read_entity: expected a JSON array of entities.");
  }
  for (const item of value as unknown[]) {
    const labelOk = (label: unknown) =>
      label === undefined || label === null || typeof label === "string";
    if (
      !isRecord(item) ||
      typeof item.table_name !== "string" ||
      !labelOk(item.singular_label) ||
      !labelOk(item.plural_label) ||
      typeof item.module_id !== "number"
    ) {
      fail(
        "semantius CLI returned unexpected output for read_entity: each entity needs a string table_name, string or null singular_label and plural_label, and a numeric module_id.",
      );
    }
  }
  return value as Entity[];
};

const call = (tool: string, args: object): unknown => {
  const r = spawnSync("semantius", ["call", "crud", tool, JSON.stringify(args)], {
    encoding: "utf8",
    timeout: 30_000,
  });
  if (r.error || r.status !== 0) {
    const timedOut = (r.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT";
    console.error(
      timedOut
        ? `semantius CLI timed out (${tool}) after 30s: network or instance unreachable, not an install problem. Check connectivity and retry.`
        : `semantius CLI failed (${tool}): ${r.error?.message ?? r.stderr ?? r.status}`,
    );
    if (!timedOut) {
      console.error("Install the CLI and sign in first: semantius use <your-host>");
    }
    process.exit(1);
  }
  try {
    return JSON.parse(r.stdout) as unknown;
  } catch {
    return fail(
      `semantius CLI returned unexpected output for ${tool}: expected JSON. Check the CLI version and sign-in, then retry.`,
    );
  }
};

const normalize = (s: string): string => {
  const words = s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!words) return words;
  const parts = words.split(" ");
  let last = parts[parts.length - 1];
  if (last.length > 3 && last.endsWith("ies")) {
    last = `${last.slice(0, -3)}y`;
  } else if (/(ches|shes|sses|xes|zes)$/.test(last)) {
    last = last.slice(0, -2);
  } else if (last.endsWith("s") && !last.endsWith("ss")) {
    last = last.slice(0, -1);
  }
  parts[parts.length - 1] = last;
  return parts.join(" ");
};

const MODULE_LIMIT = 1000;
const ENTITY_LIMIT = 5000;
const modules = validateModules(
  call("read_module", {
    select: "id,module_name,module_slug",
    limit: MODULE_LIMIT,
  }),
);
const entities = validateEntities(
  call("read_entity", {
    select: "table_name,singular_label,plural_label,module_id",
    limit: ENTITY_LIMIT,
  }),
);
const truncated =
  modules.length >= MODULE_LIMIT || entities.length >= ENTITY_LIMIT;
if (truncated) {
  console.error(
    "WARNING: result hit the read limit; the check may miss modules " +
      "or entities and a 'build new' verdict is not reliable.",
  );
}

const exact = modules.find((m) => m.module_slug === MODULE_SLUG) ?? null;
// Both name and slug are unique fields: a module with the deterministic
// name under a different slug would collide on build, so it is an exact
// hit too, not "build new".
const exactByName =
  exact ?? modules.find((m) => m.module_name === MODULE_NAME) ?? null;

const wanted = new Map(KEY_ENTITIES.map((e) => [normalize(e), e]));
const byModule = new Map<number, string[]>();
for (const e of entities) {
  for (const label of [e.singular_label, e.plural_label]) {
    const hit = wanted.get(normalize(label ?? ""));
    if (hit) {
      const list = byModule.get(e.module_id) ?? [];
      if (!list.includes(hit)) list.push(hit);
      byModule.set(e.module_id, list);
    }
  }
}

const overlap = [...byModule.entries()]
  .map(([moduleId, matched]) => {
    const m = modules.find((x) => x.id === moduleId);
    return {
      module: m?.module_name ?? `module ${moduleId}`,
      slug: m?.module_slug ?? null,
      matchedEntities: matched,
      matched: matched.length,
      of: KEY_ENTITIES.length,
    };
  })
  .sort((a, b) => b.matched - a.matched);

console.log(
  JSON.stringify(
    {
      moduleName: MODULE_NAME,
      moduleSlug: MODULE_SLUG,
      exactMatch: exactByName
        ? { module: exactByName.module_name, slug: exactByName.module_slug }
        : null,
      overlap,
      truncated,
      verdict: exactByName
        ? "exists: extend this module, never rebuild"
        : "no exact module: judge the overlap evidence; build new unless a listed module is this domain under another name",
    },
    null,
    2,
  ),
);
