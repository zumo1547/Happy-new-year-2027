"use client";

import { useEffect, useState } from "react";
import { FireworksCanvas } from "@/components/fireworks-canvas";

type Greeting = { state: "locked"; openAt: string } | { state: "open"; to: string; from: string; message: string; recipientType: string; photoUrl: string | null; style: string };
const countdown = (time: number) => {
  const seconds = Math.max(0, Math.floor((time - Date.now()) / 1000));
  return { days: Math.floor(seconds / 86400), hours: Math.floor((seconds % 86400) / 3600), minutes: Math.floor((seconds % 3600) / 60), seconds: seconds % 60 };
};

function CitySkyline() {
  return <svg className="city-silhouette" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" focusable="false">
    <defs>
      <linearGradient id="city-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#13203c"/><stop offset=".58" stopColor="#432744"/><stop offset="1" stopColor="#db9668"/></linearGradient>
      <linearGradient id="city-glow" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f8c886" stopOpacity=".42"/><stop offset="1" stopColor="#f8c886" stopOpacity="0"/></linearGradient>
      <pattern id="city-windows" width="34" height="42" patternUnits="userSpaceOnUse"><rect x="7" y="8" width="8" height="13" rx="1" fill="#ffd99a" opacity=".58"/><rect x="22" y="25" width="6" height="10" rx="1" fill="#ffc785" opacity=".34"/></pattern>
    </defs>
    <rect width="1440" height="900" fill="url(#city-sky)"/>
    <circle className="city-moon-glow" cx="1150" cy="178" r="105" fill="#ffe3ad" opacity=".08"/>
    <circle className="city-moon" cx="1150" cy="178" r="68" fill="#ffe3ad" opacity=".74"/>
    <path d="M0 590 Q260 535 470 600 T910 575 T1440 590 V900 H0Z" fill="url(#city-glow)" opacity=".65"/>
    <g className="city-distant"><path d="M0 900V600h76v-84h80v84h48V445h101v155h62V520h60v80h62V395h112v205h55V500h72v100h44V455h90v145h65V530h62v70h46V420h104v180h62V500h75v100h72V455h72v145h62V900Z" fill="#121b31"/></g>
    <g className="city-near"><path d="M0 900V660h64V545h44v115h53V490h80v170h52V570h42v90h54V470h115v190h48V535h58v125h54V585h45v75h48V500h93v160h43V555h66v105h66V480h111v180h57V535h68v125h52V575h70v85h61V900Z" fill="#0b1528"/>
    <path className="city-window-light" d="M0 900V600h76v-84h80v84h48V445h101v155h62V520h60v80h62V395h112v205h55V500h72v100h44V455h90v145h65V530h62v70h46V420h104v180h62V500h75v100h72V455h72v145h62V900Z" fill="url(#city-windows)" opacity=".65"/></g>
    <path d="M0 806 Q220 770 390 808 T760 804 T1120 800 T1440 818 V900H0Z" fill="#081426"/>
    <path d="M0 838H1440" stroke="#f6c987" strokeOpacity=".32" strokeWidth="2"/>
  </svg>;
}

