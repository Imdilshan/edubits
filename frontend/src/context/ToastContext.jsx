import { CircleCheck, CircleAlert, Info, TriangleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { ToastContext } from "./toastValue";

const icons = { success: CircleCheck, error: CircleAlert, warning: TriangleAlert, info: Info };

export function ToastProvider({ children }) {
  const nextId = useRef(0);
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = "info") => {
    const id = ++nextId.current;

    const newToast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    // auto remove
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div id="toastContainer" aria-live="polite" aria-relevant="additions">
        {toasts.map(({ id, type, message }) => {
          const Icon = icons[type] || Info;
          return (
            <div key={id} className={`toast toast-${type}`}>
              <Icon size={20} aria-hidden="true" />
              <span>{message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
