import { useState } from "react";
import { X } from "lucide-react";

/**
 * @param {{title:string, message:string, confirmLabel?:string, onConfirm:()=>Promise<void>, onClose:()=>void}} props
 */
export default function ConfirmModal({ title, message, confirmLabel = "Confirm", onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    await onConfirm();
    setBusy(false);
  }

  return (
    <>
      <div className="modal__head">
        <h3>{title}</h3>
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>
      <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 24 }}>{message}</p>
      <div className="modal__actions">
        <button className="btn btn--ghost btn--block" onClick={onClose}>
          Cancel
        </button>
        <button className="btn btn--danger btn--block" onClick={handleConfirm} disabled={busy}>
          {busy ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </>
  );
}
