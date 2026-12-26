"use client";

import { useState } from "react";
import { Camera, QrCode } from "lucide-react";
import { parseNfceQrPayload } from "@guiadesupermercados/receipt-parser";

export default function CupomPage() {
  const [qrInput, setQrInput] = useState("");
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [showPhotoFallback, setShowPhotoFallback] = useState(false);

  async function handleQrSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseNfceQrPayload(qrInput);
    if (!parsed.ok) {
      setResultMessage(parsed.error);
      setShowPhotoFallback(true);
      return;
    }

    const res = await fetch("/api/cupom/qr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload: qrInput }),
    });

    if (!res.ok) {
      setResultMessage(
        "Portal fiscal indisponível ou com verificação humana. Use o envio de fotos abaixo.",
      );
      setShowPhotoFallback(true);
      return;
    }

    setResultMessage(`Chave fiscal ${parsed.fiscalKey} pronta para revisão antes de salvar.`);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text">Ler cupom fiscal</h1>
        <p className="text-xs text-text-muted">
          Primeiro consultamos pelo código QR do cupom (custo zero). Se não for possível, você pode
          enviar até 5 fotos para leitura automática.
        </p>
      </div>

      <form
        onSubmit={handleQrSubmit}
        className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
      >
        <label
          htmlFor="qr-payload"
          className="flex items-center gap-2 text-sm font-semibold text-text"
        >
          <QrCode className="h-4 w-4 text-secondary" aria-hidden="true" />
          <span>Link do código QR ou chave de 44 dígitos</span>
        </label>
        <input
          id="qr-payload"
          type="text"
          value={qrInput}
          onChange={(e) => setQrInput(e.target.value)}
          placeholder="Cole o link do código QR ou os 44 dígitos da nota..."
          className="min-h-[44px] rounded-[var(--radius-md)] border border-border-strong bg-bg px-3 text-sm text-text"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Consultar código QR
          </button>
          <button
            type="button"
            onClick={() => setShowPhotoFallback(true)}
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-3 text-xs font-semibold text-text-muted hover:bg-surface-muted"
          >
            Código QR ilegível ou sem código
          </button>
        </div>
      </form>

      {resultMessage ? (
        <p className="rounded-[var(--radius-md)] border border-border bg-surface p-3 text-xs font-medium text-text">
          {resultMessage}
        </p>
      ) : null}

      {showPhotoFallback ? (
        <section className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-text">
            <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Envio por foto do cupom (até 3 por dia / 15 por mês)</span>
          </h2>
          <p className="text-xs text-text-muted">
            Envie de 1 a 5 fotos legíveis (até 10 MB cada). Dados pessoais como CPF e cartão são
            descartados automaticamente e as fotos são apagadas após a revisão.
          </p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            aria-label="Selecionar fotos do cupom fiscal"
            className="min-h-[44px] text-xs text-text-muted"
          />
        </section>
      ) : null}
    </div>
  );
}
