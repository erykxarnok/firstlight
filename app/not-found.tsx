import type { Metadata } from "next";
import { MessagePage } from "@/components/message-page";
import { sampleRelease } from "@/content/release";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <MessagePage
      label="Error 404"
      title="This page was never released."
      actions={[
        { href: "/", label: "Back to home", primary: true },
        { href: "/studio", label: "Open Studio" },
        { href: `/r/${sampleRelease.slug}`, label: "See the sample" },
      ]}
    >
      <p>The link may be mistyped, or the page has moved.</p>
    </MessagePage>
  );
}
