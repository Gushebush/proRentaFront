import { loadCbr } from "@/lib/cbr";

export async function GET() {
  try {
    return Response.json(await loadCbr());
  } catch (e) {
    return Response.json({ message: e instanceof Error ? e.message : "cbr.ru недоступен" }, { status: 502 });
  }
}
