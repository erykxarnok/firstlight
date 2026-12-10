import { Fragment } from "react";

/**
 * Renders a content string, setting any phrase wrapped in *asterisks* in
 * italics, the way film and album titles are set in editorial copy.
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <em key={index} className="italic">
            {part}
          </em>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
