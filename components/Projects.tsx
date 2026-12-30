import { projects } from "@/content/projects";

/** Large-image client projects. Renders nothing until content/projects.ts has real entries. */
export default function Projects() {
  if (!projects.length) return null;
  return (
    <ul className="projects in">
      {projects.map((p) => (
        <li key={p.client}>
          <a href={p.href} target="_blank" rel="noopener">
            <img src={p.image} alt={p.alt} width={p.width} height={p.height} loading="lazy" />
            <strong>{p.client}</strong>
            <span>{p.detail}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
