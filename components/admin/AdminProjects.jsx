"use client";

import { useMemo } from "react";
import {
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { AdminEmpty, StatusPill } from "./ui";
import { stackList } from "./utils";

export default function AdminProjects({
  projects,
  query,
  onQuery,
  onCreate,
  onEdit,
  onDelete,
  onToggle,
}) {
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter((project) =>
      [project.title, project.category, project.stack, project.badge]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [projects, query]);

  return (
    <section className="admin-panel admin-panel-flat">
      <header className="admin-toolbar">
        <div className="admin-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search projects, categories or stack..."
            aria-label="Search projects"
          />
        </div>
        <div className="admin-toolbar-actions">
          <span className="admin-count">
            {filtered.length} of {projects.length}
          </span>
          <button type="button" className="admin-btn admin-btn-primary" onClick={onCreate}>
            <Plus size={16} />
            New project
          </button>
        </div>
      </header>

      {filtered.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Stack</th>
                <th>Featured</th>
                <th>Status</th>
                <th>Order</th>
                <th className="is-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((project) => (
                <tr key={project.id}>
                  <td>
                    <div className="admin-table-project">
                      <span className="admin-table-thumb">
                        {project.image ? (
                          <img src={project.image} alt="" loading="lazy" />
                        ) : (
                          <span>{project.title.slice(0, 2).toUpperCase()}</span>
                        )}
                      </span>
                      <span>
                        <strong>{project.title}</strong>
                        <small>{project.category || "Project"}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="admin-stack">
                      {stackList(project.stack).slice(0, 3).map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                      {stackList(project.stack).length > 3 && (
                        <span>+{stackList(project.stack).length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`admin-star ${project.featured ? "is-on" : ""}`}
                      onClick={() => onToggle(project, "featured")}
                      aria-pressed={Boolean(project.featured)}
                      title={project.featured ? "Remove from featured" : "Feature on portfolio"}
                    >
                      <Star size={16} fill={project.featured ? "currentColor" : "none"} />
                    </button>
                  </td>
                  <td>
                    <StatusPill
                      active={Boolean(project.published)}
                      onClick={() => onToggle(project, "published")}
                    />
                  </td>
                  <td>
                    <span className="admin-order">{project.sort_order}</span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      {project.href && (
                        <a
                          href={project.href}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-icon-btn"
                          title="Open case study"
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => onEdit(project)}
                        title="Edit project"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn is-danger"
                        onClick={() => onDelete(project)}
                        title="Delete project"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdminEmpty
          icon={<FolderKanban size={22} />}
          title={projects.length ? "No projects match your search" : "No projects yet"}
          text={
            projects.length
              ? "Try a different title, category or technology."
              : "Add your first case study and it will appear on the portfolio."
          }
          action={
            !projects.length ? (
              <button type="button" className="admin-btn admin-btn-primary" onClick={onCreate}>
                <Plus size={16} />
                Add project
              </button>
            ) : null
          }
        />
      )}
    </section>
  );
}
