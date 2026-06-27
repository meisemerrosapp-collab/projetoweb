import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { fetchYearTransactions, type Transaction, type PaymentMethod } from "@/lib/queries";
import { brl } from "@/lib/mei";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/financeiro")({
  head: () => ({ meta: [{ title: "Financeiro — MEI Sem Erros" }] }),
  component: Page,
});

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "pix", label: "PIX" },
  { value: "cartao", label: "Cartão" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "boleto", label: "Boleto" },
  { value: "transferencia", label: "Transferência" },
  { value: "outro", label: "Outro" },
];

const METHOD_LABEL: Record<PaymentMethod, string> = Object.fromEntries(
  PAYMENT_METHODS.map((m) => [m.value, m.label]),
) as Record<PaymentMethod, string>;

function Page() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const qc = useQueryClient();

  const txQ = useQuery({ queryKey: ["tx", year], queryFn: () => fetchYearTransactions(year) });
  const tx = txQ.data ?? [];

  // form
  const [type, setType] = useState<"income" | "expense">("income");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [date, setDate] = useState(now.toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Sessão expirada");
      const amt = Number(amount.replace(",", "."));
      if (!amt || amt <= 0) throw new Error("Valor inválido");
      const { error } = await supabase.from("transactions").insert({
        user_id: u.user.id,
        type,
        amount: amt,
        description,
        category: category || null,
        occurred_on: date,
        payment_method: type === "income" ? paymentMethod : null,
      });
      if (error) throw error;
      toast.success(type === "income" ? "Receita registrada!" : "Despesa registrada!");
      setAmount(""); setDescription(""); setCategory("");
      qc.invalidateQueries({ queryKey: ["tx"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Erro");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Excluir esta transação?")) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["tx"] });
  }

  const monthTx = tx.filter((t) => new Date(t.occurred_on).getMonth() + 1 === selectedMonth);
  const monthInc = sum(monthTx, "income");
  const monthExp = sum(monthTx, "expense");

  // relatório anual
  const monthly = MESES.map((_, i) => {
    const slice = tx.filter((t) => new Date(t.occurred_on).getMonth() === i);
    return { income: sum(slice, "income"), expense: sum(slice, "expense") };
  });
  const totalInc = monthly.reduce((s, m) => s + m.income, 0);
  const totalExp = monthly.reduce((s, m) => s + m.expense, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Financeiro</h1>
          <p className="text-sm text-muted-foreground">Registre receitas e despesas e gere relatórios.</p>
        </div>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-md border bg-background px-2 py-1.5 text-sm"
        >
          {[year - 1, year, year + 1].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <Tabs defaultValue="lancamentos">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="lancamentos">Lançamentos</TabsTrigger>
          <TabsTrigger value="relatorio">Relatório</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="lancamentos" className="space-y-4 mt-4">
          <form onSubmit={submit} className="rounded-xl border bg-card p-4 shadow-card space-y-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType("income")}
                className={`flex-1 py-2 rounded-md text-sm font-semibold border ${
                  type === "income" ? "bg-success text-success-foreground border-success" : "border-input"
                }`}
              >
                <ArrowUp className="h-4 w-4 inline mr-1" /> Receita
              </button>
              <button
                type="button"
                onClick={() => setType("expense")}
                className={`flex-1 py-2 rounded-md text-sm font-semibold border ${
                  type === "expense" ? "bg-destructive text-destructive-foreground border-destructive" : "border-input"
                }`}
              >
                <ArrowDown className="h-4 w-4 inline mr-1" /> Despesa
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="amt">Valor (R$)</Label>
                <Input id="amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" required />
              </div>
              <div>
                <Label htmlFor="date">Data</Label>
                <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
            </div>
            <div>
              <Label htmlFor="desc">Descrição</Label>
              <Input id="desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Venda de serviço, NF 123" required />
            </div>
            <div>
              <Label htmlFor="cat">Categoria (opcional)</Label>
              <Input id="cat" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Ex: Serviços, Comércio, Aluguel" />
            </div>
            {type === "income" && (
              <div>
                <Label>Recebi em</Label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setPaymentMethod(m.value)}
                      className={`py-2 rounded-md text-sm font-medium border transition ${
                        paymentMethod === m.value
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-input bg-background"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <Button type="submit" disabled={saving} className="w-full">
              <Plus className="h-4 w-4 mr-1" /> {saving ? "Salvando..." : "Adicionar"}
            </Button>
          </form>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold">Lançamentos de {MESES[selectedMonth - 1]}</h2>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="rounded-md border bg-background px-2 py-1 text-xs"
              >
                {MESES.map((m, i) => (
                  <option key={m} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <Mini label="Receitas" value={brl(monthInc)} positive />
              <Mini label="Despesas" value={brl(monthExp)} />
            </div>
            <ul className="divide-y rounded-xl border bg-card shadow-card">
              {monthTx.length === 0 && (
                <li className="p-6 text-center text-sm text-muted-foreground">Nenhum lançamento neste mês.</li>
              )}
              {monthTx.map((t) => (
                <TxRow key={t.id} t={t} onDelete={() => remove(t.id)} />
              ))}
            </ul>
          </div>
        </TabsContent>

        <TabsContent value="relatorio" className="space-y-3 mt-4">
          <div className="grid grid-cols-3 gap-2">
            <Mini label="Receitas" value={brl(totalInc)} positive />
            <Mini label="Despesas" value={brl(totalExp)} />
            <Mini label="Saldo" value={brl(totalInc - totalExp)} positive={totalInc - totalExp >= 0} />
          </div>
          <div className="rounded-xl border bg-card shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr><th className="text-left p-2">Mês</th><th className="text-right p-2">Receitas</th><th className="text-right p-2">Despesas</th><th className="text-right p-2">Saldo</th></tr>
              </thead>
              <tbody>
                {monthly.map((m, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-2">{MESES[i]}</td>
                    <td className="p-2 text-right text-success">{brl(m.income)}</td>
                    <td className="p-2 text-right text-destructive">{brl(m.expense)}</td>
                    <td className="p-2 text-right font-medium">{brl(m.income - m.expense)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border bg-card shadow-card overflow-hidden">
            <div className="px-3 py-2 border-b bg-muted/30 text-sm font-semibold">
              Receitas por forma de recebimento ({year})
            </div>
            <table className="w-full text-sm">
              <tbody>
                {PAYMENT_METHODS.map((m) => {
                  const total = tx
                    .filter((t) => t.type === "income" && t.payment_method === m.value)
                    .reduce((s, t) => s + Number(t.amount), 0);
                  const pct = totalInc > 0 ? Math.round((total / totalInc) * 100) : 0;
                  return (
                    <tr key={m.value} className="border-t">
                      <td className="p-2">{m.label}</td>
                      <td className="p-2 text-right text-muted-foreground w-16">{pct}%</td>
                      <td className="p-2 text-right text-success font-medium w-28">{brl(total)}</td>
                    </tr>
                  );
                })}
                {(() => {
                  const total = tx
                    .filter((t) => t.type === "income" && !t.payment_method)
                    .reduce((s, t) => s + Number(t.amount), 0);
                  if (total === 0) return null;
                  return (
                    <tr className="border-t">
                      <td className="p-2 text-muted-foreground">Não informado</td>
                      <td className="p-2 text-right text-muted-foreground">—</td>
                      <td className="p-2 text-right font-medium">{brl(total)}</td>
                    </tr>
                  );
                })()}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="historico" className="mt-4">
          <ul className="divide-y rounded-xl border bg-card shadow-card">
            {tx.length === 0 && (
              <li className="p-6 text-center text-sm text-muted-foreground">Sem histórico.</li>
            )}
            {tx.map((t) => <TxRow key={t.id} t={t} onDelete={() => remove(t.id)} />)}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function sum(arr: Transaction[], type: "income" | "expense") {
  return arr.filter((t) => t.type === type).reduce((s, t) => s + Number(t.amount), 0);
}

function Mini({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={`text-lg font-bold ${positive ? "text-success" : "text-destructive"}`}>{value}</p>
    </div>
  );
}

function TxRow({ t, onDelete }: { t: Transaction; onDelete: () => void }) {
  return (
    <li className="p-3 flex items-center gap-3">
      <div className={`h-9 w-9 rounded-lg grid place-items-center shrink-0 ${t.type === "income" ? "bg-success-soft text-success" : "bg-destructive/10 text-destructive"}`}>
        {t.type === "income" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">{t.description || (t.type === "income" ? "Receita" : "Despesa")}</p>
        <p className="text-xs text-muted-foreground truncate">
          {new Date(t.occurred_on).toLocaleDateString("pt-BR")}
          {t.category ? ` · ${t.category}` : ""}
          {t.payment_method ? ` · ${METHOD_LABEL[t.payment_method]}` : ""}
        </p>
      </div>
      <p className={`text-sm font-semibold ${t.type === "income" ? "text-success" : "text-destructive"}`}>
        {t.type === "income" ? "+" : "−"} {brl(Number(t.amount))}
      </p>
      <button onClick={onDelete} className="text-muted-foreground hover:text-destructive p-1" aria-label="Excluir">
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}
