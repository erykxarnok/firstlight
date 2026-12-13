"use client";

import { Plus, X } from "lucide-react";
import { FORMAT_CONFIG, newRowId } from "@/lib/studio-model";
import { CardHead, type CardProps } from "./studio-fields";

export function CreditsCard({ format, draft, update }: CardProps) {
  const focusSoon = (id: string) => window.requestAnimationFrame(() => document.getElementById(id)?.focus());

  function add(role = "") {
    const id = newRowId();
    update((d) => ({ ...d, credits: [...d.credits, { id, role, name: "" }] }));
    // A quick role already has its role: go straight to the name.
    focusSoon(role ? `studio-credit-name-${id}` : `studio-credit-role-${id}`);
  }

  function edit(id: number, field: "role" | "name", value: string) {
    update((d) => ({ ...d, credits: d.credits.map((c) => (c.id === id ? { ...c, [field]: value } : c)) }));
  }

  function remove(id: number) {
    update((d) => ({ ...d, credits: d.credits.filter((c) => c.id !== id) }));
    focusSoon("studio-add-credit");
  }

  return (
    <section className="st-card" aria-labelledby="studio-credits-heading">
      <CardHead
        id="studio-credits-heading"
        aside={
          <button id="studio-add-credit" type="button" className="st-btn st-btn-light st-btn-sm" onClick={() => add()} disabled={draft.credits.length >= 40}>
            <Plus aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Add Credit
          </button>
        }
      >
        Production Credits
      </CardHead>

      {draft.credits.length ? (
        <ul className="st-credits">
          {draft.credits.map((credit, index) => (
            <li key={credit.id} className="st-credit">
              <input
                id={`studio-credit-role-${credit.id}`}
                className="st-input"
                type="text"
                maxLength={80}
                autoComplete="off"
                aria-label={`Credit ${index + 1} role`}
                placeholder="Role"
                value={credit.role}
                onChange={(event) => edit(credit.id, "role", event.target.value)}
              />
              <input
                id={`studio-credit-name-${credit.id}`}
                className="st-input"
                type="text"
                maxLength={120}
                autoComplete="off"
                aria-label={`Credit ${index + 1} name`}
                placeholder="Name or studio"
                value={credit.name}
                onChange={(event) => edit(credit.id, "name", event.target.value)}
              />
              <button
                type="button"
                className="st-icon-btn st-icon-btn-danger st-icon-btn-lg"
                aria-label={`Remove credit ${index + 1}`}
                onClick={() => remove(credit.id)}
              >
                <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="st-muted">No credits yet. Add one, or pick a role below.</p>
      )}

      <div className="st-chips st-quick-roles" role="group" aria-label="Add a credit for">
        {FORMAT_CONFIG[format].roles.map((role) => (
          <button key={role} type="button" className="st-chip" onClick={() => add(role)} disabled={draft.credits.length >= 40}>
            <Plus aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />
            {role}
          </button>
        ))}
      </div>
      <p className="st-muted">Rows without both a role and a name are left out.</p>
    </section>
  );
}
