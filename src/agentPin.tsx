import { useEffect, useRef, type ReactNode } from "react";

const TAB_SELS = [".page-body > .seg", ".zl-tabs", ".ft-tabs"];

function stickyHeight(el: HTMLElement | null): number {
  if (!el) return 0;
  const pos = getComputedStyle(el).position;
  if (pos !== "sticky" && pos !== "fixed") return 0;
  return Math.round(el.getBoundingClientRect().height);
}

/** Offset that clears the sticky site header and any sticky page tabs above this bar. */
export function agentPinTop(el: HTMLElement): number {
  const topbar = document.querySelector<HTMLElement>(".applayout .topbar") ?? document.querySelector<HTMLElement>(".topbar");
  let top = stickyHeight(topbar);
  for (const sel of TAB_SELS) {
    const tab = document.querySelector<HTMLElement>(sel);
    if (!tab) continue;
    if (!(tab.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    top += stickyHeight(tab);
  }
  return top;
}

/** Sticky agent-selector bar. Measures header/tab heights so the pin sits flush underneath. */
export function AgentPin({
  children, className, tone,
}: {
  children: ReactNode;
  className?: string;
  tone?: "page" | "recon";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => { el.style.top = `${agentPinTop(el)}px`; };
    apply();
    const ro = new ResizeObserver(apply);
    const topbar = document.querySelector(".applayout .topbar") ?? document.querySelector(".topbar");
    if (topbar) ro.observe(topbar);
    for (const sel of TAB_SELS) {
      const tab = document.querySelector(sel);
      if (tab) ro.observe(tab);
    }
    window.addEventListener("resize", apply);
    window.addEventListener("scroll", apply, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", apply);
      window.removeEventListener("scroll", apply);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={"agent-pin" + (tone === "recon" ? " recon" : "") + (className ? " " + className : "")}
      data-agent-pin=""
    >
      {children}
    </div>
  );
}
