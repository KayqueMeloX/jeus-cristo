import { pageMeta } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { MembersFrame } from "@/components/MembersFrame";

export const Route = createFileRoute("/membros")({
  component: MembrosView,
  head: () => ({
    meta: [
      ...pageMeta({ title: "Members Area | My Faith Sanctuary", description: "Your prayer guides, devotional audios and daily declarations in the My Faith Sanctuary members area.", path: "/membros" }),
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function MembrosView() {
  return <MembersFrame />;
}
