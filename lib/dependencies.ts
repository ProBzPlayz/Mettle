import { reopenIdentity } from "./identity";
import type { RecordState } from "./progress";
export const stages = [
  "services",
  "assets",
  "trust",
  "priorities",
  "targets",
] as const;
export type Stage = (typeof stages)[number];
export const names = [
  "Service cards",
  "Asset register",
  "Trust map",
  "Priority register",
  "Improvement targets",
];
export const categories = [
  "Account or identity",
  "Device",
  "Software or cloud service",
  "Data or information",
  "Supplier or recovery dependency",
];
export const nodes = [
  "Service owner",
  "Users",
  "Administrator",
  "Identity provider",
  "Device",
  "Application or cloud service",
  "Data",
  "Supplier",
  "Recovery contact",
];
export const gaps = [
  "Unknown ownership",
  "Excess access",
  "Single route or person",
  "Missing supplier contact",
  "Untested recovery",
];
export const assetFields = [
  "Category",
  "Description and purpose",
  "Owner",
  "Service supported",
  "Data handled",
  "Access group",
  "Supplier",
  "Importance",
  "Known safeguard",
  "Open question",
  "Review date",
];
const serviceFields = [
  "Service name",
  "Purpose and minimum outcome",
  "People who rely on it",
  "Information required",
  "Accounts and devices required",
  "Applications and suppliers required",
  "What could make it unavailable or unsafe?",
  "Effect of interruption or compromise",
  "Possible safe workaround",
  "Restoration need",
  "Owner",
  "Open question",
];
const priorityFields = [
  "Asset or service",
  "Property affected",
  "Potential impact",
  "Existing safeguard",
  "Unknown or gap",
  "Priority",
  "Owner",
  "Next action",
  "Review date",
  "Why is this priority appropriate?",
];
export const minimum = { services: 3, assets: 12, priorities: 8 };
export type Register = keyof typeof minimum;
export const code = (c: string, id: Stage) =>
  c + ":m1-" + (stages.indexOf(id) + 1) + ":" + id;
