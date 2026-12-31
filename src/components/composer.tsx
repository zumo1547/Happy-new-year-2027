"use client";

/* eslint-disable @next/next/no-img-element -- Photo previews use local blob URLs. */

import { ChangeEvent, FormEvent, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useLanguage } from "@/lib/i18n";
import { BrandMark } from "@/components/brand-mark";
import { exportAudioSegment } from "@/lib/audio-clip";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SOURCE_IMAGE_BYTES = 7 * 1024 * 1024;
const MAX_STORED_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_TRACK_BYTES = 50 * 1024 * 1024;
const formatSeconds = (value: number) => `${Math.floor(value / 60).toString().padStart(2, "0")}:${Math.floor(value % 60).toString().padStart(2, "0")}.${Math.floor((value % 1) * 10)}`;

async function preparePhoto(file: File) {
  if (file.size <= MAX_STORED_IMAGE_BYTES) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare this image");
    let scale = Math.min(1, 2600 / Math.max(bitmap.width, bitmap.height));
    for (let attempt = 0; attempt < 5; attempt += 1) {
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.88, 0.78, 0.68, 0.58]) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
        if (blob && IMAGE_TYPES.has(blob.type) && blob.size <= MAX_STORED_IMAGE_BYTES) {
          const extension = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
          return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${extension}`, { type: blob.type, lastModified: file.lastModified });
        }
      }
      scale *= 0.76;
    }
    throw new Error("This image could not be reduced enough to upload");
  } finally {
    bitmap.close();
  }
}

type PendingGreeting = { token: string; shareUrl: string };

function AudioRangeSelector({ duration, start, end, levels, startLabel, endLabel, onChange }: { duration: number; start: number; end: number; levels: number[]; startLabel: string; endLabel: string; onChange: (start: number, end: number) => void }) {
  const track = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ edge: "start" | "end" | "window"; pointerX: number; start: number; end: number } | null>(null);
  const startPercent = duration ? start / duration * 100 : 0;
  const endPercent = duration ? end / duration * 100 : 100;
  const positionAt = (clientX: number) => {
    const rect = track.current?.getBoundingClientRect();
    return rect ? Math.max(0, Math.min(duration, (clientX - rect.left) / rect.width * duration)) : 0;
  };
  function beginDrag(clientX: number, target: EventTarget | null) {
    if (!duration || !track.current) return;
    const pointerTime = positionAt(clientX);
    const handle = target instanceof HTMLElement ? target.closest<HTMLElement>("[data-audio-handle]")?.dataset.audioHandle : undefined;
    const edge = handle === "start" || handle === "end" ? handle : "window";
    drag.current = { edge, pointerX: clientX, start, end };
    if (edge !== "window") {
      const next = edge === "start" ? Math.min(Math.max(0, end - 30), Math.max(0, end - 0.1), pointerTime) : Math.max(Math.min(duration, start + 30), Math.min(duration, start + 0.1), pointerTime);
      onChange(edge === "start" ? next : start, edge === "end" ? next : end);
    }
  }
  function moveDrag(clientX: number) {
    const active = drag.current;
    if (!active) return;
    const pointerTime = positionAt(clientX);
    if (active.edge === "window") {
      const delta = pointerTime - positionAt(active.pointerX);
      const nextStart = Math.max(0, Math.min(duration - (active.end - active.start), active.start + delta));
      onChange(nextStart, nextStart + (active.end - active.start));
      return;
    }
    if (active.edge === "start") {
      const next = Math.max(Math.max(0, active.end - 30), Math.min(active.end - 0.1, pointerTime));
      onChange(next, active.end);
    } else {
      const next = Math.min(Math.min(duration, active.start + 30), Math.max(active.start + 0.1, pointerTime));
      onChange(active.start, next);
    }
  }
  function pointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    beginDrag(event.clientX, event.target);
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function mouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    beginDrag(event.clientX, event.target);
    const move = (moveEvent: MouseEvent) => moveDrag(moveEvent.clientX);
    const up = () => {
      drag.current = null;
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  }
  function keyboardMove(edge: "start" | "end", amount: number) {
    if (edge === "start") onChange(Math.max(Math.max(0, end - 30), Math.min(end - 0.1, start + amount)), end);
    else onChange(start, Math.min(Math.min(duration, start + 30), Math.max(start + 0.1, end + amount)));
  }
  return <div ref={track} className="audio-range-selector audio-waveform-range" role="group" aria-label={startLabel} onPointerDown={pointerDown} onPointerMove={(event) => moveDrag(event.clientX)} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onMouseDown={mouseDown}>
    <div className="audio-waveform" aria-hidden="true">{levels.map((level, index) => <i key={index} style={{ height: `${level}%` }} />)}</div>
    <div className="audio-selection-window" data-audio-handle="window" style={{ left: `${startPercent}%`, width: `${Math.max(1, endPercent - startPercent)}%` }} aria-hidden="true" />
    <button type="button" className="audio-range-handle audio-range-handle-start" data-audio-handle="start" style={{ left: `${startPercent}%` }} role="slider" aria-label={startLabel} aria-valuemin={Math.max(0, end - 30)} aria-valuemax={Math.max(0, end - 0.1)} aria-valuenow={start} onKeyDown={(event) => { if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); keyboardMove("start", -0.1); } if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); keyboardMove("start", 0.1); } }} />
    <button type="button" className="audio-range-handle audio-range-handle-end" data-audio-handle="end" style={{ left: `${endPercent}%` }} role="slider" aria-label={endLabel} aria-valuemin={Math.min(duration, start + 0.1)} aria-valuemax={Math.min(duration, start + 30)} aria-valuenow={end} onKeyDown={(event) => { if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); keyboardMove("end", -0.1); } if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); keyboardMove("end", 0.1); } }} />
  </div>;
}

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
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const photoPreviewUrls = useRef<string[]>([]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const audioPreviewUrlRef = useRef<string | null>(null);
  const audioElement = useRef<HTMLAudioElement | null>(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [waveformLevels, setWaveformLevels] = useState<number[]>([]);
  const [clipStart, setClipStart] = useState(0);
  const [clipLength, setClipLength] = useState(15);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [pendingMedia, setPendingMedia] = useState<PendingGreeting | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => () => {
    photoPreviewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    if (audioPreviewUrlRef.current) URL.revokeObjectURL(audioPreviewUrlRef.current);
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => setCooldownSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  async function choosePhotos(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (photos.length + selected.length > 6) { setError(language === "en" ? "Choose up to 6 photos." : "เลือกได้ไม่เกิน 6 รูปนะ"); return; }
    const invalid = selected.find((file) => !IMAGE_TYPES.has(file.type) || file.size > MAX_SOURCE_IMAGE_BYTES);
    if (invalid) { setError(t.photoError); return; }
    setPreparingPhotos(true);
    setError("");
    try {
      const prepared = await Promise.all(selected.map(preparePhoto));
      const urls = prepared.map((file) => URL.createObjectURL(file));
      photoPreviewUrls.current = [...photoPreviewUrls.current, ...urls];
      setPhotos((current) => [...current, ...prepared]);
      setPhotoPreviews((current) => [...current, ...urls]);
    } catch {
      setError(t.photoError);
    } finally {
      setPreparingPhotos(false);
    }
  }

  function removePhoto(index: number) {
    const url = photoPreviewUrls.current[index];
    if (url) URL.revokeObjectURL(url);
    photoPreviewUrls.current = photoPreviewUrls.current.filter((_, current) => current !== index);
    setPhotos((current) => current.filter((_, currentIndex) => currentIndex !== index));
    setPhotoPreviews((current) => current.filter((_, currentIndex) => currentIndex !== index));
  }

  function chooseTrack(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;
    const extensionAllowed = /\.(mp3|m4a|wav|ogg|aac|flac|webm)$/i.test(file.name);
    if ((!file.type.startsWith("audio/") && !extensionAllowed) || file.size > MAX_TRACK_BYTES) { setError(t.audioFileError); return; }
    if (audioPreviewUrlRef.current) URL.revokeObjectURL(audioPreviewUrlRef.current);
    const url = URL.createObjectURL(file);
    audioPreviewUrlRef.current = url;
    setAudioFile(file);
    setAudioPreviewUrl(url);
    setAudioDuration(0);
    setWaveformLevels([]);
    setClipStart(0);
    setClipLength(15);
    setPreviewPlaying(false);
    setError("");
  }

  function removeTrack() {
    audioElement.current?.pause();
    if (audioPreviewUrlRef.current) URL.revokeObjectURL(audioPreviewUrlRef.current);
    audioPreviewUrlRef.current = null;
    setAudioFile(null);
    setAudioPreviewUrl(null);
    setAudioDuration(0);
    setWaveformLevels([]);
    setClipStart(0);
    setClipLength(15);
    setPreviewPlaying(false);
  }

  async function handleAudioLoaded() {
    const duration = audioElement.current?.duration ?? 0;
    if (!Number.isFinite(duration) || duration <= 0) { setError(t.audioDecodeError); return; }
    setAudioDuration(duration);
    setClipLength(Math.min(30, duration));
    try {
      const context = new AudioContext();
      const decoded = await context.decodeAudioData(await audioFile!.arrayBuffer());
      const channel = decoded.getChannelData(0);
      const count = 64;
      const chunk = Math.max(1, Math.floor(channel.length / count));
      const levels = Array.from({ length: count }, (_, index) => {
        const start = index * chunk;
        const end = Math.min(channel.length, start + chunk);
        let peak = 0;
        for (let sample = start; sample < end; sample += 1) peak = Math.max(peak, Math.abs(channel[sample]));
        return Math.max(10, Math.round(peak * 100));
      });
      setWaveformLevels(levels);
      await context.close();
    } catch {
      setWaveformLevels(Array.from({ length: 64 }, (_, index) => 18 + Math.round(Math.abs(Math.sin(index * 1.71) * Math.cos(index * 0.37)) * 58)));
    }
  }

  function chooseClipLength(seconds: number) {
    const length = Math.min(seconds, 30, audioDuration);
    setClipLength(length);
    setClipStart((current) => Math.min(current, Math.max(0, audioDuration - length)));
  }

  function previewClip() {
    const audio = audioElement.current;
    if (!audio) return;
    if (!audio.paused) { audio.pause(); audio.currentTime = clipStart; setPreviewPlaying(false); return; }
    audio.currentTime = clipStart;
    void audio.play().catch(() => setError(t.audioDecodeError));
  }

  async function uploadAsset(token: string, file: File, kind: "photo" | "audio", index?: number) {
    const body = new FormData();
    body.set("kind", kind);
    body.set("file", file);
    if (typeof index === "number") body.set("index", String(index));
    const response = await fetch(`/api/greetings/${token}/assets`, { method: "POST", body });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || t.mediaUploadError);
  }

  async function saveMedia(token: string, wavClip: File | null) {
    const total = photos.length + Number(Boolean(wavClip)) + 1;
    let completed = 0;
    const progress = () => setUploadProgress(Math.round(completed / total * 100));
    for (let index = 0; index < photos.length; index++) { await uploadAsset(token, photos[index], "photo", index); completed++; progress(); }
    if (wavClip) { await uploadAsset(token, wavClip, "audio"); completed++; progress(); }
    if (photos.length || wavClip) {
      const body = new FormData();
      body.set("action", "complete");
      const response = await fetch(`/api/greetings/${token}/assets`, { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.mediaUploadError);
      completed++;
      progress();
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setShareUrl("");
    try {
      if (audioFile && (!audioDuration || clipLength <= 0 || clipLength > 30)) throw new Error(t.audioDecodeError);
      const wavClip = audioFile ? await exportAudioSegment(audioFile, clipStart, clipStart + clipLength) : null;
      setUploadProgress(0);
      let pending = pendingMedia;
      if (!pending) {
        const body = new FormData();
        body.set("to", to);
        body.set("from", from);
        body.set("message", message);
        body.set("recipientType", recipientType);
        body.set("openAt", new Date(openAt).toISOString());
        body.set("style", style);
        body.set("language", language);
        body.set("photoCount", String(photos.length));
        body.set("photoMimes", JSON.stringify(photos.map((photo) => photo.type)));
        body.set("hasAudio", String(Boolean(wavClip)));
        body.set("audioClipDuration", wavClip ? String(clipLength) : "0");
        const response = await fetch("/api/greetings", { method: "POST", body });
        const result = await response.json();
        if (response.status === 429) setCooldownSeconds(10);
        if (!response.ok) throw new Error(result.error || t.createError);
        const token = new URL(result.shareUrl).pathname.split("/").at(-1);
        if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error(t.createError);
        pending = { token, shareUrl: result.shareUrl };
        setPendingMedia(pending);
        setCooldownSeconds(10);
      }
      await saveMedia(pending.token, wavClip);
      setShareUrl(pending.shareUrl);
      setPendingMedia(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.genericError);
    } finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl); setError(t.linkCopied); }
    catch { setError(t.copyFailed); }
  }

  const clipEnd = Math.min(audioDuration, clipStart + clipLength);
  const formLocked = busy || preparingPhotos || Boolean(pendingMedia);

  return <div className="form-layout"><form className="message-form" onSubmit={submit}>
    <fieldset className="recipient-options" disabled={formLocked}><legend>{t.recipientLegend}</legend><div>{recipients.map((recipient) => <button key={recipient.id} type="button" className={recipientType === recipient.id ? "selected" : ""} onClick={() => setRecipientType(recipient.id)}>{recipient.label}</button>)}</div></fieldset>
    <div className="form-row"><label>{t.toLabel}<span className="field-hint">{t.toHint}</span><input required maxLength={80} disabled={formLocked} value={to} onChange={(e) => setTo(e.target.value)} placeholder={t.toPlaceholder} /></label><label>{t.fromLabel}<span className="field-hint">{t.fromHint}</span><input required maxLength={80} disabled={formLocked} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={t.fromPlaceholder} /></label></div>
    <label>{t.messageLabel}<span className="field-hint">{t.messageHint}</span><textarea required minLength={2} maxLength={8000} rows={6} disabled={formLocked} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.messagePlaceholder} /></label>
    <div className="media-editor">
      <div className="upload-row"><label className="upload-box"><input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={formLocked || photos.length >= 6} onChange={choosePhotos} /><span className="upload-icon">＋</span><span><strong>{photos.length ? `${t.addPhoto} (${photos.length}/6)` : t.addPhoto}</strong><small>{t.photoHelp}</small></span></label></div>
      {photoPreviews.length > 0 && <div className="photo-preview-grid">{photoPreviews.map((url, index) => <div className="photo-preview-item" key={url}><img src={url} alt={`${t.photoAlt} ${index + 1}`} /><button type="button" disabled={formLocked} onClick={() => removePhoto(index)} aria-label={`${t.removePhoto} ${index + 1}`} title={t.removePhoto}>×</button><span>{index + 1}</span></div>)}</div>}
    </div>
    <section className="audio-editor" aria-labelledby="audio-editor-title">
      <div className="audio-editor-heading"><span className="audio-record-icon" aria-hidden="true">♫</span><div><strong id="audio-editor-title">{t.audioLabel}</strong><small>{t.audioHelp}</small></div></div>
      {!audioFile ? <label className="audio-file-picker"><input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.webm" disabled={formLocked} onChange={chooseTrack} /><span aria-hidden="true">＋</span>{t.audioChoose}</label> : <>
        <audio ref={audioElement} className="audio-preview-element" src={audioPreviewUrl ?? undefined} preload="metadata" onLoadedMetadata={handleAudioLoaded} onPlay={() => setPreviewPlaying(true)} onPause={() => setPreviewPlaying(false)} onTimeUpdate={(event) => { const audio = event.currentTarget; if (audio.currentTime >= clipStart + clipLength) { audio.pause(); audio.currentTime = clipStart; } }} />
        <div className="audio-file-summary"><span className="audio-file-name">{audioFile.name}</span><button type="button" disabled={formLocked} onClick={removeTrack}>{t.audioRemove}</button></div>
        {audioDuration > 0 && <div className="audio-clip-controls"><div className="audio-clip-heading"><span>{formatSeconds(clipStart)} — {formatSeconds(clipEnd)}</span><strong>{formatSeconds(clipEnd - clipStart)} / {formatSeconds(Math.min(30, audioDuration))}</strong></div><div className="audio-duration-presets" aria-label={t.audioLength}>{[5, 10, 15, 20, 30].map((seconds) => <button key={seconds} type="button" disabled={formLocked || audioDuration < seconds} className={Math.abs(clipLength - Math.min(seconds, audioDuration)) < 0.05 ? "selected" : ""} aria-pressed={Math.abs(clipLength - Math.min(seconds, audioDuration)) < 0.05} onClick={() => chooseClipLength(seconds)}>{seconds} {t.secondsShort}</button>)}</div><AudioRangeSelector duration={audioDuration} start={clipStart} end={clipEnd} levels={waveformLevels.length ? waveformLevels : Array(64).fill(22)} startLabel={t.audioStart} endLabel={t.audioEnd} onChange={(start, end) => { setClipStart(start); setClipLength(end - start); }} /><div className="audio-clip-footer"><span>{t.audioRangeHelp}</span><button className="audio-preview-button" type="button" disabled={formLocked} onClick={previewClip}>{previewPlaying ? t.audioPause : `▶ ${t.audioPreview}`}</button></div></div>}
      </>}
    </section>
    <label>{t.openTime}<span className="field-hint">{t.openTimeHint}</span><input required type="datetime-local" disabled={formLocked} value={openAt} onChange={(e) => setOpenAt(e.target.value)} /></label>
    <fieldset className="reveal-options" disabled={formLocked}><legend>{t.revealLegend}</legend><div>{reveals.map((reveal) => <button type="button" key={reveal.id} className={`reveal-option ${style === reveal.id ? "selected" : ""}`} onClick={() => setStyle(reveal.id)}><span className="reveal-icon">{reveal.icon}</span><strong>{reveal.label}</strong><small>{reveal.help}</small></button>)}</div></fieldset>
    {busy && (photos.length > 0 || audioFile) && <div className="upload-progress" role="status"><span>{language === "en" ? "Saving encrypted media" : "กำลังบันทึกรูปและเพลงแบบเข้ารหัส"}</span><strong>{uploadProgress}%</strong><div><i style={{ width: `${uploadProgress}%` }} /></div></div>}
    {error && <p className={`form-feedback ${shareUrl ? "success" : ""}`} role="status">{error}</p>}
    {shareUrl && <div className="share-result"><span>{t.shareLabel}</span><input readOnly value={shareUrl} aria-label={t.shareLabel} onFocus={(e) => e.currentTarget.select()} /><button type="button" className="button button-dark" onClick={copyLink}>{t.copyLink}</button><small>{t.shareHelp}</small></div>}
    <button className="button button-dark submit-button" type="submit" disabled={busy || (cooldownSeconds > 0 && !pendingMedia)}>{busy ? t.creating : pendingMedia ? t.retryMedia : cooldownSeconds > 0 ? t.waitSeconds.replace("{seconds}", String(cooldownSeconds)) : t.createLink}</button><p className="privacy-hint"><span>◈</span> {t.privacyHint}</p>
  </form><aside className="form-aside"><div className="aside-art"><BrandMark className="aside-sun-mark" /><div className="aside-postcard"><small>{t.asideLabel}</small><strong>{t.asideTitleA}<br />{t.asideTitleB}</strong><span>01 . 01 . 2027</span></div><div className="aside-spark spark-1">✧</div><div className="aside-spark spark-2">✦</div></div><p>{t.asideCopyA}<br />{t.asideCopyB}</p></aside></div>;
}
