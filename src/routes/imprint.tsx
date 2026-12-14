import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/imprint")({
  component: Imprint,
  head: () => ({
    meta: [
      { title: "Imprint / Legal Notice — My Faith Sanctuary" },
      { name: "description", content: "Legal notice for My Faith Sanctuary. Kayque Melo is responsible for the content. Digistore24 GmbH processes orders as the reseller." },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
  }),
});

function Imprint() {
  const [iframeSrc, setIframeSrc] = useState("/imprint.html");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIframeSrc(`/imprint.html${window.location.search}`);
    }
  }, []);

  return (
    <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-black">
      <iframe
        src={iframeSrc}
        title="Imprint / Legal Notice"
        className="h-full w-full border-none"
      />
    </div>
  );
}
