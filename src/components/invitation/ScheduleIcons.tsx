"use client";

import React from "react";
import type { InvitationScheduleItem, ScheduleIconKey } from "@/lib/types";

export const SCHEDULE_ICON_OPTIONS: Array<{
  value: ScheduleIconKey;
  label: string;
}> = [
  { value: "auto", label: "อัตโนมัติ (ตามชื่อกิจกรรม)" },
  { value: "khan-mak", label: "ต้นกล้วย-อ้อย (แห่ขันหมาก)" },
  { value: "rings", label: "แหวนคู่ (สวมแหวน/หมั้น)" },
  { value: "bai-sri", label: "พานบายศรี (ผูกข้อมือ)" },
  { value: "water", label: "หอยสังข์ (รดน้ำสังข์)" },
  { value: "dining", label: "จานช้อนส้อม (รับประทานอาหาร)" },
  { value: "champagne", label: "แก้วแชมเปญ (ฉลองมงคลสมรส)" },
  { value: "monk", label: "ดอกบัว (พิธีสงฆ์ / งานบวช)" },
  { value: "cake", label: "เค้กแต่งงาน (ตัดเค้ก / ปาร์ตี้)" },
  { value: "camera", label: "กล้องถ่ายภาพ (ถ่ายรูป / Backdrop)" },
  { value: "floral", label: "ช่อดอกไม้ (พิธีเปิด / แสดงความยินดี)" },
];

export type ConcreteScheduleIconKey = Exclude<ScheduleIconKey, "auto">;

export function resolveScheduleIcon(
  item: InvitationScheduleItem
): ConcreteScheduleIconKey {
  if (item.icon && item.icon !== "auto") {
    return item.icon;
  }
  const text = `${item.title} ${item.detail || ""}`.toLowerCase();

  if (/(ขันหมาก|สู่ขอ|รับสินสอด|ต้อนรับขบวน|procession|khan mak)/i.test(text)) {
    return "khan-mak";
  }
  if (/(สวมแหวน|หมั้น|แลกแหวน|รับไหว้|ยกน้ำชา|ring|engagement|tea)/i.test(text)) {
    return "rings";
  }
  if (/(บายศรี|ผูกข้อมือ|สู่ขวัญ|bai sri|blessing cord)/i.test(text)) {
    return "bai-sri";
  }
  if (/(หลั่งน้ำ|รดน้ำสังข์|น้ำสังข์|สังข์|water pouring)/i.test(text)) {
    return "water";
  }
  if (/(อาหาร|โต๊ะจีน|บุฟเฟ่ต์|เลี้ยง|dinner|lunch|meal|banquet|dining|food|ภัตตาหาร)/i.test(text)) {
    return "dining";
  }
  if (/(ฉลอง|ปาร์ตี้|แชมเปญ|after party|celebration|party|toast|champagne|cocktail|reception)/i.test(text)) {
    return "champagne";
  }
  if (/(เค้ก|cake)/i.test(text)) {
    return "cake";
  }
  if (/(สงฆ์|พระ|ตักบาตร|อุปสมบท|ปลงผม|บรรพชา|นาค|monk|ordination|temple)/i.test(text)) {
    return "monk";
  }
  if (/(ถ่ายภาพ|รูป|กล้อง|backdrop|photo|golden hour)/i.test(text)) {
    return "camera";
  }
  return "floral";
}

export function formatScheduleTime(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  // Format plain HH:MM or HH.MM into "HH.MM น."
  const match = trimmed.match(/^(\d{1,2})[:.](\d{2})$/);
  if (match) {
    const hh = match[1].padStart(2, "0");
    return `${hh}.${match[2]} น.`;
  }
  return trimmed;
}

