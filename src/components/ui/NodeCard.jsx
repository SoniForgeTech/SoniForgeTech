/**
 * NodeCard.jsx — a single tree node. Monospace index + title + body.
 */
export default function NodeCard({ index, title, body, children }) {
  return (
    <article className="node-card">
      {index && <span className="node-card__index mono">{index}</span>}
      {title && <h3 className="node-card__title">{title}</h3>}
      {body && <p className="node-card__body">{body}</p>}
      {children}
    </article>
  );
}
