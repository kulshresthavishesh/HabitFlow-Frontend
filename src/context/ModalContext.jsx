import { createContext, useCallback, useContext, useEffect, useState } from "react";

const ModalContext = createContext(null);

export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null); // { content: ReactNode } | null
  const [isOpen, setIsOpen] = useState(false);

  const openModal = useCallback((content) => {
    setModal({ content });
    requestAnimationFrame(() => setIsOpen(true));
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => setModal(null), 200);
  }, []);

  useEffect(() => {
    if (!modal) return;
    function onKey(e) {
      if (e.key === "Escape") closeModal();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modal, closeModal]);

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      {children}
      {modal && (
        <div
          className={`modal-overlay ${isOpen ? "is-open" : ""}`}
          onClick={(e) => e.target === e.currentTarget && closeModal()}
        >
          <div className="panel modal" role="dialog" aria-modal="true">
            {modal.content}
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal must be used within a ModalProvider");
  return ctx;
}
