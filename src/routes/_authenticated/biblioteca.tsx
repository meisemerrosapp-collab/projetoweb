import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { BookOpen, Lightbulb, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/biblioteca")({
  head: () => ({ meta: [{ title: "Biblioteca — MEI Sem Erros" }] }),
  component: Page,
});

const FAQ = [
  {
    q: "O que é o MEI?",
    a: "É o Microempreendedor Individual, um regime simplificado para quem fatura até R$ 81.000 por ano e exerce atividades permitidas pela legislação. Paga tributos por valor fixo mensal (DAS).",
  },
  {
    q: "Quanto custa o DAS por mês?",
    a: "O valor varia conforme a atividade: comércio/indústria, serviços ou ambos. Geralmente fica entre R$ 70 e R$ 80, atualizado todo ano pelo governo.",
  },
  {
    q: "O que acontece se eu não pagar o DAS?",
    a: "Você acumula juros, multa e pode perder benefícios previdenciários (auxílio-doença, aposentadoria). O CNPJ também pode ser cancelado após 12 meses em atraso.",
  },
  {
    q: "Preciso emitir nota fiscal?",
    a: "Para pessoa jurídica, sim, é obrigatório. Para pessoa física, é facultativo (a menos que o cliente peça).",
  },
  {
    q: "E se eu ultrapassar o limite anual?",
    a: "Até 20% de excesso, você paga tributos como ME no Simples Nacional pelo restante do ano. Acima de 20%, há desenquadramento retroativo a janeiro.",
  },
  {
    q: "Como faço a DASN-SIMEI?",
    a: "É a declaração anual, gratuita, no Portal do Simples Nacional. Você informa o faturamento do ano anterior e separa por tipo de atividade. Prazo: até 31 de maio.",
  },
];

const TIPS = [
  "Registre TODAS as receitas, mesmo as pequenas — elas contam para o limite anual.",
  "Guarde notas e comprovantes de despesas por pelo menos 5 anos.",
  "Pague o DAS sempre antes do dia 20 para evitar juros.",
  "Separe uma conta bancária só para o seu MEI.",
  "Use o app para conferir o limite anual a cada novo recebimento alto.",
];

function Page() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Biblioteca</h1>
        <p className="text-sm text-muted-foreground">Tire suas dúvidas e aprenda mais sobre o MEI.</p>
      </div>

      <section className="rounded-2xl border bg-card p-5 shadow-card">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Perguntas frequentes</h2>
        </div>
        <Accordion type="single" collapsible>
          {FAQ.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="rounded-2xl border bg-success-soft border-success/30 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="h-5 w-5 text-success" />
          <h2 className="font-semibold">Dicas práticas</h2>
        </div>
        <ul className="space-y-2 text-sm">
          {TIPS.map((t, i) => (
            <li key={i} className="flex gap-2"><span className="text-success">•</span> {t}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-card text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Mail className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Precisa de ajuda?</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Entre em contato com nossa equipe de suporte pelo e-mail:
        </p>
        <a href="mailto:meisemerros.app@gmail.com">
          <Button variant="outline">meisemerros.app@gmail.com</Button>
        </a>
      </section>
    </div>
  );
}