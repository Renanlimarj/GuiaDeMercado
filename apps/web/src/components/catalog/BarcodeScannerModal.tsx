"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";

export interface BarcodeScannerModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onDetected: (ean: string) => void;
}

export function BarcodeScannerModal({ isOpen, onClose, onDetected }: BarcodeScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [statusMessage, setStatusMessage] = useState("Preparando câmera...");
  const [manualEan, setManualEan] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    let stream: MediaStream | null = null;
    let rafId: number | null = null;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatusMessage("Câmera indisponível neste navegador. Digite o código abaixo.");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const BarcodeDetectorCtor = (
          window as unknown as {
            BarcodeDetector?: new (opts: { formats: string[] }) => {
              detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
            };
          }
        ).BarcodeDetector;

        if (BarcodeDetectorCtor) {
          setStatusMessage("Aponte a câmera para o código de barras do produto.");
          const detector = new BarcodeDetectorCtor({ formats: ["ean_13", "ean_8"] });
          const scanFrame = async () => {
            if (!active || !videoRef.current) return;
            try {
              const results = await detector.detect(videoRef.current);
              const raw = results[0]?.rawValue;
              if (raw) {
                onDetected(raw);
                onClose();
                return;
              }
            } catch {
              // Ignore single frame detection error
            }
            rafId = requestAnimationFrame(scanFrame);
          };
          rafId = requestAnimationFrame(scanFrame);
        } else {
          setStatusMessage(
            "Leitura automática indisponível neste aparelho. Digite o código abaixo.",
          );
        }
      } catch {
        setStatusMessage("Não foi possível acessar a câmera. Digite o código manualmente.");
      }
    }

    void startCamera();

    return () => {
      active = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isOpen, onClose, onDetected]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Leitor de código de barras"
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/60 p-4"
    >
      <div className="w-full max-w-md rounded-[var(--radius-xl)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-text">
            <Camera className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>Ler código de barras</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar leitor"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] border border-border text-text hover:bg-surface-muted"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-xs text-text-muted">{statusMessage}</p>

        <div className="mt-3 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-muted">
          <video ref={videoRef} playsInline muted className="aspect-video w-full object-cover" />
        </div>

        <form
          className="mt-4 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (manualEan.trim()) {
              onDetected(manualEan.trim());
              onClose();
            }
          }}
        >
          <label htmlFor="manual-ean" className="text-xs font-semibold text-text">
            Ou digite o código de barras manualmente
          </label>
          <div className="flex gap-2">
            <input
              id="manual-ean"
              type="text"
              inputMode="numeric"
              value={manualEan}
              onChange={(e) => setManualEan(e.target.value)}
              placeholder="Ex.: 7891000100103"
              className="min-h-[44px] flex-1 rounded-[var(--radius-md)] border border-border-strong bg-surface px-3 text-sm text-text"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Usar código
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
