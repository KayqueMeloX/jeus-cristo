import { useEffect, useRef } from "react";

export const DS24_SALES_BADGE = "https://www.digistore24.com/trusted-badge/50322/ADECa9gZZwEU0CC/salespage";
export const DS24_THANKYOU_BADGE = "https://www.digistore24.com/trusted-badge/50323/oIih1B9wZW2sjbn/thankyoupage";
export const DS24_UPSELL_JS = "https://www.digistore24-scripts.com/service/digistore.js";
export const DS24_YES = "https://www.checkout-ds24.com/answer/yes?template=light";
export const DS24_NO = "https://www.checkout-ds24.com/answer/no";

/** Digistore24 order form for one product id. */
export const ds24Checkout = (id: number): string => `https://www.checkout-ds24.com/product/${id}`;

export interface DigistoreScriptProps {
  src: string;
  onLoad?: () => void;
}

/**
 * Loads a Digistore24 script inside its own container. The element is created in the
 * browser (a <script> rendered by React would not execute) and removed on unmount.
 */
export function DigistoreScript({ src, onLoad }: DigistoreScriptProps) {
  const container = useRef<HTMLDivElement>(null);
  // Kept in a ref so a new callback identity never reloads the script.
  const onLoadRef = useRef(onLoad);
  onLoadRef.current = onLoad;

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = src;
    script.addEventListener("load", () => onLoadRef.current?.());
    host.appendChild(script);
    return () => { script.remove(); };
  }, [src]);

  return <div ref={container} />;
}

type DigistoreWindow = Window & { digistoreUpsell?: () => void };

/** Loads digistore.js, then runs digistoreUpsell(). Render it after the Yes/No links. */
export function DigistoreUpsell() {
  return (
    <DigistoreScript
      src={DS24_UPSELL_JS}
      onLoad={() => {
        try {
          (window as DigistoreWindow).digistoreUpsell?.();
        } catch {
          // The Yes/No links still work as plain links if Digistore24's script fails.
        }
      }}
    />
  );
}
