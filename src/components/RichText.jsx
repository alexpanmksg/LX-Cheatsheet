const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

/** Plain text where [label](https://url) becomes an external link. */
function withLinks(text, keyPrefix) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a key={`${keyPrefix}-${m.index}`} href={m[2]} target="_blank" rel="noopener noreferrer">
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Renders text where `backticks` mark inline code and [label](url) marks a link. */
export default function RichText({ text }) {
  const parts = text.split('`');
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="ic">
        {part}
      </code>
    ) : (
      withLinks(part, i)
    ),
  );
}
