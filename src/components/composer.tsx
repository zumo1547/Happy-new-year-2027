"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";

const reveals = [
  { id: "puzzle", label: "ต่อภาพความทรงจำ", icon: "▦", help: "ภาพค่อย ๆ ต่อกันจนเต็มใบ" },
  { id: "curtain", label: "เปิดม่านคำอวยพร", icon: "▤", help: "เปิดเผยอย่างนุ่มนวล" },
  { id: "glow", label: "แสงแห่งปีใหม่", icon: "✧", help: "ประกายแสงเผยการ์ดทีละน้อย" },
];
const recipients = [{ id: "partner", label: "แฟน" }, { id: "family", label: "ครอบครัว" }, { id: "friend", label: "เพื่อน" }, { id: "special", label: "คนพิเศษ" }];

export function Composer() {
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState("special");
  const [openAt, setOpenAt] = useState("2027-01-01T00:00");
  const [style, setStyle] = useState("puzzle");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (!photo) { setPreview(null); return; }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => setCooldownSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;
    if (file && (!new Set(["image/jpeg", "image/png", "image/webp"]).has(file.type) || file.size > 3 * 1024 * 1024)) {
      setError("เลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 3 MB"); event.target.value = ""; return;
    }
    setError(""); setPhoto(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setShareUrl("");
    try {
      const body = new FormData();
      body.set("to", to); body.set("from", from); body.set("message", message); body.set("recipientType", recipientType); body.set("openAt", new Date(openAt).toISOString()); body.set("style", style);
      if (photo) body.set("photo", photo);
      const response = await fetch("/api/greetings", { method: "POST", body });
      const result = await response.json();
      if (response.status === 429) setCooldownSeconds(10);
      if (!response.ok) throw new Error(result.error || "สร้างการ์ดไม่สำเร็จ");
      setShareUrl(result.shareUrl);
      setCooldownSeconds(10);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "เกิดข้อผิดพลาด ลองอีกครั้งนะ"); }
    finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl); setError("คัดลอกลิงก์แล้ว ส่งให้คนพิเศษได้เลย"); }
    catch { setError("คัดลอกไม่สำเร็จ แตะค้างที่ลิงก์เพื่อคัดลอกได้เลย"); }
  }

  return <div className="form-layout"><form className="message-form" onSubmit={submit}>
    <fieldset className="recipient-options"><legend>การ์ดใบนี้ส่งให้</legend><div>{recipients.map((recipient) => <button key={recipient.id} type="button" className={recipientType === recipient.id ? "selected" : ""} onClick={() => setRecipientType(recipient.id)}>{recipient.label}</button>)}</div></fieldset>
    <div className="form-row"><label>ถึงใคร<span className="field-hint">คนสำคัญของคุณ</span><input required maxLength={80} value={to} onChange={(e) => setTo(e.target.value)} placeholder="เช่น ที่รัก, คุณแม่, เพื่อนคนเก่ง" /></label><label>จากใคร<span className="field-hint">ให้เขารู้ว่าใครส่งมา</span><input required maxLength={80} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="ชื่อเล่นของคุณ" /></label></div>
    <label>คำอวยพร<span className="field-hint">เขียนสิ่งที่อยากบอก ไม่เกิน 1,600 ตัวอักษร</span><textarea required minLength={2} maxLength={1600} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="ขอบคุณที่อยู่ข้างกันเสมอ..." /></label>
    <div className="upload-row"><label className="upload-box"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} /><span className="upload-icon">{preview ? "✓" : "+"}</span><span><strong>{preview ? "เปลี่ยนรูปภาพ" : "เพิ่มรูปความทรงจำ"}</strong><small>รูปเดียว · JPG, PNG หรือ WebP · ไม่เกิน 3 MB</small></span></label>{preview && <img className="upload-preview" src={preview} alt="ตัวอย่างรูปที่จะใช้ในโปสต์การ์ด" />}</div>
    <label>ตั้งเวลาเปิด<span className="field-hint">ผู้รับจะเห็นเพียงเวลานับถอยหลังจนกว่าจะถึงเวลานี้</span><input required type="datetime-local" value={openAt} onChange={(e) => setOpenAt(e.target.value)} /></label>
    <fieldset className="reveal-options"><legend>เลือกวิธีเปิดความทรงจำ</legend><div>{reveals.map((reveal) => <button type="button" key={reveal.id} className={`reveal-option ${style === reveal.id ? "selected" : ""}`} onClick={() => setStyle(reveal.id)}><span className="reveal-icon">{reveal.icon}</span><strong>{reveal.label}</strong><small>{reveal.help}</small></button>)}</div></fieldset>
    {error && <p className={`form-feedback ${shareUrl ? "success" : ""}`} role="status">{error}</p>}
    {shareUrl && <div className="share-result"><span>ลิงก์การ์ดส่วนตัว</span><input readOnly value={shareUrl} aria-label="ลิงก์การ์ดที่สร้างแล้ว" onFocus={(e) => e.currentTarget.select()} /><button type="button" className="button button-dark" onClick={copyLink}>คัดลอกลิงก์ ↗</button><small>เก็บลิงก์นี้ไว้ให้ดี ใครมีลิงก์จะเปิดการ์ดได้เมื่อถึงเวลา</small></div>}
    <button className="button button-dark submit-button" type="submit" disabled={busy || cooldownSeconds > 0}>{busy ? "กำลังเก็บความทรงจำ…" : cooldownSeconds > 0 ? `รออีก ${cooldownSeconds} วินาที` : "สร้างลิงก์การ์ดส่วนตัว　↗"}</button><p className="privacy-hint"><span>◈</span> สร้างการ์ดแต่ละครั้งเว้นระยะ 10 วินาที · ข้อความถูกเข้ารหัสและเปิดอ่านได้ตามเวลาที่ตั้งไว้</p>
  </form><aside className="form-aside"><div className="aside-art"><div className="aside-sun">✳</div><div className="aside-postcard"><small>TO SOMEONE SPECIAL</small><strong>เปิดอ่าน<br />เมื่อถึงเวลา</strong><span>01 . 01 . 2027</span></div><div className="aside-spark spark-1">✧</div><div className="aside-spark spark-2">✦</div></div><p>คำพูดธรรมดา ๆ<br />อาจกลายเป็นความทรงจำที่พิเศษที่สุด</p></aside></div>;
}
