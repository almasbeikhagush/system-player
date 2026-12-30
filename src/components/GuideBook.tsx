import { guideSections } from "../data/guide";

export function GuideBook() {
  return (
    <div className="stack">
      {guideSections.map((section) => (
        <article key={section.title} className="frame stack">
          <h2>{section.title}</h2>
          <p>{section.text}</p>
        </article>
      ))}
    </div>
  );
}
