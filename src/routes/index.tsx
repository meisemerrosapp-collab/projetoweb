import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Gauge, Bell, FileText, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "MEI Sem Erros — Organize suas obrigações e nunca mais pague multas" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="h-9 w-9 object-contain" />
            <span className="font-bold">MEI Sem Erros</span>
          </div>
          <Link to="/auth">
            <Button variant="ghost" size="sm">Entrar</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 pt-12 pb-16 text-center">
        <img src="/logo.png" alt="Logo" className="mx-auto h-32 w-32 object-contain mb-4" />
        <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight">
          Seu MEI <span className="text-primary">sem multas</span> e sem dor de cabeça.
        </h1>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
          Controle o faturamento, receba avisos antes do vencimento do DAS e acompanhe o limite anual em um só lugar.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
          <Link to="/auth">
            <Button size="lg" className="bg-primary">Começar grátis</Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { icon: Gauge, title: "Limite do MEI", text: "Acompanhe quanto falta para o teto de R$ 81 mil." },
          { icon: Bell, title: "Avisos do DAS", text: "Lembretes nos dias 10, 18 e 20 de cada mês." },
          { icon: FileText, title: "Guia DAS na hora", text: "Acesso direto ao portal oficial do PGMEI." },
          { icon: BookOpen, title: "Biblioteca", text: "FAQ, guias rápidos e novidades da legislação." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border bg-card p-5 shadow-card">
            <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} MEI Sem Erros
      </footer>
    </div>
  );
}