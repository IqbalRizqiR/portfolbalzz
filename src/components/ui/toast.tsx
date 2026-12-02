"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { cn } from "./cn";

export type ToastMessage = {
  id: string;
  type: "success" | "error" | "info";
  message: string;
};

type ToastContextValue = {
  push: (type: ToastMessage["type"], message: string) => void;
};

const ToastContext = React.createContext<ToastContextValue>({
  push: () => {},
});

export function useToast() {
  return React.useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastMessage[]>([]);

  const push = React.useCallback((type: ToastMessage["type"], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setItems((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismiss = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "pointer-events-auto flex items-center gap-3 rounded-[12px] border px-4 py-3 text-sm shadow-xl backdrop-blur-md",
              item.type === "success" &&
                "bg-[#131722]/95 border-[#34D399]/35 text-[#F8FAFC]",
              item.type === "error" &&
                "bg-[#131722]/95 border-[#FB7185]/40 text-[#F8FAFC]",
              item.type === "info" &&
                "bg-[#131722]/95 border-[#38BDF8]/35 text-[#F8FAFC]"
            )}
          >
            {item.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FB7185]" />
            ) : (
              <CheckCircle2
                className={cn(
                  "h-4 w-4 shrink-0",
                  item.type === "success" ? "text-[#34D399]" : "text-[#38BDF8]"
                )}
              />
            )}
            <span className="flex-1 text-xs leading-relaxed">{item.message}</span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss"
              className="text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
