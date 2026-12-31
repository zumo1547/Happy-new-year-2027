"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";

type Overview = {
  total: number;
  waiting: number;
  opened: number;
  withPhoto: number;
  media: { photoCount: number; audioCount: number; greetingsWithAudio: number };
  styles: { puzzle: number; curtain: number; glow: number };
  daily: Array<{ date: string; count: number }>;
  recent: Array<{ createdAt: string; openAt: string; style: string; photoCount: number; hasAudio: boolean }>;
  updatedAt: string;
};

export function AdminDashboard() {
  const { language, t } = useLanguage();
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [overview, setOverview] = useState<Overview | null>(null);
  const dateLocale = language === "th" ? "th-TH" : "en-US";

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/overview", { cache: "no-store" });
      if (response.status === 401) { setSignedIn(false); setOverview(null); return; }
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || t.adminError);
      setOverview(body);
      setSignedIn(true);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.adminError);
    } finally { setLoading(false); }
  }, [t.adminError]);

  // Check the existing HttpOnly session on arrival so an authenticated admin can resume the dashboard.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadOverview(); }, [loadOverview]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || t.adminError);
      setPassword("");
      await loadOverview();
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.adminError); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    setSignedIn(false);
    setOverview(null);
  }

  const maxDaily = Math.max(1, ...(overview?.daily.map((day) => day.count) ?? []));
  const styleLabel = (style: string) => style === "puzzle" ? t.puzzle : style === "curtain" ? t.curtain : t.glow;
  const formatDate = (value: string) => new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

  return <main className="admin-page">
    <header className="admin-top"><Link className="brand" href="/"><BrandMark className="brand-mark" /> {t.brand} <span className="brand-year">2027</span></Link><div><LanguageSwitcher />{signedIn && <button className="admin-logout" onClick={signOut}>{t.adminLogout}</button>}</div></header>
    {!signedIn ? <section className="admin-login-card"><span className="admin-emblem">✦</span><p className="overline">PRIVATE ADMIN AREA</p><h1>{t.adminSignIn}</h1><p>{t.adminSubtitle}</p><form onSubmit={signIn}><label>{t.adminPassword}<input required type="password" autoComplete="current-password" maxLength={512} value={password} onChange={(event) => setPassword(event.target.value)} /></label><button className="button button-dark" disabled={busy}>{busy ? t.adminLoading : t.adminSignIn}</button></form>{error && <p className="admin-error" role="alert">{error}</p>}</section> : <section className="admin-content">
      <div className="admin-heading"><div><p className="overline">PRIVATE ADMIN AREA</p><h1>{t.adminTitle}</h1><p>{t.adminSubtitle}</p></div><button className="admin-refresh" onClick={() => void loadOverview()} disabled={loading}>{loading ? "…" : "↻"} {language === "th" ? "รีเฟรช" : "Refresh"}</button></div>
      {overview && <>
        <div className="admin-stat-grid"><article><span>{t.adminCards}</span><strong>{overview.total.toLocaleString(dateLocale)}</strong></article><article><span>{t.adminWaiting}</span><strong>{overview.waiting.toLocaleString(dateLocale)}</strong></article><article><span>{t.adminOpened}</span><strong>{overview.opened.toLocaleString(dateLocale)}</strong></article><article><span>{t.adminWithPhoto}</span><strong>{overview.withPhoto.toLocaleString(dateLocale)}</strong></article><article><span>{t.adminPhotos}</span><strong>{overview.media.photoCount.toLocaleString(dateLocale)}</strong></article><article><span>{t.adminMusic}</span><strong>{overview.media.greetingsWithAudio.toLocaleString(dateLocale)}</strong></article></div>
        <div className="admin-panels"><section className="admin-panel"><h2>{t.adminDaily}</h2><div className="admin-chart">{overview.daily.map((day) => <div className="admin-bar-column" key={day.date} title={`${day.date}: ${day.count}`}><strong>{day.count || ""}</strong><span style={{ height: `${Math.max(4, day.count / maxDaily * 100)}%` }}></span><small>{new Intl.DateTimeFormat(dateLocale, { day: "numeric", month: "numeric" }).format(new Date(`${day.date}T12:00:00Z`))}</small></div>)}</div><div className="admin-style-counts">{Object.entries(overview.styles).map(([style, count]) => <span key={style}>{styleLabel(style)} <strong>{count.toLocaleString(dateLocale)}</strong></span>)}</div></section>
          <section className="admin-panel"><h2>{t.adminRecent}</h2><div className="admin-table-wrap"><table><thead><tr><th>{t.adminCreated}</th><th>{t.adminOpenAt}</th><th>{t.adminStyle}</th><th>{t.adminPhotos}</th><th>{t.adminMusic}</th></tr></thead><tbody>{overview.recent.map((row, index) => <tr key={`${row.createdAt}-${index}`}><td>{formatDate(row.createdAt)}</td><td>{formatDate(row.openAt)}</td><td>{styleLabel(row.style)}</td><td>{row.photoCount || t.adminNo}</td><td>{row.hasAudio ? t.adminYes : t.adminNo}</td></tr>)}</tbody></table>{overview.recent.length === 0 && <p className="admin-empty">{language === "th" ? "ยังไม่มีการ์ด" : "No cards yet"}</p>}</div></section></div>
        <p className="admin-privacy">◈ {t.adminPrivacy}</p>
      </>}
      {error && <p className="admin-error" role="alert">{error}</p>}
    </section>}
  </main>;
}
