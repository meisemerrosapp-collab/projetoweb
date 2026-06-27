ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS payment_method text;
ALTER TABLE public.transactions ADD CONSTRAINT transactions_payment_method_check CHECK (payment_method IS NULL OR payment_method IN ('pix','cartao','dinheiro','boleto','transferencia','outro'));
CREATE INDEX IF NOT EXISTS transactions_user_method_idx ON public.transactions(user_id, payment_method);