import "./skills.css";

type SkillGroup = {
  group: string;
  items: string[];
};

const skills: SkillGroup[] = [
  { group: "Front-end", items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Three.js", "GSAP"] },
  { group: "Back-end", items: ["Node.js", "REST API", "SQL", "PHP"] },
  { group: "Tools", items: ["Git", "GitHub", "Vite", "Figma", "Adobe Suite", "Blender",] },
  { group: "DevOps", items: ["Vercel", "GitHub Actions", "VPS management", "Nginx"] },
  { group: "AI", items: ["LLM APIs", "RAG (vector & keyword)", "Embeddings", "Prompt engineering"] },
];

function Skills() {
  return (
    <section id="skills" className="skills">
      <h2>Skills</h2>

      <dl className="skills-list">
        {skills.map((skill) => (
          <div key={skill.group}>
            <dt>{skill.group}</dt>
            <dd>{skill.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default Skills;