export function ScheduleIllustration({
  icon,
  className = "h-16 w-16 sm:h-[76px] sm:w-[76px]",
}: {
  icon: ConcreteScheduleIconKey;
  className?: string;
}) {
  const commonProps = {
    viewBox: "0 0 80 80",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.45,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "khan-mak":
      // Banana tree (left) + Sugarcane stalks (right) tied lightly — Thai Khan Mak motif
      return (
        <svg {...commonProps}>
          {/* Banana trunk & leaves (left) */}
          <path d="M27 68V31" />
          <path d="M31 68V32" />
          <path d="M27 68H31" />
          <path d="M29 31C23 26 17 20 15 14C21 15 26 20 29 27" />
          <path d="M27 34C20 33 13 36 10 41C16 42 22 40 27 36" />
          <path d="M29 29C30 21 33 13 37 10C38 16 35 23 31 30" />
          <path d="M27 32C20 27 15 27 11 30C15 33 21 34 27 33" />
          {/* Sugarcane segmented stalks & long blades (right) */}
          <path d="M47 68V26" />
          <path d="M51 68V26" />
          <path d="M47 68H51" />
          <path d="M47 58H51M47 48H51M47 38H51" />
          <path d="M55 68L57 29" />
          <path d="M59 68L61 30" />
          <path d="M55 68H59" />
          <path d="M56 56H60M56 46H60M56 37H60" />
          {/* Sugarcane fan leaves */}
          <path d="M49 27C44 21 39 16 38 10" />
          <path d="M49 27C49 19 50 12 52 8" />
          <path d="M50 27C55 21 62 17 68 16" />
          <path d="M58 30C54 22 57 14 63 10" />
          <path d="M59 30C63 25 69 24 72 26" />
          <path d="M59 32C64 31 69 33 71 37" />
        </svg>
      );

    case "rings":
      // Two intertwined wedding rings with sparkle rays on top
      return (
        <svg {...commonProps}>
          {/* Left ring */}
          <circle cx="31" cy="45" r="14.5" />
          <circle cx="31" cy="45" r="10.2" />
          {/* Left ring small bezel */}
          <path d="M27.5 31L29 27H33L34.5 31" />
          <path d="M26 24L25 21.5M31 23V20M36 24L37 21.5" />
          {/* Right diamond ring */}
          <circle cx="49" cy="45" r="14.5" />
          <circle cx="49" cy="45" r="10.2" />
          {/* Diamond crown */}
          <polygon points="44.5,27 47,23.5 51,23.5 53.5,27 49,31" />
          <path d="M44.5 27H53.5M47 23.5L49 31L51 23.5" />
          {/* Sparkles above diamond */}
          <path d="M42.5 21L40.5 18.5M49 19.5V16.5M55.5 21L57.5 18.5" />
        </svg>
      );

    case "bai-sri":
      // Traditional Thai Phan Bai-Sri tray with lotus/garland crest
      return (
        <svg {...commonProps}>
          {/* Pedestal tray (Phan) */}
          <path d="M27 68H53" />
          <path d="M31 68C32 63 35 61 36 58" />
          <path d="M49 68C48 63 45 61 44 58" />
          <path d="M23 48C23 55 30 58 40 58C50 58 57 55 57 48Z" />
          <path d="M25 51.5C31 54.5 49 54.5 55 51.5" />
          {/* Stacked ceremonial trays/cloth */}
          <rect x="29" y="38" width="22" height="10" rx="1.5" />
          <path d="M34 38V48M40 38V48M46 38V48" />
          <path d="M29 43H51" />
          {/* Arched Bai-Sri banana-leaf canopy */}
          <path d="M24 48C22 33 29 19 40 12C51 19 58 33 56 48" />
          <path d="M27 47C26 35 32 24 40 18C48 24 54 35 53 47" />
          {/* Top spire & garlands */}
          <path d="M40 12V8" />
          <path d="M35 28L40 22L45 28" />
          <path d="M34 33C36 30 44 30 46 33" />
        </svg>
      );

    case "water":
      // Ceremonial conch shell & falling water blessing drops
      return (
        <svg {...commonProps}>
          {/* Conch shell tilted */}
          <path d="M22 34C26 24 38 19 48 22C55 24 60 30 58 36C56 41 48 44 39 45C31 46 25 49 21 47C18 45 19 39 22 34Z" />
          <path d="M30 24C34 29 37 36 36 44" />
          <path d="M39 21C42 27 44 35 43 43" />
          <path d="M48 23C50 28 51 34 49 40" />
          {/* Water droplets */}
          <path d="M21 53C21 53 18.5 56.5 18.5 58.2C18.5 59.6 19.6 60.7 21 60.7C22.4 60.7 23.5 59.6 23.5 58.2C23.5 56.5 21 53 21 53Z" />
          <path d="M29 58C29 58 26.8 61.2 26.8 62.7C26.8 63.9 27.8 64.9 29 64.9C30.2 64.9 31.2 63.9 31.2 62.7C31.2 61.2 29 58 29 58Z" />
          {/* Ripple bowl */}
          <path d="M38 66C44 68.5 56 68.5 62 66" />
        </svg>
      );

    case "dining":
      // Fork (left) + Plate (center) + Spoon (right)
      return (
        <svg {...commonProps}>
          {/* Fork (left) */}
          <path d="M16 19V30C16 33 18 35 20.5 35C23 35 25 33 25 30V19" />
          <path d="M19 19V29M22 19V29" />
          <path d="M20.5 35V61" />
          {/* Plate (center) */}
          <circle cx="40" cy="40" r="14.5" />
          <circle cx="40" cy="40" r="10.2" />
          {/* Spoon (right) */}
          <ellipse cx="60" cy="27" rx="4.2" ry="7.5" />
          <path d="M60 34.5V61" />
        </svg>
      );

    case "champagne":
      // Two clinking champagne flutes with bubbles & sparkles
      return (
        <svg {...commonProps}>
          {/* Left flute */}
          <path d="M25 22L28.5 41C29 44 31.5 46 34 45.5C36.5 45 38 42.5 37.5 39.5L35 21Z" />
          <path d="M34 45.5L36.5 64" />
          <path d="M31 65L42 63" />
          <path d="M26.5 29H36" />
          {/* Right flute */}
          <path d="M45 21L42.5 39.5C42 42.5 43.5 45 46 45.5C48.5 46 51 44 51.5 41L55 22Z" />
          <path d="M46 45.5L43.5 64" />
          <path d="M38 63L49 65" />
          <path d="M44 29H53.5" />
          {/* Sparkles & bubbles */}
          <path d="M40 16V12M36 17L34 14M44 17L46 14" />
          <circle cx="31.5" cy="34" r="0.8" fill="currentColor" />
          <circle cx="48.5" cy="34" r="0.8" fill="currentColor" />
        </svg>
      );

    case "monk":
      // Lotus blossom & halo — auspicious Thai merit / ordination icon
      return (
        <svg {...commonProps}>
          <path d="M40 20C34 29 33 41 40 50C47 41 46 29 40 20Z" />
          <path d="M40 50C31 46 25 36 27 26C32 29 36 35 37 43" />
          <path d="M40 50C49 46 55 36 53 26C48 29 44 35 43 43" />
          <path d="M37 50C25 49 17 42 16 33C22 35 28 39 32 45" />
          <path d="M43 50C55 49 63 42 64 33C58 35 52 39 48 45" />
          <path d="M24 58C31 61 49 61 56 58" />
          <path d="M40 14V11M31 16L29 13.5M49 16L51 13.5" />
        </svg>
      );

    case "cake":
      // Tiered wedding cake with topper
      return (
        <svg {...commonProps}>
          <path d="M18 62H62" />
          <rect x="22" y="48" width="36" height="14" rx="1.5" />
          <rect x="28" y="35" width="24" height="13" rx="1.5" />
          <rect x="33" y="24" width="14" height="11" rx="1.5" />
          <path d="M22 53C25 56 29 56 32 53C35 56 39 56 42 53C45 56 49 56 52 53C54 55 56 55 58 53" />
          <path d="M28 40C31 42.5 34 42.5 37 40C40 42.5 43 42.5 46 40C48 42 50 42 52 40" />
          {/* Topper heart */}
          <path d="M40 24V19" />
          <path d="M40 18.5C40 18.5 35.5 15.5 35.5 12.8C35.5 11.2 36.8 10 38.2 10C39.1 10 39.7 10.5 40 11.2C40.3 10.5 40.9 10 41.8 10C43.2 10 44.5 11.2 44.5 12.8C44.5 15.5 40 18.5 40 18.5Z" />
        </svg>
      );

    case "camera":
      // Vintage film camera
      return (
        <svg {...commonProps}>
          <rect x="17" y="27" width="46" height="31" rx="4" />
          <path d="M28 27L31 20H49L52 27" />
          <circle cx="40" cy="42.5" r="10" />
          <circle cx="40" cy="42.5" r="5.5" />
          <circle cx="55" cy="33" r="1.5" />
          <path d="M23 27V24H27V27" />
        </svg>
      );

    case "floral":
    default:
      // Delicate olive & blossom sprig
      return (
        <svg {...commonProps}>
          <path d="M40 64C40 50 40 32 40 18" />
          <path d="M40 50C31 48 25 43 22 36C29 36 35 40 40 46" />
          <path d="M40 43C49 41 55 36 58 29C51 29 45 33 40 39" />
          <path d="M40 33C32 30 27 25 25 19C31 19 36 23 40 28" />
          <path d="M40 26C47 24 52 20 54 15C48 15 44 18 40 23" />
          <circle cx="40" cy="14" r="3" />
        </svg>
      );
  }
}
