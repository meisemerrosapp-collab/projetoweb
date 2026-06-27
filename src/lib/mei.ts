// Constantes e helpers do domínio MEI
export const MEI_ANNUAL_LIMIT = 81000;
export const DAS_DUE_DAY = 20;
export const DASN_DEADLINE = "31 de maio";

export function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function monthKey(date: Date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function nextDasDueDate(today: Date = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth();
  const dueThisMonth = new Date(y, m, DAS_DUE_DAY);
  if (today.getDate() <= DAS_DUE_DAY) return dueThisMonth;
  return new Date(y, m + 1, DAS_DUE_DAY);
}

export function daysUntil(date: Date, from: Date = new Date()) {
  const a = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const b = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  return Math.round((a - b) / 86_400_000);
}

export const PGMEI_URL =
  "https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/pgmei.app/Identificacao";

export const MONTHLY_OBLIGATIONS = [
  { key: "registrar_receitas", label: "Registrar todas as receitas do mês" },
  { key: "emitir_notas", label: "Emitir notas fiscais quando exigido" },
  { key: "pagar_das", label: "Pagar o DAS até o dia 20" },
  { key: "guardar_comprovantes", label: "Guardar comprovantes de despesas" },
] as const;

export const ANNUAL_OBLIGATIONS = [
  { key: "dasn_simei", label: `Entregar a DASN-SIMEI até ${DASN_DEADLINE}` },
  { key: "conferir_faturamento", label: "Conferir faturamento anual x limite do MEI" },
  { key: "revisar_cnae", label: "Revisar atividades (CNAE) cadastradas" },
  { key: "relatorio_anual", label: "Montar relatório mensal de receitas brutas" },
] as const;

export const LIMIT_ALERTS = [50, 80, 90, 100] as const;
