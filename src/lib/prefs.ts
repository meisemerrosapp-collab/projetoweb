// Preferências locais de notificação (in-app)
const KEYS = {
  notifyDas: "mse:notify_das",
  notifyDasn: "mse:notify_dasn",
} as const;

function read(key: string, def = true) {
  if (typeof window === "undefined") return def;
  const v = window.localStorage.getItem(key);
  return v === null ? def : v === "1";
}

function write(key: string, value: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, value ? "1" : "0");
  window.dispatchEvent(new CustomEvent("mse:prefs"));
}

export const prefs = {
  getNotifyDas: () => read(KEYS.notifyDas, true),
  setNotifyDas: (v: boolean) => write(KEYS.notifyDas, v),
  getNotifyDasn: () => read(KEYS.notifyDasn, true),
  setNotifyDasn: (v: boolean) => write(KEYS.notifyDasn, v),
};

import { useEffect, useState } from "react";

export function usePrefs() {
  const [state, setState] = useState({
    notifyDas: true,
    notifyDasn: true,
  });
  useEffect(() => {
    const update = () =>
      setState({
        notifyDas: prefs.getNotifyDas(),
        notifyDasn: prefs.getNotifyDasn(),
      });
    update();
    window.addEventListener("mse:prefs", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("mse:prefs", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return state;
}

export const DASN_URL =
  "https://www8.receita.fazenda.gov.br/SimplesNacional/aplicacoes/atbhe/dasnmei.app";

// DASN-SIMEI deve aparecer entre 1 de janeiro e 31 de maio
export function isDasnPeriod(today: Date = new Date()) {
  const m = today.getMonth(); // 0-11
  return m >= 0 && m <= 4; // Jan(0) .. Mai(4)
}
