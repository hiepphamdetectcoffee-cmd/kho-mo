/** Chuyên mục skill của thư viện 6769 Skills, import script gắn topic skill-{id}. */
export const SKILL_TOPICS = ["skill-method","skill-security","skill-design","skill-motion","skill-memory","skill-research","skill-cloud","skill-growth","skill-business","skill-niche","skill-review","skill-docs","skill-dirs","skill-start"];
export const isSkillRepo = (a: { topics?: string[] }) => (a.topics ?? []).some((t) => SKILL_TOPICS.includes(t));
export const skillInstallCmd = (fullName: string) => `npx skills add ${fullName}`;
