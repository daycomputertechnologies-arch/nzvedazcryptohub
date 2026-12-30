"use client";

import { useActionState, useState } from "react";
import { ImagePlus } from "lucide-react";
import {
  addAdminAction,
  addMenteeAllowlistAction,
  deletePromotionAction,
  deletePromotionImageAction,
  savePromotionAction,
  setPromotionStatusAction,
  uploadMenteeCsvAction,
  uploadPromotionImageAction,
  type AdminActionState,
} from "@/lib/promotions/actions";

type PromotionItem = {
  id: string;
  title: string;
  description: string;
  link: string | null;
  audience: "general" | "mentee";
  status: "draft" | "published";
  eventDate: string | null;
  expiresAt: string | null;
  images: Array<{ id: string; publicUrl: string; storagePath: string }>;
};

const initial: AdminActionState = { status: "idle" };

function Msg({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return <p role={state.status === "error" ? "alert" : "status"} className={`mt-3 text-sm ${state.status === "error" ? "text-red-300" : "text-emerald-300"}`}>{state.message}</p>;
}

function toLocalInput(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmt(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function AdminPromotionsClient({ promotions, admins }: {
  promotions: PromotionItem[];
  admins: Array<{ email: string; createdAt: string }>;
}) {
  const [addState, addAction, addPending] = useActionState(addAdminAction, initial);
  const [menteeState, menteeAction, menteePending] = useActionState(addMenteeAllowlistAction, initial);
  const [csvState, csvAction, csvPending] = useActionState(uploadMenteeCsvAction, initial);
  const [promoState, promoAction, promoPending] = useActionState(savePromotionAction, initial);
  const [uploadState, uploadAction, uploadPending] = useActionState(uploadPromotionImageAction, initial);
  const [editing, setEditing] = useState<PromotionItem | null>(null);
  const [uploadFor, setUploadFor] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const formKey = editing ? `edit-${editing.id}` : "create";

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border bg-surface/70 p-5">
        <h2 className="text-lg font-semibold text-text">Admins</h2>
        <ul className="mt-3 space-y-1 text-sm text-text-secondary">
          {admins.map((a) => <li key={a.email}>{a.email}</li>)}
        </ul>
        <form action={addAction} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input name="email" type="email" placeholder="admin@email.com" required className="flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <button disabled={addPending} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60">{addPending ? "Adding..." : "Add admin"}</button>
        </form>
        <Msg state={addState} />
      </section>

      <section className="rounded-2xl border border-border bg-surface/70 p-5">
        <h2 className="text-lg font-semibold text-text">Mentee allowlist</h2>
        <p className="mt-2 text-sm text-text-secondary">Add one mentee, or upload CSV (<code>email,name</code> / <code>full_name</code>).</p>
        <form action={menteeAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input name="fullName" placeholder="Full name" required className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <input name="email" type="email" placeholder="mentee@email.com" required className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <button disabled={menteePending} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60">{menteePending ? "Saving..." : "Add mentee"}</button>
        </form>
        <Msg state={menteeState} />
        <form action={csvAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <input name="csv" type="file" accept=".csv,text/csv" required className="text-sm text-text-secondary" />
          <button disabled={csvPending} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60">{csvPending ? "Importing..." : "Upload CSV"}</button>
        </form>
        <Msg state={csvState} />
      </section>

      <section className="rounded-2xl border border-border bg-surface/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-text">{editing ? "Edit promotion" : "Create promotion"}</h2>
          {editing ? <button type="button" onClick={() => setEditing(null)} className="text-sm text-brand-teal underline">Cancel edit</button> : null}
        </div>
        <form key={formKey} action={promoAction} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={editing?.id ?? ""} />
          <input name="title" placeholder="Title" required defaultValue={editing?.title ?? ""} className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <textarea name="description" placeholder="Description" rows={4} defaultValue={editing?.description ?? ""} className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <input name="link" placeholder="Link (https://...)" defaultValue={editing?.link ?? ""} className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm text-text-secondary">Audience
              <select name="audience" defaultValue={editing?.audience ?? "general"} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text">
                <option value="general">General</option>
                <option value="mentee">Mentee</option>
              </select>
            </label>
            <label className="text-sm text-text-secondary">Status
              <select name="status" defaultValue={editing?.status ?? "draft"} className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label className="text-sm text-text-secondary">Event date
              <input name="eventDate" type="datetime-local" step="60" defaultValue={toLocalInput(editing?.eventDate ?? null)} className="mt-1 block w-full min-h-11 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text [color-scheme:dark]" />
            </label>
            <label className="text-sm text-text-secondary">Expiry date
              <input name="expiresAt" type="datetime-local" step="60" defaultValue={toLocalInput(editing?.expiresAt ?? null)} className="mt-1 block w-full min-h-11 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text [color-scheme:dark]" />
            </label>
          </div>
          <div className="text-sm text-text-secondary">
            <p>{editing ? "Add more images (optional)" : "Images (many)"}</p>
            <div className="mt-2 flex items-center gap-3">
              <label htmlFor={"promo-images-" + formKey} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium text-text hover:bg-surface">
                <ImagePlus aria-hidden="true" className="h-4 w-4" />
                <span>Choose images</span>
              </label>
              <span id={"promo-images-name-" + formKey} className="text-xs text-text-muted">No file chosen</span>
            </div>
            <input
              id={"promo-images-" + formKey}
              name="images"
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                const names = Array.from(e.target.files ?? []).map((f) => f.name);
                const el = document.getElementById("promo-images-name-" + formKey);
                if (el) el.textContent = names.length ? names.join(", ") : "No file chosen";
              }}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button disabled={promoPending} className="w-fit rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60">{promoPending ? "Saving..." : editing ? "Update promotion" : "Save draft/promotion"}</button>
            <button disabled={promoPending} name="intent" value="publish" className="w-fit rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200 disabled:opacity-60">{promoPending ? "Saving..." : "Publish now"}</button>
            {editing ? <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text">Cancel</button> : null}
          </div>
        </form>
        <Msg state={promoState} />
      </section>

      <section className="rounded-2xl border border-border bg-surface/70 p-5">
        <h2 className="text-lg font-semibold text-text">Existing promotions</h2>
        <div className="mt-4 space-y-4">
          {promotions.length === 0 ? <p className="text-sm text-text-secondary">No promotions yet.</p> : promotions.map((p) => {
            const expired = p.expiresAt ? new Date(p.expiresAt).getTime() < now : false;
            return (
              <div key={p.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-text">{p.title}</p>
                    <p className="mt-1 text-xs text-text-muted">
                      {p.audience} · {p.status}{expired ? " · expired" : ""}{p.eventDate ? ` · event ${fmt(p.eventDate)}` : ""}{p.expiresAt ? ` · expires ${fmt(p.expiresAt)}` : ""}
                    </p>
                    {p.link ? <a href={p.link} target="_blank" rel="noreferrer noopener" className="mt-1 inline-block text-xs text-brand-teal underline">Link</a> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={setPromotionStatusAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"} />
                      <button className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-text">{p.status === "published" ? "Unpublish" : "Publish now"}</button>
                    </form>
                    <button type="button" onClick={() => { setEditing(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-text">Edit</button>
                    <form action={deletePromotionAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-300">Delete</button>
                    </form>
                  </div>
                </div>

                {p.images.length > 0 ? (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {p.images.map((img) => (
                      <div key={img.id} className="rounded-lg border border-border p-2">
                        <img src={img.publicUrl} alt={p.title} className="h-24 w-full rounded object-cover" />
                        <form action={deletePromotionImageAction} className="mt-2">
                          <input type="hidden" name="id" value={img.id} />
                          <input type="hidden" name="storagePath" value={img.storagePath} />
                          <button className="text-xs text-red-300 underline">Remove image</button>
                        </form>
                      </div>
                    ))}
                  </div>
                ) : <p className="mt-3 text-xs text-text-muted">No images.</p>}

                <div className="mt-3">
                  <button type="button" onClick={() => setUploadFor(uploadFor === p.id ? null : p.id)} className="text-xs text-brand-teal underline">{uploadFor === p.id ? "Close image upload" : "Upload image"}</button>
                  {uploadFor === p.id ? (
                    <form action={uploadAction} className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
                      <input type="hidden" name="promotionId" value={p.id} />
                      <input name="image" type="file" accept="image/*" required className="text-sm text-text-secondary" />
                      <button disabled={uploadPending} className="w-fit rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-text disabled:opacity-60">{uploadPending ? "Uploading..." : "Upload"}</button>
                    </form>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <Msg state={uploadState} />
      </section>
    </div>
  );
}


