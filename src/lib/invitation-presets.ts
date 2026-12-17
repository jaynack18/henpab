import type {
  DressCodeColor,
  InvitationEventType,
  InvitationScheduleItem,
} from "@/lib/types";

export const INVITATION_EVENT_PRESETS: Record<
  InvitationEventType,
  {
    labelTh: string;
    labelEn: string;
    titlePlaceholder: string;
    subtitlePlaceholder: string;
    hostsPlaceholder: string;
    greetingTemplate: string;
    scheduleTemplate: InvitationScheduleItem[];
    dressCodeNote: string;
    dressCodeColors: DressCodeColor[];
  }
> = {
  wedding: {
    labelTh: "งานแต่งงาน",
    labelEn: "Wedding",
    titlePlaceholder: "Ploy & Non",
    subtitlePlaceholder: "A Day to Remember · The Wedding Celebration",
    hostsPlaceholder: "คุณพ่อสมชาย - คุณแม่สมหญิง และ คุณพ่อสมศักดิ์ - คุณแม่สุดา",
    greetingTemplate:
      "มีความยินดีขอเรียนเชิญทุกท่านร่วมเป็นเกียรติและร่วมฉลองเนื่องในวันมงคลสมรสของเราทั้งสองคน",
    scheduleTemplate: [
      { time: "09.09", title: "แห่ขันหมาก", detail: "", icon: "khan-mak" },
      { time: "10.09", title: "พิธีสวมแหวนรับไหว้", detail: "", icon: "rings" },
      { time: "10.30", title: "พิธีบายศรีผูกข้อมือ", detail: "", icon: "bai-sri" },
      { time: "11.30", title: "ร่วมรับประทานอาหาร", detail: "", icon: "dining" },
      { time: "13.00", title: "ฉลองมงคลสมรส", detail: "", icon: "champagne" },
    ],
    dressCodeNote: "ขอเชิญร่วมแต่งกายในโทนสีอบอุ่นตามธีมงาน",
    dressCodeColors: [
      { name: "Ivory", hex: "#F4EFE6" },
      { name: "Champagne", hex: "#D6C5AD" },
      { name: "Sage", hex: "#9CAF9C" },
      { name: "Mocha", hex: "#7A6554" },
    ],
  },
  ordination: {
    labelTh: "งานบวช",
    labelEn: "Ordination",
    titlePlaceholder: "พิธีอุปสมบท นายกิตติพงศ์ (นาคต้น)",
    subtitlePlaceholder: "ขอเชิญร่วมอนุโมทนาบุญในพิธีอุปสมบท",
    hostsPlaceholder: "คุณพ่อสมชาย - คุณแม่สมหญิง พร้อมด้วยญาติพี่น้อง",
    greetingTemplate:
      "ขออาราธนาคุณพระศรีรัตนตรัย และขอเชิญญาติสนิทมิตรสหายร่วมอนุโมทนาบุญในพิธีอุปสมบท",
    scheduleTemplate: [
      { time: "07:00", title: "พิธีปลงผมนาค", detail: "ณ ศาลาการเปรียญ" },
      { time: "08:30", title: "แห่นาครอบอุโบสถและพิธีบรรพชาอุปสมบท", detail: "ณ พระอุโบสถ" },
      { time: "11:00", title: "ถวายภัตตาหารเพลและร่วมรับประทานอาหาร", detail: "ณ ศาลาอเนกประสงค์" },
    ],
    dressCodeNote: "ชุดสุภาพ โทนสีขาว ครีม หรือสีอ่อน",
    dressCodeColors: [
      { name: "Pure White", hex: "#F9F8F4" },
      { name: "Cream", hex: "#EADBC8" },
      { name: "Soft Gold", hex: "#C6B08A" },
    ],
  },
  graduation: {
    labelTh: "รับปริญญา",
    labelEn: "Graduation",
    titlePlaceholder: "Namo's Graduation Day",
    subtitlePlaceholder: "Celebrating a New Chapter Together",
    hostsPlaceholder: "บัณฑิต นโม และครอบครัว",
    greetingTemplate:
      "จบแล้วครับ/ค่ะ! ขอเชิญพี่ ๆ เพื่อน ๆ และคนสำคัญมาถ่ายรูปเก็บความทรงจำและร่วมแสดงความยินดีด้วยกันนะครับ",
    scheduleTemplate: [
      { time: "09:00", title: "ถ่ายภาพรวมกับเพื่อนและครอบครัว", detail: "บริเวณลานหน้าหอประชุม" },
      { time: "12:00", title: "พักรับประทานอาหารกลางวัน", detail: "จุดนัดพบอาคาร 3" },
      { time: "15:00", title: "ถ่ายภาพช่วงเย็นแสงสวย (Golden Hour)", detail: "สวนกลางมหาวิทยาลัย" },
    ],
    dressCodeNote: "แต่งกายสบาย ๆ โทนสีเอิร์ธโทนหรือพาสเทล",
    dressCodeColors: [
      { name: "Sand", hex: "#E6D5C3" },
      { name: "Olive", hex: "#7F8F77" },
      { name: "Espresso", hex: "#4E3E33" },
    ],
  },
  event: {
    labelTh: "วันเกิด / อีเวนต์",
    labelEn: "Birthday / Event",
    titlePlaceholder: "Private Celebration & Gathering",
    subtitlePlaceholder: "Join Us for an Unforgettable Evening",
    hostsPlaceholder: "Hosted by HENPAB STUDIO",
    greetingTemplate:
      "ขอเรียนเชิญทุกท่านมาร่วมเฉลิมฉลอง พูดคุย และเก็บภาพความประทับใจร่วมกันในค่ำคืนสุดพิเศษนี้",
    scheduleTemplate: [
      { time: "18:00", title: "ลงทะเบียน & Welcome Drink", detail: "ถ่ายภาพหน้า Backdrop" },
      { time: "19:00", title: "เปิดงานและรับประทานอาหารค่ำ", detail: "Live Acoustic Band" },
      { time: "21:00", title: "After Party & Photo Booth", detail: "สนุกสนานตลอดคืน" },
    ],
    dressCodeNote: "Smart Casual / Cocktail Attire",
    dressCodeColors: [
      { name: "Charcoal", hex: "#2B2B29" },
      { name: "Champagne", hex: "#D6C5AD" },
      { name: "Burgundy", hex: "#6F2D36" },
    ],
  },
};
