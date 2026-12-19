import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  width?: "narrow" | "wide";
}

/**
 * Native <dialog> so Escape, focus trapping and the backdrop come from the platform.
 * The panel stays mounted while open so entry animation runs once.
 */
export function Modal({ open, onClose, title, subtitle, children, width = "narrow" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={ref}
      className={`character-dialog w-[calc(100vw-2rem)] ${
        width === "wide" ? "max-w-[48rem]" : "max-w-[34rem]"
      }`}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="surface max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-[1.5rem] p-5 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{subtitle}</p>
            <h2 id={titleId} className="mt-1 text-2xl leading-tight font-bold text-mist-50">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/5 text-mist-300 transition-colors hover:bg-white/10 hover:text-mist-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
