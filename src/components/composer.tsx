"use client";

/* eslint-disable @next/next/no-img-element -- The photo preview uses a local blob URL and must not go through the image optimizer. */

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { BrandMark } from "@/components/brand-mark";

export function Composer() {
  const { language, t } = useLanguage();
  const reveals = [{ id: "puzzle", label: t.puzzle, icon: "▦", help: t.puzzleHelp }, { id: "curtain", label: t.curtain, icon: "▤", help: t.curtainHelp }, { id: "glow", label: t.glow, icon: "✧", help: t.glowHelp }];
  const recipients = [{ id: "partner", label: t.partner }, { id: "family", label: t.family }, { id: "friend", label: t.friend }, { id: "special", label: t.special }];
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState("special");
  const [openAt, setOpenAt] = useState("2027-01-01T00:00");
  const [style, setStyle] = useState("puzzle");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const previewUrl = useRef<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => () => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => setCooldownSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;
    if (file && (!new Set(["image/jpeg", "image/png", "image/webp"]).has(file.type) || file.size > 3 * 1024 * 1024)) {
      setError(t.photoError); event.target.value = ""; return;
    }
    setError("");
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = file ? URL.createObjectURL(file) : null;
    setPreview(previewUrl.current);
    setPhoto(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setShareUrl("");
    try {
      const body = new FormData();
      body.set("to", to); body.set("from", from); body.set("message", message); body.set("recipientType", recipientType); body.set("openAt", new Date(openAt).toISOString()); body.set("style", style); body.set("language", language);
      if (photo) body.set("photo", photo);
      const response = await fetch("/api/greetings", { method: "POST", body });
      const result = await response.json();
      if (response.status === 429) setCooldownSeconds(10);
      if (!response.ok) throw new Error(result.error || t.createError);
      setShareUrl(result.shareUrl);
      setCooldownSeconds(10);
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.genericError); }
    finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl); setError(t.linkCopied); }
    catch { setError(t.copyFailed); }
  }

  return <div className="form-layout"><form className="message-form" onSubmit={submit}>
    <fieldset className="recipient-options"><legend>{t.recipientLegend}</legend><div>{recipients.map((recipient) => <button key={recipient.id} type="button" className={recipientType === recipient.id ? "selected" : ""} onClick={() => setRecipientType(recipient.id)}>{recipient.label}</button>)}</div></fieldset>
    <div className="form-row"><label>{t.toLabel}<span className="field-hint">{t.toHint}</span><input required maxLength={80} value={to} onChange={(e) => setTo(e.target.value)} placeholder={t.toPlaceholder} /></label><label>{t.fromLabel}<span className="field-hint">{t.fromHint}</span><input required maxLength={80} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={t.fromPlaceholder} /></label></div>
    <label>{t.messageLabel}<span className="field-hint">{t.messageHint}</span><textarea required minLength={2} maxLength={1600} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.messagePlaceholder} /></label>
    <div className="upload-row"><label className="upload-box"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} /><span className="upload-icon">{preview ? "✓" : "+"}</span><span><strong>{preview ? t.changePhoto : t.addPhoto}</strong><small>{t.photoHelp}</small></span></label>{preview && <img className="upload-preview" src={preview} alt={t.photoAlt} />}</div>
    <label>{t.openTime}<span className="field-hint">{t.openTimeHint}</span><input required type="datetime-local" value={openAt} onChange={(e) => setOpenAt(e.target.value)} /></label>
    <fieldset className="reveal-options"><legend>{t.revealLegend}</legend><div>{reveals.map((reveal) => <button type="button" key={reveal.id} className={`reveal-option ${style === reveal.id ? "selected" : ""}`} onClick={() => setStyle(reveal.id)}><span className="reveal-icon">{reveal.icon}</span><strong>{reveal.label}</strong><small>{reveal.help}</small></button>)}</div></fieldset>
    {error && <p className={`form-feedback ${shareUrl ? "success" : ""}`} role="status">{error}</p>}
    {shareUrl && <div className="share-result"><span>{t.shareLabel}</span><input readOnly value={shareUrl} aria-label={t.shareLabel} onFocus={(e) => e.currentTarget.select()} /><button type="button" className="button button-dark" onClick={copyLink}>{t.copyLink}</button><small>{t.shareHelp}</small></div>}
    <button className="button button-dark submit-button" type="submit" disabled={busy || cooldownSeconds > 0}>{busy ? t.creating : cooldownSeconds > 0 ? t.waitSeconds.replace("{seconds}", String(cooldownSeconds)) : t.createLink}</button><p className="privacy-hint"><span>◈</span> {t.privacyHint}</p>
  </form><aside className="form-aside"><div className="aside-art"><BrandMark className="aside-sun-mark" /><div className="aside-postcard"><small>{t.asideLabel}</small><strong>{t.asideTitleA}<br />{t.asideTitleB}</strong><span>01 . 01 . 2027</span></div><div className="aside-spark spark-1">✧</div><div className="aside-spark spark-2">✦</div></div><p>{t.asideCopyA}<br />{t.asideCopyB}</p></aside></div>;
}
