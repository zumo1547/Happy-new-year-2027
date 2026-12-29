"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";

const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

async function createStoryImage(language: "th" | "en") {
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
  context.font = "600 68px Georgia, serif";
  context.fillText("HAPPY NEW YEAR", STORY_WIDTH / 2, 1240, 950);
  context.fillStyle = "#f0cc83";
  context.font = "600 150px Georgia, serif";
  context.fillText("2027", STORY_WIDTH / 2, 1400);
  context.shadowBlur = 0;
  context.fillStyle = "#fff7e8";
  context.font = "500 38px Anuphan Variable, Tahoma, sans-serif";
  context.fillText(language === "th" ? "ส่งความสุข" : "SONG KHWAM SUK", STORY_WIDTH / 2, 1740);
  context.fillStyle = "rgba(255, 247, 232, .76)";
  context.font = "400 26px Anuphan Variable, Tahoma, sans-serif";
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
    <p className="share-card-eyebrow">{english ? "KEEP THE NEW YEAR MAGIC GOING" : "ส่งต่อความสุขปีใหม่นี้"}</p>
    <h2>{english ? "Share this memory" : "แชร์ความทรงจำนี้"}</h2>
    <p className="share-card-copy">{english ? "Share the card link in chat, or save the fireworks story image." : "ส่งลิงก์การ์ดในแชต หรือบันทึกภาพพลุสำหรับลงสตอรี่"}</p>
    <div className="share-card-buttons">
      <button className="share-primary" type="button" onClick={() => void shareCard()}>{english ? "Share to an app" : "แชร์ไปยังแอปต่าง ๆ"} <span aria-hidden="true">↗</span></button>
      <button type="button" onClick={() => void saveStory()}>{english ? "Save story image" : "บันทึกภาพสตอรี่"}</button>
      <button type="button" onClick={() => void copyLink()}>{english ? "Copy card link" : "คัดลอกลิงก์การ์ด"}</button>
    </div>
    <div className="share-network-links" aria-label={english ? "Share link" : "แชร์ลิงก์"}>
      <button type="button" onClick={() => openShare(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}>Facebook</button>
      <button type="button" onClick={() => openShare(`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`)}>X</button>
      <button type="button" onClick={() => openShare(`https://social-plugins.line.me/lineit/share?url=${encodedUrl}`)}>LINE</button>
    </div>
    <p className="share-card-hint">{english ? "On Instagram, use Share to an app or save the image and add your card link with Instagram’s link sticker." : "ลงสตอรี่ Instagram ได้ด้วยปุ่มแชร์ของอุปกรณ์ หรือบันทึกภาพแล้วเพิ่มลิงก์การ์ดด้วยสติกเกอร์ลิงก์ของ Instagram"}</p>
    {feedback && <p className="share-card-feedback" role="status">{feedback}</p>}
  </section>;
}