export function OpenGreeting({ token }: { token: string }) {
  const [data, setData] = useState<Greeting | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [phase, setPhase] = useState<"envelope" | "opening" | "fireworks" | "title" | "fadeout" | "postcard">("envelope");
  const [pieces, setPieces] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch(`/api/greetings/${token}`, { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "ไม่พบการ์ดนี้");
        if (active) { setData(result); if (result.state === "locked") setTimeLeft(countdown(new Date(result.openAt).getTime())); }
      } catch (reason) { if (active) setError(reason instanceof Error ? reason.message : "เปิดการ์ดไม่ได้"); }
    }
    void load();
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (data?.state !== "locked") return;
    const timer = window.setInterval(() => {
      const left = countdown(new Date(data.openAt).getTime()); setTimeLeft(left);
      if (left.days + left.hours + left.minutes + left.seconds === 0) {
        void fetch(`/api/greetings/${token}`, { cache: "no-store" }).then((r) => r.json()).then((value) => setData(value)).catch(() => undefined);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data, token]);

  useEffect(() => {
    if (phase === "opening") {
      const timer = window.setTimeout(() => setPhase("fireworks"), 780);
      return () => window.clearTimeout(timer);
    }
    if (phase === "fireworks") {
      const timer = window.setTimeout(() => setPhase("title"), 2700);
      return () => window.clearTimeout(timer);
    }
    if (phase === "title") {
      const timer = window.setTimeout(() => setPhase("fadeout"), 2300);
      return () => window.clearTimeout(timer);
    }
    if (phase !== "fadeout") return;
    const timer = window.setTimeout(() => setPhase("postcard"), 850);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (error) return <main className="open-shell"><div className="open-error"><span>✧</span><h1>การ์ดนี้ยังเปิดไม่ได้</h1><p>{error}</p><a href="/">กลับหน้าแรก</a></div></main>;
  if (!data) return <main className="open-shell"><div className="open-loading"><span className="loading-star">✳</span><p>กำลังเตรียมความทรงจำ…</p></div></main>;
  if (data.state === "locked") return <main className="open-shell"><div className="open-sky"><span className="sky-star star-a">✦</span><span className="sky-star star-b">✧</span><span className="sky-star star-c">✷</span><div className="count-card"><p className="overline">A MESSAGE IS WAITING FOR YOU</p><div className="count-flower">✳</div><h1>มีบางอย่าง<br />รอคุณอยู่</h1><p>ความทรงจำนี้จะเปิดให้ชมในอีก</p><div className="countdown">{[[timeLeft.days, "วัน"], [timeLeft.hours, "ชั่วโมง"], [timeLeft.minutes, "นาที"], [timeLeft.seconds, "วินาที"]].map(([n, label]) => <div key={String(label)}><strong>{String(n).padStart(2, "0")}</strong><span>{label}</span></div>)}</div><p className="count-date">{new Intl.DateTimeFormat("th-TH", { dateStyle: "long", timeStyle: "short" }).format(new Date(data.openAt))}</p><span className="sealed-label"><i></i> ข้อความยังถูกปิดผนึกไว้</span></div><footer>✳ ส่งความสุข 2027</footer></div></main>;

  return <main className={`open-shell reveal-${data.style}`}><div className="open-sky open-sky-unlocked"><div className="sky-star star-a">✦</div><div className="sky-star star-b">✧</div><div className="sky-star star-c">✷</div><div className={`reveal-content scene-content scene-${phase}`}>
    {phase === "envelope" || phase === "opening" ? <section className={`envelope-scene ${phase === "opening" ? "envelope-opening" : ""}`} aria-labelledby="envelope-title"><div className="envelope-halo" aria-hidden="true"></div><div className="envelope" aria-hidden="true"><div className="envelope-flap"></div><div className="envelope-paper"><span>ถึงคุณ</span><b>♡</b></div><div className="envelope-front"></div><div className="envelope-seal">✳</div></div><p className="overline">A LITTLE NOTE FOR YOU</p><h1 id="envelope-title">มีจดหมาย<br />ส่งถึงคุณ</h1><p className="envelope-note">ความทรงจำปีใหม่กำลังรอให้เปิด</p><button className="button button-gold envelope-open" onClick={() => setPhase("opening")}><span aria-hidden="true">✉</span> เปิดซองจดหมาย <span aria-hidden="true">✦</span></button></section> : ["fireworks", "title", "fadeout"].includes(phase) ? <section className={`fireworks-scene ${phase === "fadeout" ? "fireworks-leaving" : ""}`} aria-label="พลุฉลองปีใหม่กำลังพุ่งขึ้นและแตกกระจาย"><FireworksCanvas /><div className="fireworks-vignette"></div>{phase !== "fireworks" && <div className="fireworks-copy"><p className="overline">A NEW YEAR, A NEW MEMORY</p><h1>HAPPY NEW YEAR</h1><strong>2027</strong><span>ขอให้ปีใหม่นี้ใจดีกับคุณ</span></div>}{phase === "fireworks" && <button className="fireworks-skip" onClick={() => setPhase("title")}>ข้ามไปคำอวยพร <span aria-hidden="true">↗</span></button>}{phase === "title" && <button className="fireworks-skip" onClick={() => setPhase("fadeout")}>เปิดโปสต์การ์ด <span aria-hidden="true">↗</span></button>}</section> : <div className="city-card-scene"><div className="city-night" aria-hidden="true"><CitySkyline /><FireworksCanvas /></div><article className={`postcard ${data.style === "puzzle" && pieces < 6 ? "puzzle-active" : ""}`}>
      <div className="postcard-photo-wrap">{data.photoUrl ? <img className={`postcard-photo ${data.style === "puzzle" && pieces < 6 ? `piece-cover piece-count-${pieces}` : ""}`} src={data.photoUrl} alt={`รูปความทรงจำถึง ${data.to}`} /> : <div className="photo-placeholder">✳<span>ความทรงจำของเรา</span></div>}<span className="photo-stamp">✳ 2027</span></div>
      {data.style === "puzzle" && pieces < 6 && <button className="puzzle-tap" onClick={() => setPieces((count) => Math.min(6, count + 1))}>แตะเพื่อเปิดชิ้นต่อไป <span>{pieces} / 6</span></button>}
      <div className="postcard-copy"><p className="postcard-to">ถึง {data.to} <span>♡</span></p><div className="postcard-message">{data.message}</div><p className="postcard-from">ด้วยรัก, <strong>{data.from}</strong></p><div className="postcard-footer"><span>HAPPY NEW YEAR</span><strong>2027</strong><span>ขอให้ปีนี้ใจดีกับคุณ</span></div></div>
    </article></div>}
  </div><footer>✳ ส่งความสุข 2027</footer></div></main>;
}
