"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

export type Language = "th" | "en";
const th = {
  language: "ภาษา", switchLanguage: "เปลี่ยนภาษา", brand: "ส่งความสุข", navHow: "วิธีใช้งาน",
  heroOverline: "A LITTLE MAGIC FOR SOMEONE SPECIAL", heroTitleA: "ปีใหม่นี้", heroTitleB: "มีอะไรอยาก", heroTitleC: "บอกไหม",
  heroDescriptionA: "ส่งความรู้สึกดี ๆ ไปถึงคนสำคัญ", heroDescriptionB: "ด้วยการ์ดที่เปิดได้ในเวลาที่คุณเลือก", startCard: "เริ่มทำการ์ด",
  heroFoot: "ความทรงจำที่ค่อย ๆ เปิดเผย", introEyebrow: "ไม่ใช่แค่การ์ดอวยพร", introA: "แต่เป็นช่วงเวลาพิเศษ", introB: "ที่รอให้เปิดพร้อมกัน",
  step1Title: "เขียนจากใจ", step1Body: "เลือกรูป เขียนคำอวยพร แล้วตั้งเวลาเปิด", step2Title: "ส่งลิงก์ให้คนพิเศษ", step2Body: "ผู้รับจะเห็นเพียงเวลานับถอยหลัง", step3Title: "เปิดความทรงจำ", step3Body: "เมื่อถึงเวลา รูปและข้อความจะค่อย ๆ ปรากฏ",
  makeEyebrow: "MAKE A MOMENT", makeTitle: "สร้างการ์ดของคุณ", makeBody: "เรื่องราวในนี้จะยังเป็นความลับจนกว่าจะถึงเวลาเปิด", footerMade: "ทำด้วยความรู้สึกดี ๆ",
  recipientLegend: "การ์ดใบนี้ส่งให้", partner: "แฟน", family: "ครอบครัว", friend: "เพื่อน", special: "คนพิเศษ",
  toLabel: "ถึงใคร", toHint: "คนสำคัญของคุณ", toPlaceholder: "เช่น ที่รัก, คุณแม่, เพื่อนคนเก่ง", fromLabel: "จากใคร", fromHint: "ให้เขารู้ว่าใครส่งมา", fromPlaceholder: "ชื่อเล่นของคุณ",
  messageLabel: "คำอวยพร", messageHint: "เขียนสิ่งที่อยากบอก ไม่เกิน 8,000 ตัวอักษร", messagePlaceholder: "ขอบคุณที่อยู่ข้างกันเสมอ...",
  changePhoto: "เพิ่มรูปความทรงจำ", addPhoto: "เลือกรูปภาพ", photoHelp: "เลือกได้สูงสุด 6 รูป · JPG, PNG หรือ WebP · รูปต้นฉบับไม่เกิน 7 MB ต่อรูป", photoAlt: "ตัวอย่างรูปที่จะใช้ในโปสต์การ์ด", removePhoto: "ลบรูปนี้",
  audioLabel: "เพลงประกอบ", audioHelp: "เลือกเพลง แล้วกำหนดช่วงที่อยากให้ได้ยิน สูงสุด 30 วินาที", audioChoose: "เลือกเพลง", audioReplace: "เปลี่ยนเพลง", audioRemove: "นำเพลงออก", audioStart: "จุดเริ่มช่วงเพลง", audioEnd: "จุดจบช่วงเพลง", audioLength: "ความยาวช่วงเพลง", audioRangeHelp: "ลากหัวจับสองด้านเพื่อเลือกช่วงเพลง", secondsShort: "วินาที", audioPreview: "ฟังช่วงที่เลือก", audioPause: "หยุดฟัง", audioFileError: "เลือกไฟล์เสียงไม่เกิน 50 MB", audioDecodeError: "อ่านไฟล์เพลงนี้ไม่ได้ ลองเลือก MP3, M4A หรือ WAV", mediaUploadError: "บันทึกสื่อไม่สำเร็จ ลองกดบันทึกสื่ออีกครั้ง", uploadPending: "มีสื่อที่ยังบันทึกไม่ครบ กรุณาลองอีกครั้ง", retryMedia: "ลองบันทึกรูปและเพลงอีกครั้ง", previousPhoto: "รูปก่อนหน้า", nextPhoto: "รูปถัดไป", playSong: "เล่นเพลงประกอบ", pauseSong: "หยุดเพลงประกอบ", photoRevealDone: "เปิดภาพครบแล้ว กำลังแสดงภาพและเล่นเพลง", pauseMessageScroll: "หยุดเลื่อนข้อความ", resumeMessageScroll: "เล่นข้อความต่อ",
  openTime: "ตั้งเวลาเปิด", openTimeHint: "ผู้รับจะเห็นเพียงเวลานับถอยหลังจนกว่าจะถึงเวลานี้", revealLegend: "เลือกวิธีเปิดความทรงจำ",
  puzzle: "ต่อภาพความทรงจำ", puzzleHelp: "ภาพค่อย ๆ ต่อกันจนเต็มใบ", curtain: "เปิดม่านคำอวยพร", curtainHelp: "เปิดเผยอย่างนุ่มนวล", glow: "แสงแห่งปีใหม่", glowHelp: "ประกายแสงเผยการ์ดทีละน้อย",
  creating: "กำลังเก็บความทรงจำ…", waitSeconds: "รออีก {seconds} วินาที", createLink: "สร้างลิงก์การ์ดส่วนตัว　↗", privacyHint: "สร้างการ์ดแต่ละครั้งเว้นระยะ 10 วินาที · ข้อความถูกเข้ารหัสและเปิดอ่านได้ตามเวลาที่ตั้งไว้",
  shareLabel: "ลิงก์การ์ดส่วนตัว", copyLink: "คัดลอกลิงก์ ↗", linkCopied: "คัดลอกลิงก์แล้ว ส่งให้คนพิเศษได้เลย", copyFailed: "คัดลอกไม่สำเร็จ แตะค้างที่ลิงก์เพื่อคัดลอกได้เลย", shareHelp: "เก็บลิงก์นี้ไว้ให้ดี ใครมีลิงก์จะเปิดการ์ดได้เมื่อถึงเวลา",
  photoError: "เลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 7 MB", createError: "สร้างการ์ดไม่สำเร็จ", genericError: "เกิดข้อผิดพลาด ลองอีกครั้งนะ",
  asideLabel: "TO SOMEONE SPECIAL", asideTitleA: "เปิดอ่าน", asideTitleB: "เมื่อถึงเวลา", asideCopyA: "คำพูดธรรมดา ๆ", asideCopyB: "อาจกลายเป็นความทรงจำที่พิเศษที่สุด",
  waitingOverline: "A MESSAGE IS WAITING FOR YOU", waitingTitleA: "มีบางอย่าง", waitingTitleB: "รอคุณอยู่", waitingBody: "ความทรงจำนี้จะเปิดให้ชมในอีก", sealed: "ข้อความยังถูกปิดผนึกไว้",
  envelopeOverline: "A LITTLE NOTE FOR YOU", envelopeTitleA: "มีจดหมาย", envelopeTitleB: "ส่งถึงคุณ", envelopeBody: "ความทรงจำปีใหม่กำลังรอให้เปิด", openEnvelope: "เปิดซองจดหมาย",
  fireworksOverline: "A NEW YEAR, A NEW MEMORY", fireworksSubtitle: "ขอให้ปีใหม่นี้ใจดีกับคุณ", skipFireworks: "ข้ามไปคำอวยพร", openPostcard: "เปิดโปสต์การ์ด",
  photoMemory: "ความทรงจำของเรา", puzzleTap: "แตะเพื่อเปิดชิ้นต่อไป", to: "ถึง", from: "ด้วยรัก,", cardYear: "ขอให้ปีนี้ใจดีกับคุณ", loading: "กำลังเตรียมความทรงจำ…", notFound: "การ์ดนี้ยังเปิดไม่ได้", backHome: "กลับหน้าแรก",
  adminTitle: "ภาพรวมการใช้งาน", adminSubtitle: "ข้อมูลสรุปของการ์ดทั้งหมด โดยไม่เปิดอ่านข้อความหรือรูปส่วนตัว", adminPassword: "รหัสผ่านแอดมิน", adminSignIn: "เข้าสู่ระบบแอดมิน", adminLogout: "ออกจากระบบ", adminCards: "การ์ดที่สร้างทั้งหมด", adminWaiting: "รอเวลาเปิด", adminOpened: "ถึงเวลาเปิดแล้ว", adminWithPhoto: "แนบรูป", adminPhotos: "จำนวนรูปทั้งหมด", adminMusic: "การ์ดที่มีเพลง", adminDaily: "การ์ดใหม่ 14 วันล่าสุด", adminRecent: "การ์ดล่าสุด", adminCreated: "สร้างเมื่อ", adminOpenAt: "เวลาเปิด", adminStyle: "รูปแบบ", adminPhoto: "รูปภาพ", adminYes: "มี", adminNo: "ไม่มี", adminLoading: "กำลังโหลดข้อมูล…", adminError: "โหลดข้อมูลไม่สำเร็จ", adminConfig: "ยังไม่ได้ตั้งรหัสแอดมินบนเซิร์ฟเวอร์", adminPrivacy: "ไม่มีบัญชีผู้ใช้ จึงแสดงจำนวนการ์ด ไม่ใช่จำนวนคนที่ไม่ซ้ำกัน",
} as const;

