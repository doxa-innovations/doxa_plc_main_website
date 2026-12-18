"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Dialog } from "radix-ui";
import { LoaderCircle, X } from "lucide-react";

export function Busy() {
  return (
    <span className="o-spin" role="status" aria-label="Working">
      <LoaderCircle size={16} aria-hidden />
    </span>
  );
}

export function updateQuery(values: Record<string, string | null>, push = false) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (push) window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

// Keep keystrokes synchronous while Next updates search params in a transition.
// A filter reset or browser Back can also change the search term.
export function UrlSearch({
  label,
  placeholder,
  onChange,
}: {
  label: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  const value = useSearchParams().get("q") ?? "";
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current && (new URL(location.href).searchParams.get("q") ?? "") === value)
      input.current.value = value;
  }, [value]);
  return (
    <input
      ref={input}
      type="search"
      name="q"
      aria-label={label}
      autoComplete="off"
      placeholder={placeholder}
      defaultValue={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  className = "",
  busy,
  actions,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  busy?: boolean;
  actions?: ReactNode;
}) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="o-shade" />
        <Dialog.Content
          className={`o-portal o-dialog ${className}`}
          onOpenAutoFocus={(e) => {
            opener.current = document.activeElement as HTMLElement;
            e.preventDefault();
            const root = e.target as HTMLElement;
            (
              root.querySelector<HTMLElement>("[data-initial]") ?? root.querySelector("h2")
            )?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const target = opener.current;
            if (target?.isConnected && target !== document.body)
              target.focus({ preventScroll: true });
            else document.getElementById("workspace")?.focus({ preventScroll: true });
          }}
          {...(subtitle ? {} : { "aria-describedby": undefined })}
        >
          <div className="o-modal-head">
            <div className="min-w-0 flex-1">
              <Dialog.Title tabIndex={-1} className="truncate">
                {title}
              </Dialog.Title>
              {subtitle && <Dialog.Description>{subtitle}</Dialog.Description>}
            </div>
            {actions}
            <Dialog.Close className="o-icon" disabled={busy} aria-label="Close">
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const discard = () => window.confirm("Discard your unsaved changes?");

export function useUnsaved(dirty: boolean) {
  const query = useSearchParams().toString();
  useEffect(() => {
    if (!dirty) return;
    const current = location.href;
    let approved = false;
    const guard = (e: Event) => {
      if (!discard()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const signOut = (e: SubmitEvent) => {
      if (e.target instanceof HTMLFormElement && e.target.hasAttribute("data-signout")) guard(e);
    };
    const leaving = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    const navigate = (e: MouseEvent) => {
      const a = e.target instanceof Element && e.target.closest("a");
      if (
        !a ||
        a.target === "_blank" ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0 ||
        (a.hash && a.pathname === location.pathname && a.search === location.search)
      )
        return;
      guard(e);
    };
    // React can unmount the editor during a history traversal before popstate.
    // Intercept it early where supported. Other browsers use the popstate guard.
    const traverse = (e: NavigateEvent) => {
      if (
        e.navigationType !== "traverse" ||
        !e.destination.sameDocument ||
        !e.cancelable ||
        e.hashChange
      )
        return;
      guard(e);
      approved = !e.defaultPrevented;
    };
    const back = (e: PopStateEvent) => {
      if (approved || location.href === current) {
        approved = false;
        return;
      }
      if (!discard()) {
        e.stopImmediatePropagation();
        window.history.pushState(null, "", current);
      }
    };
    window.navigation?.addEventListener("navigate", traverse, true);
    window.addEventListener("submit", signOut, true);
    window.addEventListener("beforeunload", leaving);
    window.addEventListener("click", navigate, true);
    window.addEventListener("popstate", back, true);
    return () => {
      window.navigation?.removeEventListener("navigate", traverse, true);
      window.removeEventListener("submit", signOut, true);
      window.removeEventListener("beforeunload", leaving);
      window.removeEventListener("click", navigate, true);
      window.removeEventListener("popstate", back, true);
    };
  }, [dirty, query]);
}
