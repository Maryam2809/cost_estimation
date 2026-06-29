import { NextResponse } from "next/server";
import { estimate } from "@/lib/engine/estimate";
import { validateScenario } from "@/lib/engine/validate";
import type { Scenario } from "@/lib/engine/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: Scenario;
  try {
    body = (await request.json()) as Scenario;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const errors = validateScenario(body);
  if (errors.length > 0) {
    return NextResponse.json({ error: "Invalid scenario", details: errors }, { status: 400 });
  }
  try {
    const result = estimate(body);
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Engine failure";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
