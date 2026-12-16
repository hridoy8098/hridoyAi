"use client";

import { useMemo } from "react";
import { Gauge, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { AdminEmpty, StatusPill } from "./ui";

const GROUP_COLORS = {
  Backend: "#3b82f6",
  Frontend: "#22d3ee",
  "AI/ML": "#a78bfa",
  "AI & Data": "#a78bfa",
  Tools: "#34d399",
};

export default function AdminSkills({
  skills,
  query,
  onQuery,
  group,
  onGroup,
  onCreate,
  onEdit,
  onDelete,
  onToggle,
}) {
  const groups = useMemo(() => {
    const unique = [...new Set(skills.map((skill) => skill.group_name).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b));
  }, [skills]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return skills.filter((skill) => {
      if (group !== "all" && skill.group_name !== group) return false;
      if (!term) return true;
      return [skill.name, skill.group_name].join(" ").toLowerCase().includes(term);
    });
  }, [skills, query, group]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const skill of filtered) {
      const key = skill.group_name || "Skills";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(skill);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <section className="admin-panel admin-panel-flat">
      <header className="admin-toolbar">
        <div className="admin-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search skills..."
            aria-label="Search skills"
          />
        </div>
        <div className="admin-toolbar-actions">
          <select
            className="admin-select"
            value={group}
            onChange={(event) => onGroup(event.target.value)}
            aria-label="Filter skills by group"
          >
            <option value="all">All groups</option>
            {groups.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <span className="admin-count">
            {filtered.length} of {skills.length}
          </span>
          <button type="button" className="admin-btn admin-btn-primary" onClick={onCreate}>
            <Plus size={16} />
            New skill
          </button>
        </div>
      </header>

      {filtered.length ? (
        <div className="admin-skill-groups">
          {grouped.map(([name, items]) => {
            const color = GROUP_COLORS[name] || "#60a5fa";
            return (
              <article className="admin-skill-group" key={name}>
                <header>
                  <span className="admin-group-dot" style={{ background: color }} />
                  <h3>{name}</h3>
                  <span>{items.length} skills</span>
                </header>
                <div className="admin-skill-list">
                  {items.map((skill) => (
                    <div className="admin-skill-row" key={skill.id}>
                      <div className="admin-skill-copy">
                        <div>
                          <strong>{skill.name}</strong>
                          <span>{skill.value}%</span>
                        </div>
                        <div className="admin-bar">
                          <span style={{ width: `${skill.value}%`, background: color }} />
                        </div>
                      </div>
                      <span className="admin-skill-order">#{skill.sort_order}</span>
                      <StatusPill
                        active={Boolean(skill.published)}
                        onClick={() => onToggle(skill, "published")}
                      />
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => onEdit(skill)}
                          title="Edit skill"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          onClick={() => onDelete(skill)}
                          title="Delete skill"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <AdminEmpty
          icon={<Gauge size={22} />}
          title={skills.length ? "No skills match your filters" : "No skills yet"}
          text={
            skills.length
              ? "Try a different search or group."
              : "Add skills so your portfolio shows what you work with."
          }
          action={
            !skills.length ? (
              <button type="button" className="admin-btn admin-btn-primary" onClick={onCreate}>
                <Plus size={16} />
                Add skill
              </button>
            ) : null
          }
        />
      )}
    </section>
  );
}
