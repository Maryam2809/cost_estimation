import { NextResponse } from "next/server";
import { LANGUAGE_LOC_PER_FP } from "@/lib/engine/constants";
import type { Complexity, FpaComponent, FpType } from "@/lib/engine/types";

export const runtime = "nodejs";

const componentTemplates: Array<{ type: FpType; label: string; complexity: Complexity; keywords: string[] }> = [
  { type: "ILF", label: "Core records managed by the system", complexity: "avg", keywords: ["record", "store", "database", "account", "order", "catalogue", "catalog"] },
  { type: "EI", label: "Create or update records", complexity: "avg", keywords: ["create", "update", "submit", "book", "place", "checkout", "register"] },
  { type: "EO", label: "Reports and summaries", complexity: "avg", keywords: ["report", "summary", "dashboard", "analytics", "export"] },
  { type: "EQ", label: "Search and status lookups", complexity: "avg", keywords: ["search", "lookup", "status", "track", "view"] },
  { type: "EIF", label: "External system integration", complexity: "avg", keywords: ["integration", "external", "api", "payment", "inventory", "third-party", "legacy"] },
];

function hasAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword));
}

function createComponent(index: number, type: FpType, label: string, complexity: Complexity): FpaComponent {
  return { id: `ai-${index}`, type, label, complexity, count: 1 };
}

function fallbackDraft(description: string) {
  const text = description.toLowerCase();
  const components = componentTemplates
    .filter((template) => hasAny(text, template.keywords))
    .map((template, index) => createComponent(index + 1, template.type, template.label, template.complexity));

  if (components.length === 0) {
    components.push(
      createComponent(1, "ILF", "Main information stored by the system", "avg"),
      createComponent(2, "EI", "Main user submission or update", "avg"),
      createComponent(3, "EQ", "Main lookup or view screen", "avg"),
    );
  }

  const language = text.includes("python")
    ? "Python"
    : text.includes("javascript") || text.includes("typescript") || text.includes("web")
      ? "JavaScript / TypeScript"
      : "Java";
  const locPerFp = LANGUAGE_LOC_PER_FP.find((item) => item.language === language)?.locPerFp ?? 53;

  return {
    name: "Draft project estimate",
    components,
    suggestedLanguage: language,
    locPerFp,
    suggestedCocomoMode: text.includes("safety") || text.includes("regulated") || text.includes("embedded") ? "embedded" : "organic",
    assumptions: [
      "The generated FPA rows are a first draft and must be reviewed by a human.",
      "External integrations may need extra contingency if documentation or API quality is uncertain.",
      "Scope changes should be re-entered before accepting the final cost.",
    ],
  };
}

export async function POST(request: Request) {
  let body: { description?: string };
  try {
    body = (await request.json()) as { description?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const description = body.description?.trim() ?? "";
  if (description.length < 20) {
    return NextResponse.json({ error: "Please provide a fuller project scenario first." }, { status: 400 });
  }

  return NextResponse.json(fallbackDraft(description));
}
