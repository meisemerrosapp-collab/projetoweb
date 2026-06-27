import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchYearTransactions,
  fetchDasForMonth,
  fetchProfile,
  setDasPaid,
  fetchObligationChecks,
  toggleObligation,
} from "@/lib/queries";
import { MEI_ANNUAL_LIMIT, PGMEI_URL, brl, daysUntil, nextDasDueDate } from "@/lib/mei";
import { DASN_URL, isDasnPeriod, usePrefs } from "@/lib/prefs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Painel — MEI Sem Erros" }] }),
  component: Dashboard,
});


function Dashboard() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const qc = useQueryClient();
  const p = usePrefs();
  const profileQ = useQuery({ queryKey: ["profile"], queryFn: fetchProfile });
  const txQ = useQuery({
    queryKey: ["tx", year],
    queryFn: () => fetchYearTransactions(year),
  });
  const dasQ = useQuery({
    queryKey: ["das", year, month],
    queryFn: () => fetchDasForMonth(year, month),
  });
  const annualQ = useQuery({
    queryKey: ["obl", String(year)],
    queryFn: () => fetchObligationChecks(String(year)),
  });
  const dasnSent = (annualQ.data ?? []).some((c) => c.key === "dasn_simei");

  const tx = txQ.data ?? [];
  const yearIncome = tx.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const monthIncome = tx
    .filter((t) => t.type === "income" && new Date(t.occurred_on).getMonth() + 1 === month)
    .reduce((s, t) => s + Number(t.amount), 0);
  const monthExpense = tx
    .filter((t) => t.type === "expense" && new Date(t.occurred_on).getMonth() + 1 === month)
    .reduce((s, t) => s + Number(t.amount), 0);
  const limitPct = Math.min(100, Math.round((yearIncome / MEI_ANNUAL_LIMIT) * 100));

  const due = nextDasDueDate(now);
  const dueDays = daysUntil(due, now);
  const dasPaid = !!dasQ.data?.paid;

  // Avisos automáticos (dia 10, 18, 20) — gateados por preferências
  const day = now.getDate();
  const showD10 = p.notifyDas && day >= 10 && day < 18 && !dasPaid;
  const showD18 = p.notifyDas && day >= 18 && day < 20 && !dasPaid;
  const showD20 = p.notifyDas && day >= 20 && day <= 25 && !dasPaid;

  // DASN-SIMEI: somente entre 01/jan e 31/mai, enquanto não enviada
  const showDasn = p.notifyDasn && isDasnPeriod(now) && !dasnSent;

  async function markPaid() {
    try {
      await setDasPaid(year, month, true);
      await dasQ.refetch();
      toast.success("DAS marcado como pago!");
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao salvar");
    }
  }

  async function markDasnSent() {
    try {
      await toggleObligation(String(year), "dasn_simei", true);
      qc.invalidateQueries({ queryKey: ["obl", String(year)] });
      toast.success("Declaração marcada como enviada!");
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao salvar");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Olá{profileQ.data?.full_name ? `, ${profileQ.data.full_name.split(" ")[0]}` : ""} 👋</h1>
        <p className="text-sm text-muted-foreground">Aqui está o resumo do seu MEI hoje.</p>
      </div>

      {/* AVISOS */}
      {(showD10 || showD18 || showD20) && (
        <Alert variant={showD20 ? "danger" : showD18 ? "warning" : "info"}>
          <BellRing className="h-5 w-5" />
          <div className="flex-1">
            <p className="font-semibold">
              {showD20
                ? `Atenção! O DAS vence HOJE (${due.toLocaleDateString("pt-BR")}).`
                : showD18
                ? `Faltam ${dueDays} dia(s) para o vencimento do DAS.`
                : `Lembrete: o DAS vence em ${dueDays} dias (${due.toLocaleDateString("pt-BR")}).`}
            </p>
            <p className="text-sm opacity-90 mt-0.5">
              Gere sua guia agora pelo portal oficial e marque como paga.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={PGMEI_URL} target="_blank" rel="noreferrer">
                <Button size="sm">
                  Gerar Guia Agora <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </a>
              <Button size="sm" variant="outline" onClick={markPaid}>
                Já paguei
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {/* CARD DASN-SIMEI (visível somente entre 01/jan e 31/mai) */}
      {showDasn && (
        <div className="rounded-2xl border border-primary/30 bg-primary-soft p-5 shadow-card">
          <div className="flex gap-3">
            <FileSpreadsheet className="h-6 w-6 text-primary shrink-0" />
            <div className="flex-1">
              <h2 className="font-semibold text-primary">Declaração Anual do MEI</h2>
              <p className="text-sm mt-1 text-foreground/80">
                Toda empresa MEI deve entregar a Declaração Anual até <strong>31 de maio</strong>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={DASN_URL} target="_blank" rel="noreferrer">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    Fazer Declaração Anual <ExternalLink className="ml-1.5 h-4 w-4" />
                  </Button>
                </a>
                <Button size="lg" variant="outline" onClick={markDasnSent}>
                  Declaração enviada
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-muted-foreground">Faturamento do mês</p>
          <p className="mt-1 text-2xl font-bold text-success">{brl(monthIncome)}</p>
          <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3 text-success" /> Receitas</span>
            <span className="flex items-center gap-1"><ArrowDown className="h-3 w-3 text-destructive" /> {brl(monthExpense)}</span>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Limite anual do MEI</p>
            <span className="text-xs font-semibold text-primary">{limitPct}%</span>
          </div>
          <p className="mt-1 text-2xl font-bold">{brl(yearIncome)} <span className="text-sm font-normal text-muted-foreground">/ {brl(MEI_ANNUAL_LIMIT)}</span></p>
          <Progress value={limitPct} className="mt-3" />
          {limitPct >= 80 && (
            <p className="mt-2 text-xs flex items-center gap-1 text-warning-foreground">
              <AlertTriangle className="h-3 w-3 text-warning" /> Você já atingiu {limitPct}% do limite anual.
            </p>
          )}
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Próximo vencimento do DAS</p>
          <p className="mt-1 text-2xl font-bold flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-primary" />
            {due.toLocaleDateString("pt-BR")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dasPaid ? (
              <span className="text-success flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Pago neste mês</span>
            ) : dueDays === 0 ? (
              "Vence hoje"
            ) : dueDays > 0 ? (
              `Faltam ${dueDays} dia(s)`
            ) : (
              `Atrasado há ${Math.abs(dueDays)} dia(s)`
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={PGMEI_URL} target="_blank" rel="noreferrer">
              <Button size="lg" className="bg-success hover:bg-success/90 text-success-foreground">
                Gerar Guia DAS <ExternalLink className="ml-1.5 h-4 w-4" />
              </Button>
            </a>
            {!dasPaid && (
              <Button size="lg" variant="outline" onClick={markPaid}>Marcar como pago</Button>
            )}
          </div>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Ações rápidas</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to="/financeiro"><Button variant="secondary" className="w-full">+ Receita/Despesa</Button></Link>
            <Link to="/limite"><Button variant="secondary" className="w-full">Calculadora</Button></Link>
          </div>
        </Card>
      </div>

    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border bg-card p-4 shadow-card">{children}</div>;
}

function Alert({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: "info" | "warning" | "danger";
}) {
  const styles =
    variant === "danger"
      ? "bg-destructive/10 border-destructive/30 text-destructive"
      : variant === "warning"
      ? "bg-warning-soft border-warning/40 text-warning-foreground"
      : "bg-primary-soft border-primary/30 text-primary";
  return (
    <div className={`rounded-xl border p-4 flex gap-3 items-start ${styles}`}>{children}</div>
  );
}
