"use client";

import { Composer } from "@/components/composer";
import { ScrollReveal } from "@/components/scroll-reveal";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";

export default function Home() {
  const { t } = useLanguage();
  return <main>
    <header className="topbar"><a className="brand" href="#top"><BrandMark className="brand-mark" /> {t.brand} <span className="brand-year">2027</span></a><div className="topbar-actions"><a className="top-link" href="#how">{t.navHow} <span aria-hidden="true">↗</span></a><LanguageSwitcher /></div></header>
    <section className="hero" id="top">
      <div className="hero-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✷</i><i>✦</i><i>✧</i></div>
      <div className="hero-copy"><p className="overline">{t.heroOverline}</p><h1>{t.heroTitleA}<br />{t.heroTitleB}<span>{t.heroTitleC}</span></h1><p className="hero-description">{t.heroDescriptionA}<br className="desktop-break" />{t.heroDescriptionB}</p><a href="#make" className="button button-gold">{t.startCard} <span aria-hidden="true">↓</span></a></div>
      <div className="hero-art" aria-hidden="true"><div className="moon"></div><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="spark spark-a">✦</div><div className="spark spark-b">✧</div><div className="spark spark-c">✦</div><div className="hero-card"><span className="hero-card-small">ถึงคนพิเศษของฉัน</span><strong>Happy<br />New Year</strong><span className="hero-card-year">2027</span><span className="card-flower">✿</span></div><div className="firework firework-one"><b></b></div><div className="firework firework-two"><b></b></div><div className="firework firework-three"><b></b></div></div>
      <div className="hero-bottom"><span>{t.heroFoot}</span><span>01 — 03</span></div>
    </section>
    <section className="intro-strip" id="how"><ScrollReveal className="intro-reveal"><p>{t.introEyebrow}</p><h2>{t.introA}<br />{t.introB}</h2></ScrollReveal><ScrollReveal className="steps"><article><span>01</span><h3>{t.step1Title}</h3><p>{t.step1Body}</p></article><article><span>02</span><h3>{t.step2Title}</h3><p>{t.step2Body}</p></article><article><span>03</span><h3>{t.step3Title}</h3><p>{t.step3Body}</p></article></ScrollReveal></section>
    <section className="composer-section" id="make"><ScrollReveal className="section-heading"><p className="overline">{t.makeEyebrow}</p><h2>{t.makeTitle}</h2><p>{t.makeBody}</p></ScrollReveal><ScrollReveal className="composer-reveal"><Composer /></ScrollReveal></section>
    <footer className="footer"><span><BrandMark className="footer-brand-mark" /> {t.brand} 2027</span><span>{t.footerMade}</span><a href="https://github.com/zumo1547/Happy-new-year-2027" target="_blank" rel="noreferrer">Open source on GitHub ↗</a></footer>
  </main>;
}
