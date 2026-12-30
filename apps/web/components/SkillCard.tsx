import Link from "@/components/Link";
import type { Skill } from "@/lib/skills";
import { skillCategory } from "@/lib/skills";
import { compact } from "@/lib/format";
import { CopyInstall } from "./CopyCommand";

export function SkillCard({ skill }: { skill: Skill }) {
  const cat = skillCategory(skill.cat);
  return (
    <article className="card skill-card">
      <div className="skill-card-h">
        <h3 translate="no">{skill.name}</h3>
        <span className="skill-stars" title={`${skill.stars.toLocaleString("vi-VN")} sao GitHub của repo chứa`}>★ {compact(skill.stars)}</span>
      </div>
      <p className="skill-desc">{skill.desc}</p>
      <div className="skill-meta">
        {cat && <Link prefetch={false} className="cat-bdg" href={`/agent-skills?cat=${cat.id}`}>{cat.label}</Link>}
        <Link prefetch={false} className="skill-repo" href={`/app/${skill.repo}`} translate="no">{skill.repo}</Link>
      </div>
      <CopyInstall cmd={skill.install} />
    </article>
  );
}

export function SkillGrid({ skills, empty }: { skills: Skill[]; empty?: React.ReactNode }) {
  if (!skills.length) return <div className="empty">{empty ?? "Chưa có skill nào."}</div>;
  return (
    <div className="skill-grid">
      {skills.map((s) => <SkillCard key={`${s.repo}#${s.name}#${s.cat}`} skill={s} />)}
    </div>
  );
}
