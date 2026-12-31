import { useEffect, useRef } from "react";
import { DS24_UPSELL_JS } from "@/lib/ds24";

export interface DigistoreScriptProps {
  src: string;
  onLoad?: () => void;
}

/**
 * Loads a Digistore24 script inside its own container. The element is created in the
 * browser (a script rendered by React would not execute) and removed on unmount.
 */
export function DigistoreScript({ src, onLoad }: DigistoreScriptProps) {
  const onLoadRef = useRef(onLoad);
  onLoadRef.current = onLoad;

  useEffect(() => {
    let script = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "text/javascript";
      script.src = src;
      script.async = true;
      document.body.appendChild(script);
    }
    let notified = false;
    const notify = () => {
      if (notified) return;
      notified = true;
      script!.dataset["dsReady"] = "1";
      onLoadRef.current?.();
    };
    if (script.dataset["dsReady"] === "1") {
      notify();
      return;
    }
    script.addEventListener("load", notify);
    // A server-rendered script can finish before this effect, so the load event is already gone.
    const settled = window.setTimeout(() => {
      const ready = (window as DigistoreWindow).digistoreUpsell;
      if (script?.dataset["dsReady"] === "1" || typeof ready === "function") notify();
    }, 0);
    return () => {
      window.clearTimeout(settled);
      script?.removeEventListener("load", notify);
    };
  }, [src]);

  // In the first HTML response, so a reviewer sees the Digistore24 badge without waiting on React.
  return <script type="text/javascript" src={src} async />;
}

type DigistoreWindow = Window & { digistoreUpsell?: () => void };

/** Loads digistore.js, then runs digistoreUpsell() so the Yes/No links receive the order. */
export function DigistoreUpsell() {
  return (
    <DigistoreScript
      src={DS24_UPSELL_JS}
      onLoad={() => {
        try {
          (window as DigistoreWindow).digistoreUpsell?.();
        } catch {
          // The Yes/No links still open Digistore24 if the script does not run.
        }
      }}
    />
  );
}
