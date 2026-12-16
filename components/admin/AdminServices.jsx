"use client";

import { useMemo } from "react";
import {
  Bot,
  Boxes,
  BrainCircuit,
  BriefcaseBusiness,
  Code2,
  LayoutDashboard,
  Network,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { AdminEmpty, StatusPill } from "./ui";

const ICONS = {
  code: Code2,
  brain: BrainCircuit,
  bot: Bot,
  network: Network,
  dashboard: LayoutDashboard,
  briefcase: BriefcaseBusiness,
};

export default function AdminServices({
  services,
  query,
  onQuery,
  onCreate,
  onEdit,
  onDelete,
  onToggle,
}) {
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return services;
    return services.filter((service) =>
      [service.title, service.tag, service.description].join(" ").toLowerCase().includes(term)
    );
  }, [services, query]);

  return (
    <section className="admin-panel admin-panel-flat">
      <header className="admin-toolbar">
        <div className="admin-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search services or tags..."
            aria-label="Search services"
          />
        </div>
        <div className="admin-toolbar-actions">
          <span className="admin-count">
            {filtered.length} of {services.length}
          </span>
          <button type="button" className="admin-btn admin-btn-primary" onClick={onCreate}>
            <Plus size={16} />
            New service
          </button>
        </div>
      </header>

      {filtered.length ? (
        <div className="admin-service-grid">
          {filtered.map((service) => {
            const Icon = ICONS[service.icon] || Code2;
            return (
              <article className="admin-service-card" key={service.id}>
                <div className="admin-service-top">
                  <span className={`admin-service-icon icon-${service.icon}`}>
                    <Icon size={20} />
                  </span>
                  <span className="admin-tag">{service.tag || "Service"}</span>
                  <span className="admin-service-order">#{service.sort_order}</span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <footer className="admin-service-foot">
                  <StatusPill
                    active={Boolean(service.published)}
                    onClick={() => onToggle(service, "published")}
                  />
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => onEdit(service)}
                      title="Edit service"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn is-danger"
                      onClick={() => onDelete(service)}
                      title="Delete service"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <AdminEmpty
          icon={<Boxes size={22} />}
          title={services.length ? "No services match your search" : "No services yet"}
          text={
            services.length
              ? "Try a different keyword."
              : "Add the services you offer so visitors know how you can help."
          }
          action={
            !services.length ? (
              <button type="button" className="admin-btn admin-btn-primary" onClick={onCreate}>
                <Plus size={16} />
                Add service
              </button>
            ) : null
          }
        />
      )}
    </section>
  );
}
