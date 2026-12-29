"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";

const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

async function createStoryImage(language: "th" | "en") {
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('500 68px "Maitree"'),
    document.fonts.load('500 38px "Anuphan Variable"'),
  ]);
  const image = new Image();
  image.src = "/new-year-fireworks.png";
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");

  const scale = Math.max(STORY_WIDTH / image.naturalWidth, STORY_HEIGHT / image.naturalHeight);
  const imageWidth = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;
  context.drawImage(image, (STORY_WIDTH - imageWidth) / 2, (STORY_HEIGHT - imageHeight) / 2, imageWidth, imageHeight);

  const shade = context.createLinearGradient(0, 0, 0, STORY_HEIGHT);
  shade.addColorStop(0, "rgba(5, 12, 34, .24)");
  shade.addColorStop(.45, "rgba(5, 12, 34, .06)");
  shade.addColorStop(1, "rgba(5, 12, 34, .72)");
  context.fillStyle = shade;
  context.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.shadowColor = "rgba(5, 10, 29, .55)";
  context.shadowBlur = 30;
  context.fillStyle = "#fff7e8";
  context.font = '500 68px "Maitree", Georgia, serif';
  context.fillText("HAPPY NEW YEAR", STORY_WIDTH / 2, 1240, 950);
  context.fillStyle = "#f0cc83";
  context.font = '500 150px "Maitree", Georgia, serif';
  context.fillText("2027", STORY_WIDTH / 2, 1400);
  context.shadowBlur = 0;
  context.fillStyle = "#fff7e8";
  context.font = '500 38px "Anuphan Variable", Tahoma, sans-serif';
  context.fillText(language === "th" ? "ส่งความสุข" : "SONG KHWAM SUK", STORY_WIDTH / 2, 1740);
  context.fillStyle = "rgba(255, 247, 232, .76)";
  context.font = '400 26px "Anuphan Variable", Tahoma, sans-serif';
  context.fillText("happy-new-year-2027-vert.vercel.app", STORY_WIDTH / 2, 1790);

  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not export the story image")), "image/png"));
  return new File([blob], "song-khwam-suk-2027-story.png", { type: "image/png" });
}

function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ShareCardActions() {
  const { language } = useLanguage();
  const [feedback, setFeedback] = useState("");
  const english = language === "en";
  const shareText = english ? "A New Year memory is waiting for you 💌" : "มีความทรงจำปีใหม่แสนพิเศษส่งถึงคุณ 💌";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setFeedback(english ? "Card link copied" : "คัดลอกลิงก์การ์ดแล้ว");
    } catch {
      setFeedback(english ? "Copy failed. Use your browser’s share button." : "คัดลอกไม่สำเร็จ ลองใช้ปุ่มแชร์ของอุปกรณ์นะ");
    }
  }

  async function saveStory() {
    try {
      const file = await createStoryImage(language);
      downloadFile(file);
      setFeedback(english ? "Story image saved" : "บันทึกภาพสตอรี่แล้ว");
    } catch {
      setFeedback(english ? "Could not create the story image" : "สร้างภาพสตอรี่ไม่สำเร็จ");
    }
  }

  async function shareCard() {
    const title = english ? "Song Khwam Suk 2027" : "ส่งความสุข 2027";
    try {
      const file = await createStoryImage(language);
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ title, text: shareText, url: window.location.href, files: [file] });
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
          await navigator.share({ title, text: shareText, url: window.location.href });
        }
      } else if (navigator.share) {
        await navigator.share({ title, text: shareText, url: window.location.href });
      } else {
        downloadFile(file);
        await navigator.clipboard.writeText(window.location.href);
        setFeedback(english ? "Story image saved and card link copied" : "บันทึกภาพสตอรี่และคัดลอกลิงก์แล้ว");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setFeedback(english ? "Could not open the share menu" : "เปิดเมนูแชร์ไม่สำเร็จ");
    }
  }

  function openShare(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const currentUrl = typeof window === "undefined" ? "" : window.location.href;
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedText = encodeURIComponent(shareText);

  return <section className="share-card-actions" aria-label={english ? "Share this greeting" : "แชร์การ์ดอวยพรนี้"}>
    <button className="share-memory-button" type="button" onClick={() => void shareCard()}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
      {english ? "Share this little memory" : "แชร์ความทรงจำเล็ก ๆ นี้"}
    </button>
    <div className="share-icon-row" aria-label={english ? "More sharing options" : "ตัวเลือกแชร์เพิ่มเติม"}>
      <button className="share-icon-button" type="button" onClick={() => void saveStory()} aria-label={english ? "Save Instagram story image" : "บันทึกภาพสำหรับ Instagram Story"} title={english ? "Save story image" : "บันทึกภาพสตอรี่"}><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="share-icon-dot" cx="17.5" cy="6.5" r=".8"/></svg></button>
      <button className="share-icon-button share-facebook" type="button" onClick={() => openShare(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)} aria-label="Facebook" title="Facebook">f</button>
      <button className="share-icon-button share-x" type="button" onClick={() => openShare(`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`)} aria-label="X" title="X">𝕏</button>
      <button className="share-icon-button share-line" type="button" onClick={() => openShare(`https://social-plugins.line.me/lineit/share?url=${encodedUrl}`)} aria-label="LINE" title="LINE">LINE</button>
      <button className="share-icon-button" type="button" onClick={() => void copyLink()} aria-label={english ? "Copy card link" : "คัดลอกลิงก์การ์ด"} title={english ? "Copy link" : "คัดลอกลิงก์"}><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/></svg></button>
    </div>
    <p className="share-card-hint">{english ? "Save the story image, then add your card link with Instagram’s link sticker." : "บันทึกภาพสตอรี่ แล้วเพิ่มลิงก์การ์ดด้วยสติกเกอร์ลิงก์ของ Instagram"}</p>
    {feedback && <p className="share-card-feedback" role="status">{feedback}</p>}
  </section>;
}
