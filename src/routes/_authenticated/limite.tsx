import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchYearTransactions } from "@/lib/queries";
import { MEI_ANNUAL_LIMIT, brl, LIMIT_ALERTS } from "@/lib/mei";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/limite")({
  head: () => ({ meta: [{ title: "Limite do MEI — MEI Sem Erros" }] }),
  component: Page,
});

function Page() {
  const year = new Date().getFullYear();
  const txQ = useQuery({ queryKey: ["tx", year], queryFn: () => fetchYearTransactions(year) });
  const tx = txQ.data ?? [];
  const total = tx.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const pct = (total / MEI_ANNUAL_LIMIT) * 100;
  const remaining = Math.max(0, MEI_ANNUAL_LIMIT - total);
  const monthsLeft = 12 - new Date().getMonth();
  const monthlyAllowed = monthsLeft > 0 ? remaining / monthsLeft : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Limite anual do MEI</h1>
        <p className="text-sm text-muted-foreground">Acompanhe seu faturamento de {year} até o teto de {brl(MEI_ANNUAL_LIMIT)}.</p>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-card">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Faturado em {year}</p>
            <p className="text-3xl font-extrabold text-primary">{brl(total)}</p>
          </div>
          <span className="text-sm font-bold text-primary">{pct.toFixed(1)}%</span>
        </div>
        <Progress value={Math.min(100, pct)} className="mt-3 h-3" />
        <p className="mt-2 text-sm text-muted-foreground">
          Faltam <strong className="text-foreground">{brl(remaining)}</strong> para atingir o limite.
        </p>
        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
          <TrendingUp className="h-3.5 w-3.5" /> Sugestão: até {brl(monthlyAllowed)}/mês para o restante do ano.
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-card">
        <h2 className="font-semibold mb-3">Alertas de faturamento</h2>
        <ul className="space-y-2">
          {LIMIT_ALERTS.map((threshold) => {
            const reached = pct >= threshold;
            const status =
              threshold === 100
                ? reached ? "danger" : "muted"
                : threshold >= 80
                ? reached ? "warning" : "muted"
                : reached ? "success" : "muted";
            return (
              <li
                key={threshold}
                className={`flex items-center gap-3 rounded-lg border p-3 ${
                  status === "danger" ? "bg-destructive/10 border-destructive/30" :
                  status === "warning" ? "bg-warning-soft border-warning/30" :
                  status === "success" ? "bg-success-soft border-success/30" :
                  "bg-background"
                }`}
              >
                {reached ? (
                  threshold === 100
                    ? <AlertTriangle className="h-5 w-5 text-destructive" />
                    : <CheckCircle2 className="h-5 w-5 text-success" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {threshold === 100
                      ? "Limite anual atingido"
                      : `${threshold}% do limite (${brl((MEI_ANNUAL_LIMIT * threshold) / 100)})`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {threshold === 100
                      ? "Você pode ser desenquadrado do MEI. Procure um contador!"
                      : threshold === 90
                      ? "Atenção: você está muito perto do limite."
                      : threshold === 80
                      ? "Cuidado: planeje os próximos meses."
                      : "Tudo bem por enquanto, continue acompanhando."}
                  </p>
                </div>
                <span className={`text-xs font-semibold ${reached ? "text-foreground" : "text-muted-foreground"}`}>
                  {reached ? "Atingido" : "Pendente"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-2xl border bg-primary-soft border-primary/20 p-5">
        <p className="text-sm">
          <strong>Importante:</strong> o limite do MEI é de <strong>{brl(MEI_ANNUAL_LIMIT)}</strong> por ano-calendário.
          Se ultrapassar em até 20%, você precisará pagar tributos como ME no Simples Nacional. Acima de 20%, há desenquadramento retroativo.
        </p>
      </div>
    </div>
  );
}
