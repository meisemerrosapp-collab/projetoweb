import { supabase } from "@/integrations/supabase/client";
import { monthKey } from "./mei";

export type PaymentMethod = "pix" | "cartao" | "dinheiro" | "boleto" | "transferencia" | "outro";

export type Transaction = {
  id: string;
  user_id: string;
  type: "income" | "expense";
  amount: number;
  description: string;
  category: string | null;
  occurred_on: string;
  created_at: string;
  payment_method: PaymentMethod | null;
};

export async function fetchYearTransactions(year: number) {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .gte("occurred_on", start)
    .lte("occurred_on", end)
    .order("occurred_on", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Transaction[];
}

export async function fetchProfile() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", u.user.id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchDasForMonth(year: number, month: number) {
  const { data, error } = await supabase
    .from("das_payments")
    .select("*")
    .eq("year", year)
    .eq("month", month)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function setDasPaid(year: number, month: number, paid: boolean) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("not authenticated");
  const { error } = await supabase
    .from("das_payments")
    .upsert({ user_id: u.user.id, year, month, paid, paid_at: paid ? new Date().toISOString() : null });
  if (error) throw error;
}

export async function fetchObligationChecks(period: string) {
  const { data, error } = await supabase
    .from("obligation_checks")
    .select("*")
    .eq("period", period);
  if (error) throw error;
  return data ?? [];
}

export async function toggleObligation(period: string, key: string, done: boolean) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("not authenticated");
  if (done) {
    const { error } = await supabase
      .from("obligation_checks")
      .upsert({ user_id: u.user.id, period, key, done: true, updated_at: new Date().toISOString() });
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("obligation_checks")
      .delete()
      .eq("period", period)
      .eq("key", key);
    if (error) throw error;
  }
}

export function currentMonthKey() {
  return monthKey();
}
