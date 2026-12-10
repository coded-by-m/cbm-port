import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { avisar } from "@/lib/leads/avisar";
import { avisosPendentes, registrarAviso } from "@/lib/leads/banco";
import { leadsProntos } from "@/lib/leads/config";

/**
 * Reenvio dos avisos pendentes: leads que foram GRAVADOS mas cujo aviso ao
 * responsável falhou (provedor de e-mail fora do ar, webhook recusando).
 *
 * Chamada pelo cron da Vercel (`vercel.json`), que manda
 * `Authorization: Bearer <CRON_SECRET>`. Sem `CRON_SECRET` configurado a rota
 * recusa tudo. A resposta traz só contagens — nenhum dado de lead.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function autorizado(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo) return false;
  const recebido = Buffer.from(req.headers.get("authorization") ?? "");
  const esperado = Buffer.from(`Bearer ${segredo}`);
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

export async function GET(req: Request) {
  const semCache = { headers: { "Cache-Control": "no-store" } };
  if (!autorizado(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401, ...semCache });
  if (!leadsProntos()) return NextResponse.json({ ok: true, skipped: "not_configured" }, semCache);

  let pendentes = 0;
  let entregues = 0;
  try {
    const lista = await avisosPendentes(20);
    pendentes = lista.length;
    for (const lead of lista) {
      const aviso = await avisar(lead);
      await registrarAviso(lead.id, aviso.ok, aviso.erro);
      if (aviso.ok) entregues += 1;
    }
  } catch {
    console.error("[lead] reenvio de avisos interrompido");
    return NextResponse.json({ ok: false, error: "storage_unavailable", pendentes, entregues }, { status: 503, ...semCache });
  }
  return NextResponse.json({ ok: true, pendentes, entregues }, semCache);
}
