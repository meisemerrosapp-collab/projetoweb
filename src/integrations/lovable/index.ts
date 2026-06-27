import { supabase } from "../supabase/client";

type SignInOptions = {
  redirect_uri?: string;
  extraParams?: Record<string, string>;
};

export const lovable = {
  auth: {
    signInWithOAuth: async (provider: "google" | "apple" | "microsoft" | "lovable", opts?: SignInOptions) => {
      
      // Se o sistema tentar usar um provedor "lovable", forçamos para o google
      const authProvider = provider === "lovable" ? "google" : provider;

      // Chama a autenticação NATIVA do seu próprio Supabase
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: authProvider,
        options: {
          // Usa a URL de redirecionamento que o botão pedir, ou joga para a raiz
          redirectTo: opts?.redirect_uri || `${window.location.origin}/`,
          queryParams: opts?.extraParams,
        }
      });

      if (error) {
        console.error("Erro na autenticação:", error.message);
        return { error };
      }

      return { redirected: true };
    },
  },
};
