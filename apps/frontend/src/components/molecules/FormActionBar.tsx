"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

interface FormActionBarProps {
  onSave?: () => void; // Opcional, si es type="submit" no se usa
  onDiscard: () => void;
  isLoading?: boolean;
  isDisabled?: boolean;

  // Props para el botón de volver
  showBackButton?: boolean; // Determina si se muestra el botón
  backHref?: string; // Ruta específica a la que volver
  backToLabel?: string; // Texto del botón de volver (ej: "Volver a Promociones")

  saveLabel?: string;
  discardLabel?: string;
}

export function FormActionBar({
  onSave,
  onDiscard,
  isLoading = false,
  isDisabled = false,
  showBackButton = false,
  backHref,
  backToLabel = "Volver", // Default más genérico
  saveLabel = "Guardar",
  discardLabel = "Descartar",
}: FormActionBarProps) {
  const router = useRouter();

  // Si no se proporciona backHref, el botón "Volver" simplemente usa router.back()
  const handleBackClick = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <div className="bg-background shadow-up fixed right-0 bottom-0 left-0 z-50 border-t pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:left-[248px]">
      <div className="mx-4 box-border flex w-[calc(100%-2rem)] max-w-[1600px] flex-col gap-2 sm:mx-0 sm:w-full sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
        {/* Left Side: Back Button */}
        <div className="min-w-0">
          {showBackButton &&
            (backHref ||
              (typeof window !== "undefined" && window.history.length > 1)) && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleBackClick}
                className="hover:text-primary h-8 cursor-pointer pl-0 sm:h-9"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {/* Texto corto en móvil, completo en pantallas medianas+ */}
                <span className="sm:hidden">Volver</span>
                <span className="hidden sm:inline">{backToLabel}</span>
              </Button>
            )}
        </div>

        {/* Right Side: Actions */}
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center sm:gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={onDiscard}
            disabled={isLoading}
            className="w-full min-w-0 overflow-hidden sm:w-auto"
          >
            {discardLabel}
          </Button>
          <Button
            type={onSave ? "button" : "submit"}
            onClick={onSave}
            disabled={isLoading || isDisabled}
            className="w-full min-w-0 overflow-hidden sm:w-auto sm:min-w-[120px]"
          >
            {isLoading ? "Guardando..." : saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