export function reopenDependencies(
  r: RecordState,
  c: string,
  id: Stage = "services",
) {
  const entries = { ...r.entries },
    keys = stages.slice(stages.indexOf(id)).map((x) => code(c, x));
  for (const k of keys) entries[k + ":review"] = "";
  return reopenIdentity(
    { ...r, entries, passed: r.passed.filter((x) => !keys.includes(x)) },
    c,
  );
}
export function editDependency(
  r: RecordState,
  c: string,
  id: Stage,
  patch: Record<string, string>,
) {
  const next = reopenDependencies(r, c, id);
  for (const [k, v] of Object.entries(patch))
    next.entries[code(c, id) + ":" + k] = v;
  return next;
}
export function ref(id: Register, i: number) {
  return (
    { services: "S", assets: "A", priorities: "R" }[id] +
    "-" +
    String(i + 1).padStart(3, "0")
  );
}
export function dependencies(r: RecordState, c: string) {
  const get = (id: Stage, k: string) =>
    r.entries?.[code(c, id) + ":" + k] ?? "";
  const passed = (id: Stage) => r.passed.includes(code(c, id));
  const count = (id: Register) =>
    Math.min(
      100,
      Math.max(minimum[id], parseInt(get(id, "count"), 10) || minimum[id]),
    );
  const list = (id: Register) =>
    Array.from({ length: count(id) }, (_, i) => ref(id, i));
  const services = list("services"),
    assets = list("assets"),
    items = [...services, ...assets];
  function describe(value: string) {
    const i = Number(value.slice(2)) - 1;
    const name = value.startsWith("A-")
      ? get("assets", i + "-1")
      : value.startsWith("S-")
        ? get("services", i + "-0")
        : "";
    return name ? value + " · " + name.slice(0, 70) : value;
  }
  const flagged = (n: number) =>
    gaps.filter((_, j) => get("trust", n + "-flag" + j) === "yes");
  function groups(id: Stage) {
    function group(
      title: string,
      i: number,
      labels: string[],
      options: Record<number, string[]> = {},
      date = -1,
    ) {
      return {
        title,
        items: labels.map((label, j) => ({
          label,
          key: i + "-" + j,
          options: options[j],
          date: j === date,
        })),
      };
    }
    switch (id) {
      case "services":
        return services.map((x, i) =>
          group(
            x +
              " · " +
              (["Delivery", "Communication or revenue", "Support or recovery"][
                i
              ] || "Additional service"),
            i,
            serviceFields,
          ),
        );
      case "assets":
        return assets.map((x, i) =>
          group(x, i, assetFields, { 0: categories, 3: services }, 10),
        );
      case "trust":
        return [
          group("Service at the centre", 0, ["Service"], { 0: services }),
          ...nodes.map((x, i) =>
            group(
              x,
              i + 1,
              [
                "Name or fictional identifier",
                "Relationship to service",
                "Review outcome",
              ],
              { 2: ["No gap identified", "Flag for review"] },
            ),
          ),
        ];
      case "priorities":
        return list(id).map((x, i) =>
          group(
            x,
            i,
            priorityFields,
            {
              0: items,
              1: [
                "Confidentiality",
                "Integrity",
                "Availability",
                "Authenticity",
              ],
              5: ["Immediate", "Near term", "Planned", "Monitor"],
            },
            8,
          ),
        );
      case "targets":
        return [
          group("Current baseline", 0, [
            "Known",
            "Unknown",
            "Protected",
            "Unassigned",
            "Overdue",
            "How will the inventory itself be protected?",
          ]),
          ...list("priorities").map((x, i) =>
            group(x + " · " + describe(get("priorities", i + "-0")), i + 1, [
              "Verifiable improvement target",
              "Evidence of completion",
              "Dependency or approval",
              "Fallback if blocked",
            ]),
          ),
        ];
    }
  }
  function issue(id: Stage) {
    const earlier = stages.slice(0, stages.indexOf(id)).find((s) => !passed(s));
    if (!r.passed.includes(c + ":m0-4:baseline"))
      return "Confirm your Module 0 baseline first.";
    if (earlier) return "Confirm " + names[stages.indexOf(earlier)] + " first.";
    const rows = groups(id);
    for (const [i, g] of rows.entries()) {
      for (const f of g.items) {
        const v = get(id, f.key);
        if (
          !v.trim() ||
          (f.options && !f.options.includes(v)) ||
          (f.date && !/^\d{4}-\d\d-\d\d$/.test(v))
        )
          return g.title + " · Complete “" + f.label + "”.";
      }
      if (
        id === "trust" &&
        i &&
        get(id, i + "-2") === "Flag for review" &&
        !flagged(i).length
      )
        return g.title + " · Select at least one concern.";
    }
    if (id === "assets") {
      const missing = categories.filter(
        (cat) => !rows.some((_, i) => get(id, i + "-0") === cat),
      );
      if (missing.length)
        return "Add the missing categories · " + missing.join(", ");
    }
    if (id === "services" || id === "priorities") {
      const distinct = new Set(
        rows.map((_, i) =>
          get(id, i + "-0")
            .trim()
            .toLowerCase(),
        ),
      );
      if (distinct.size < minimum[id])
        return id === "services"
          ? "Name three distinct services."
          : "Choose at least eight distinct items.";
    }
    return get(id, "review") === "yes"
      ? ""
      : "Review your work and tick the confirmation.";
  }
  function notes(id: Stage) {
    return groups(id)
      .map((g, i) =>
        [
          g.title,
          ...g.items.map((f) => f.label + " · " + (get(id, f.key) || "—")),
          id === "trust" && i && get(id, i + "-2") === "Flag for review"
            ? flagged(i).join(", ")
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      )
      .join("\n\n");
  }
  return { get, passed, count, groups, describe, flagged, issue, notes };
}
