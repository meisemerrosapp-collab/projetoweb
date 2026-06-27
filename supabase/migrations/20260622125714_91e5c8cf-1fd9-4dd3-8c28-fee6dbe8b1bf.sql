CREATE TABLE public.relatorios_mensais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  mes integer NOT NULL,
  ano integer NOT NULL,
  cnpj text,
  nome_empresario text,
  comercio_sem_nf numeric NOT NULL DEFAULT 0,
  comercio_com_nf numeric NOT NULL DEFAULT 0,
  industria_sem_nf numeric NOT NULL DEFAULT 0,
  industria_com_nf numeric NOT NULL DEFAULT 0,
  servico_sem_nf numeric NOT NULL DEFAULT 0,
  servico_com_nf numeric NOT NULL DEFAULT 0,
  total_comercio numeric NOT NULL DEFAULT 0,
  total_industria numeric NOT NULL DEFAULT 0,
  total_servico numeric NOT NULL DEFAULT 0,
  total_geral numeric NOT NULL DEFAULT 0,
  local text,
  data_emissao date,
  pdf_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, ano, mes)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.relatorios_mensais TO authenticated;
GRANT ALL ON public.relatorios_mensais TO service_role;

ALTER TABLE public.relatorios_mensais ENABLE ROW LEVEL SECURITY;

CREATE POLICY own_relatorios_all ON public.relatorios_mensais
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_relatorios_mensais_updated_at
  BEFORE UPDATE ON public.relatorios_mensais
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();