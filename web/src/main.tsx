import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { paths } from "./api.generated";

type Health = paths["/api/healthz"]["get"]["responses"][200]["content"]["application/json"];

function App() {
  const [status, setStatus] = useState("Проверяем доступность сервера…");

  useEffect(() => {
    const controller = new AbortController();

    async function ping() {
      try {
        const response = await fetch("/api/healthz", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const health: Health = await response.json();
        if (health.status !== "ok") {
          throw new Error("Unexpected health response");
        }
        setStatus("Сервер доступен");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("Сервер недоступен");
        }
      }
    }

    void ping();
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>Регистратура</h1>
      <output>{status}</output>
    </main>
  );
}

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing root element");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
