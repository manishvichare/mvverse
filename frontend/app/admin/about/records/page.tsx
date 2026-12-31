"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { TextField, TextAreaField } from "@/components/admin/FormField";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { DocumentUploader } from "@/components/admin/DocumentUploader";
import { achievementsApi, journeyApi } from "@/lib/api";
import type { Achievement, JourneyItem } from "@/lib/types";

const emptyJourney = {
  title: "", organization: "", description: "", category: "education" as NonNullable<JourneyItem["category"]>,
  semester: "", graduation_year: "", start_date: "", end_date: "", is_ongoing: false,
  image_url: "", certificate_url: "",
};
const emptyAward = { title: "", issuer: "", description: "", issued_on: "", certificate_url: "", certificate_image_url: "" };

export default function AboutRecordsPage() {
  const [journey, setJourney] = useState<JourneyItem[]>([]);
  const [awards, setAwards] = useState<Achievement[]>([]);
  const [entry, setEntry] = useState(emptyJourney);
  const [award, setAward] = useState(emptyAward);
  const [entryId, setEntryId] = useState<number | null>(null);
  const [awardId, setAwardId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const [j, a] = await Promise.all([journeyApi.list(), achievementsApi.list()]);
    setJourney(j);
    setAwards(a);
  }
  useEffect(() => { refresh().catch(() => setMessage("Could not load records.")); }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      await refresh();
      setMessage("Changes saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save changes.");
    } finally { setBusy(false); }
  }
  function saveEntry(e: FormEvent) {
    e.preventDefault();
    const data = { ...entry, graduation_year: entry.graduation_year ? Number(entry.graduation_year) : null,
      start_date: entry.start_date || null, end_date: entry.is_ongoing ? null : entry.end_date || null };
    void run(async () => {
      if (entryId) await journeyApi.update(entryId, data);
      else await journeyApi.create(data);
      setEntry(emptyJourney); setEntryId(null);
    });
  }
  function editEntry(item: JourneyItem) {
    setEntryId(item.id);
    setEntry({ title: item.title, organization: item.organization || "", description: item.description || "",
      category: item.category || "education", semester: item.semester || "",
      graduation_year: item.graduation_year?.toString() || "", start_date: item.start_date || "",
      end_date: item.end_date || "", is_ongoing: item.is_ongoing,
      image_url: item.image_url || "", certificate_url: item.certificate_url || "" });
    document.getElementById("timeline-form")?.scrollIntoView({ behavior: "smooth" });
  }
  function saveAward(e: FormEvent) {
    e.preventDefault();
    const data = { ...award, issued_on: award.issued_on || null };
    void run(async () => {
      if (awardId) await achievementsApi.update(awardId, data);
      else await achievementsApi.create(data);
      setAward(emptyAward); setAwardId(null);
    });
  }
  function editAward(item: Achievement) {
    setAwardId(item.id);
    setAward({ title: item.title, issuer: item.issuer || "", description: item.description || "",
      issued_on: item.issued_on || "", certificate_url: item.certificate_url || "",
      certificate_image_url: item.certificate_image_url || "" });
    document.getElementById("award-form")?.scrollIntoView({ behavior: "smooth" });
  }
  const button = "rounded-lg border border-border px-3 py-2 text-sm font-semibold text-accent";
  const form = "mt-5 space-y-4 rounded-xl border border-border bg-white p-5";
  return <div className="max-w-3xl">
    <Link href="/admin/about" className="text-sm text-accent">← About settings</Link>
    <h1 className="mt-3 text-2xl font-semibold">About records</h1>
    <p className="mt-1 text-sm text-muted">Add only your own education, events and certificates. Saved records appear on About.</p>
    {message && <p role="status" className="mt-4 text-sm text-accent">{message}</p>}
    <form id="timeline-form" onSubmit={saveEntry} className={form}>
      <h2 className="text-lg font-semibold">{entryId ? "Edit" : "Add"} timeline entry</h2>
      <label className="block text-sm font-medium">Category
        <select value={entry.category} onChange={e => setEntry({ ...entry, category: e.target.value as typeof entry.category })}
          className="mt-2 block w-full rounded-lg border border-border p-2">
          <option value="education">Education</option><option value="hackathon">Hackathon</option><option value="experience">Experience</option>
        </select>
      </label>
      <TextField id="entry-title" label="Degree or event name" required value={entry.title} onChange={e => setEntry({ ...entry, title: e.target.value })} />
      <TextField id="entry-org" label="College or organizer" value={entry.organization} onChange={e => setEntry({ ...entry, organization: e.target.value })} />
      {entry.category === "education" && <>
        <TextField id="semester" label="Semester" value={entry.semester} onChange={e => setEntry({ ...entry, semester: e.target.value })} />
        <TextField id="graduation" label="Graduation year" type="number" min="1900" max="2200" value={entry.graduation_year} onChange={e => setEntry({ ...entry, graduation_year: e.target.value })} />
      </>}
      <TextField id="start-date" label="Start date" type="date" value={entry.start_date} onChange={e => setEntry({ ...entry, start_date: e.target.value })} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={entry.is_ongoing} onChange={e => setEntry({ ...entry, is_ongoing: e.target.checked })} /> Ongoing</label>
      {!entry.is_ongoing && <TextField id="end-date" label="End date" type="date" value={entry.end_date} onChange={e => setEntry({ ...entry, end_date: e.target.value })} />}
      <TextAreaField id="entry-description" label="Details / your contribution" value={entry.description} onChange={e => setEntry({ ...entry, description: e.target.value })} />
      <ImageUploader label="Photo (optional)" value={entry.image_url} onUploaded={url => setEntry({ ...entry, image_url: url })} />
      {entry.image_url && <button type="button" className={button} onClick={() => setEntry({ ...entry, image_url: "" })}>Remove photo link</button>}
      <DocumentUploader label="Certificate PDF (optional)" value={entry.certificate_url} onUploaded={url => setEntry({ ...entry, certificate_url: url })} />
      {entry.certificate_url && <button type="button" className={button} onClick={() => setEntry({ ...entry, certificate_url: "" })}>Remove PDF link</button>}
      <div className="flex gap-3"><button disabled={busy} className={button}>Save entry</button>
        {entryId && <button type="button" className={button} onClick={() => { setEntryId(null); setEntry(emptyJourney); }}>Cancel edit</button>}</div>
    </form>
    <ul className="mt-4 space-y-2">{journey.map(item => <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
      <span className="flex-1">{item.title} · {item.category || "Uncategorized"}</span>
      <button className={button} onClick={() => editEntry(item)}>Edit</button>
      <button className={button} disabled={busy} onClick={() => { if (confirm("Delete this entry?")) void run(async () => { await journeyApi.remove(item.id); if (entryId === item.id) { setEntryId(null); setEntry(emptyJourney); } }); }}>Delete</button>
    </li>)}</ul>
    <form id="award-form" onSubmit={saveAward} className={form}>
      <h2 className="text-lg font-semibold">{awardId ? "Edit" : "Add"} achievement or certificate</h2>
      <TextField id="award-title" label="Title" required value={award.title} onChange={e => setAward({ ...award, title: e.target.value })} />
      <TextField id="issuer" label="Issuer" value={award.issuer} onChange={e => setAward({ ...award, issuer: e.target.value })} />
      <TextField id="issued" label="Issue date" type="date" value={award.issued_on} onChange={e => setAward({ ...award, issued_on: e.target.value })} />
      <TextAreaField id="award-description" label="Description" value={award.description} onChange={e => setAward({ ...award, description: e.target.value })} />
      <ImageUploader label="Certificate image (optional)" value={award.certificate_image_url} onUploaded={url => setAward({ ...award, certificate_image_url: url })} />
      {award.certificate_image_url && <button type="button" className={button} onClick={() => setAward({ ...award, certificate_image_url: "" })}>Remove image link</button>}
      <DocumentUploader label="Certificate PDF (optional)" value={award.certificate_url} onUploaded={url => setAward({ ...award, certificate_url: url })} />
      {award.certificate_url && <button type="button" className={button} onClick={() => setAward({ ...award, certificate_url: "" })}>Remove PDF link</button>}
      <div className="flex gap-3"><button disabled={busy} className={button}>Save certificate</button>
        {awardId && <button type="button" className={button} onClick={() => { setAwardId(null); setAward(emptyAward); }}>Cancel edit</button>}</div>
    </form>
    <ul className="mt-4 space-y-2">{awards.map(item => <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
      <span className="flex-1">{item.title}</span>
      <button className={button} onClick={() => editAward(item)}>Edit</button>
      <button className={button} disabled={busy} onClick={() => { if (confirm("Delete this certificate record?")) void run(async () => { await achievementsApi.remove(item.id); if (awardId === item.id) { setAwardId(null); setAward(emptyAward); } }); }}>Delete</button>
    </li>)}</ul>
  </div>;
}