const en: Record<keyof typeof th, string> = {
  language: "Language", switchLanguage: "Change language", brand: "Send Joy", navHow: "How it works",
  heroOverline: "A LITTLE MAGIC FOR SOMEONE SPECIAL", heroTitleA: "This New Year", heroTitleB: "is there something", heroTitleC: "to say?",
  heroDescriptionA: "Send a little love to someone special", heroDescriptionB: "with a card that opens when you choose", startCard: "Create a card",
  heroFoot: "A memory, slowly revealed", introEyebrow: "More than a greeting card", introA: "A special little moment", introB: "waiting to be opened together",
  step1Title: "Write from the heart", step1Body: "Choose a photo, write a wish, and set an opening time", step2Title: "Share the link", step2Body: "They’ll only see a countdown until it’s time", step3Title: "Open the memory", step3Body: "Your photo and message appear when the moment arrives",
  makeEyebrow: "MAKE A MOMENT", makeTitle: "Create your card", makeBody: "Your message stays private until the chosen time", footerMade: "Made with love",
  recipientLegend: "This card is for", partner: "Partner", family: "Family", friend: "Friend", special: "Someone special",
  toLabel: "To", toHint: "Someone you care about", toPlaceholder: "e.g. My love, Mom, Best friend", fromLabel: "From", fromHint: "Let them know who sent it", fromPlaceholder: "Your name",
  messageLabel: "Your wish", messageHint: "Write what’s in your heart, up to 8,000 characters", messagePlaceholder: "Thank you for always being by my side…",
  changePhoto: "Add memory photos", addPhoto: "Choose photos", photoHelp: "Up to 6 photos · JPG, PNG or WebP · originals up to 7 MB each", photoAlt: "Preview of a photo for your postcard", removePhoto: "Remove this photo",
  audioLabel: "Background music", audioHelp: "Choose a song and select the part you want them to hear, up to 30 seconds", audioChoose: "Choose a song", audioReplace: "Change song", audioRemove: "Remove song", audioStart: "Clip start", audioEnd: "Clip end", audioLength: "Clip length", audioRangeHelp: "Drag either handle to choose the song segment", secondsShort: "sec", audioPreview: "Preview selection", audioPause: "Stop preview", audioFileError: "Choose an audio file under 50 MB", audioDecodeError: "Could not read this song. Try MP3, M4A, or WAV", mediaUploadError: "Could not save media. Try saving it again", uploadPending: "Some media is not saved yet. Please try again", retryMedia: "Retry saving photos and music", previousPhoto: "Previous photo", nextPhoto: "Next photo", playSong: "Play the music", pauseSong: "Pause the music", photoRevealDone: "Photos revealed. The slideshow and music are starting.", pauseMessageScroll: "Pause scrolling message", resumeMessageScroll: "Continue scrolling message",
  openTime: "Opening time", openTimeHint: "They’ll see a countdown until this moment", revealLegend: "Choose how the memory unfolds",
  puzzle: "Memory puzzle", puzzleHelp: "Pieces come together to reveal the photo", curtain: "Wish reveal", curtainHelp: "Unfold the memory softly", glow: "New Year glow", glowHelp: "A gentle light reveals the card",
  creating: "Saving your memory…", waitSeconds: "Wait {seconds}s", createLink: "Create private card link　↗", privacyHint: "Wait 10 seconds between cards · Your message is encrypted until its opening time",
  shareLabel: "Your private card link", copyLink: "Copy link ↗", linkCopied: "Link copied. Send it to someone special!", copyFailed: "Couldn’t copy. Press and hold the link to copy it.", shareHelp: "Keep this link safe. Anyone with it can open the card when it’s time.",
  photoError: "Choose a JPG, PNG or WebP image up to 7 MB", createError: "Could not create the card", genericError: "Something went wrong. Please try again.",
  asideLabel: "TO SOMEONE SPECIAL", asideTitleA: "Open it", asideTitleB: "when the time is right", asideCopyA: "An ordinary little note", asideCopyB: "can become a very special memory",
  waitingOverline: "A MESSAGE IS WAITING FOR YOU", waitingTitleA: "Something", waitingTitleB: "is waiting for you", waitingBody: "This memory will open in", sealed: "Your message is still sealed",
  envelopeOverline: "A LITTLE NOTE FOR YOU", envelopeTitleA: "A letter", envelopeTitleB: "is waiting for you", envelopeBody: "A New Year memory is waiting to be opened", openEnvelope: "Open the letter",
  fireworksOverline: "A NEW YEAR, A NEW MEMORY", fireworksSubtitle: "May the new year be kind to you", skipFireworks: "Skip to the wish", openPostcard: "Open your postcard",
  photoMemory: "Our memory", puzzleTap: "Tap to reveal the next piece", to: "To", from: "With love,", cardYear: "May this year be kind to you", loading: "Preparing your memory…", notFound: "This card can’t be opened yet", backHome: "Back to home",
  adminTitle: "Usage overview", adminSubtitle: "Card activity summary. Private messages and photos stay sealed.", adminPassword: "Admin password", adminSignIn: "Admin sign in", adminLogout: "Sign out", adminCards: "Cards created", adminWaiting: "Waiting to open", adminOpened: "Ready to open", adminWithPhoto: "Cards with photos", adminPhotos: "Photos uploaded", adminMusic: "Cards with music", adminDaily: "New cards · last 14 days", adminRecent: "Recent cards", adminCreated: "Created", adminOpenAt: "Opens at", adminStyle: "Reveal", adminPhoto: "Photo", adminYes: "Yes", adminNo: "No", adminLoading: "Loading overview…", adminError: "Could not load data", adminConfig: "Admin password is not configured on the server", adminPrivacy: "There are no user accounts, so this counts cards rather than unique people.",
};

type Messages = Record<keyof typeof th, string>;
const dictionaries: Record<Language, Messages> = { th, en };
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: Messages };
const LanguageContext = createContext<LanguageContextValue | null>(null);
const languageListeners = new Set<() => void>();

function subscribeToLanguage(listener: () => void) {
  languageListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    languageListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getStoredLanguage(): Language {
  return window.localStorage.getItem("hpy-language") === "en" ? "en" : "th";
}

function getServerLanguage(): Language {
  return "th";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getStoredLanguage, getServerLanguage);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const setLanguage = useCallback((value: Language) => {
    window.localStorage.setItem("hpy-language", value);
    languageListeners.forEach((listener) => listener());
  }, []);
  const value = useMemo(() => ({ language, setLanguage, t: dictionaries[language] }), [language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  return <div className="language-switch" role="group" aria-label={t.switchLanguage}>
    <button type="button" onClick={() => setLanguage("th")} aria-pressed={language === "th"}>TH</button>
    <span aria-hidden="true">/</span>
    <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"}>EN</button>
  </div>;
}
