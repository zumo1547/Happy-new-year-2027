import { Composer } from "@/components/composer";
import { ScrollReveal } from "@/components/scroll-reveal";

export default function Home() {
  return <main>
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">✳</span> ส่งความสุข <span className="brand-year">2027</span></a><a className="top-link" href="#how">วิธีใช้งาน <span aria-hidden="true">↗</span></a></header>
    <section className="hero" id="top">
      <div className="hero-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✷</i><i>✦</i><i>✧</i></div>
      <div className="hero-copy"><p className="overline">A LITTLE MAGIC FOR SOMEONE SPECIAL</p><h1>ปีใหม่นี้<br />มีอะไรอยาก<span>บอก</span>ไหม</h1><p className="hero-description">ส่งความรู้สึกดี ๆ ไปถึงคนสำคัญ<br className="desktop-break" />ด้วยการ์ดที่เปิดได้ในเวลาที่คุณเลือก</p><a href="#make" className="button button-gold">เริ่มทำการ์ด <span aria-hidden="true">↓</span></a></div>
      <div className="hero-art" aria-hidden="true"><div className="moon"></div><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="spark spark-a">✦</div><div className="spark spark-b">✧</div><div className="spark spark-c">✦</div><div className="hero-card"><span className="hero-card-small">ถึงคนพิเศษของฉัน</span><strong>Happy<br />New Year</strong><span className="hero-card-year">2027</span><span className="card-flower">✿</span></div><div className="firework firework-one"><b></b></div><div className="firework firework-two"><b></b></div><div className="firework firework-three"><b></b></div></div>
      <div className="hero-bottom"><span>ความทรงจำที่ค่อย ๆ เปิดเผย</span><span>01 — 03</span></div>
    </section>
    <section className="intro-strip" id="how"><ScrollReveal className="intro-reveal"><p>ไม่ใช่แค่การ์ดอวยพร</p><h2>แต่เป็นช่วงเวลาพิเศษ<br />ที่รอให้เปิดพร้อมกัน</h2></ScrollReveal><ScrollReveal className="steps"><article><span>01</span><h3>เขียนจากใจ</h3><p>เลือกรูป เขียนคำอวยพร แล้วตั้งเวลาเปิด</p></article><article><span>02</span><h3>ส่งลิงก์ให้เขา</h3><p>คนพิเศษจะเห็นเพียงเวลานับถอยหลัง</p></article><article><span>03</span><h3>เปิดความทรงจำ</h3><p>เมื่อถึงเวลา รูปและข้อความจะค่อย ๆ ปรากฏ</p></article></ScrollReveal></section>
    <section className="composer-section" id="make"><ScrollReveal className="section-heading"><p className="overline">MAKE A MOMENT</p><h2>สร้างการ์ดของคุณ</h2><p>เรื่องราวในนี้จะยังเป็นความลับจนกว่าจะถึงเวลาเปิด</p></ScrollReveal><ScrollReveal className="composer-reveal"><Composer /></ScrollReveal></section>
    <footer className="footer"><span>✳ ส่งความสุข 2027</span><span>ทำด้วยความรู้สึกดี ๆ</span><a href="https://github.com/zumo1547/Happy-new-year-2027" target="_blank" rel="noreferrer">Open source on GitHub ↗</a></footer>
  </main>;
}
