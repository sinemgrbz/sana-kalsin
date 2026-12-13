// Bu dosya tasarım prototipinden üretildi (tools: gen/seed.py). Elle düzenlenebilir.
import type { Book, Page, TemplateKey, PageContent } from '@/domain/types';

export const SAMPLE_BIRTH_DATE = '2026-05-14';

export const samplePages: Page[] = [
 {
  "id": "m1",
  "title": "İlk gülümsemen",
  "date": "2026-06-20",
  "type": "illus",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "m1-0",
    "t": "scene",
    "x": 21,
    "y": 62,
    "w": 300,
    "h": 240,
    "kind": "kucak",
    "bare": true
   },
   {
    "id": "m1-1",
    "t": "hand",
    "x": 0,
    "y": 322,
    "w": 342,
    "text": "İlk gülümsemen",
    "font": "caveat",
    "weight": 700,
    "size": 42,
    "color": "#2B2724",
    "lh": 1.05,
    "align": "center"
   },
   {
    "id": "m1-2",
    "t": "body",
    "x": 0,
    "y": 376,
    "w": 342,
    "text": "20 Haziran 2026 · 1 aylık 6 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "align": "center",
    "bind": "date"
   },
   {
    "id": "m1-3",
    "t": "body",
    "x": 46,
    "y": 410,
    "w": 250,
    "text": "Sabah emzirdikten sonra yüzüme bakıp gülümsedin.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5,
    "align": "center"
   },
   {
    "id": "m1-4",
    "t": "hand",
    "x": 0,
    "y": 482,
    "w": 342,
    "text": "bu sabahı hiç unutma",
    "font": "caveat",
    "weight": 700,
    "size": 24,
    "color": "#D91D3D",
    "lh": 1.05,
    "align": "center"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-06-20T12:00:00.000Z"
 },
 {
  "id": "m7",
  "title": "Gölgede öğle uykusu",
  "date": "2026-08-14",
  "type": "illus",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "m7-0",
    "t": "scene",
    "x": 8,
    "y": 20,
    "w": 210,
    "h": 168,
    "kind": "uyku",
    "bare": true
   },
   {
    "id": "m7-1",
    "t": "hand",
    "x": 204,
    "y": 62,
    "w": 128,
    "text": "Gölgede öğle uykusu",
    "font": "caveat",
    "weight": 700,
    "size": 30,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m7-2",
    "t": "body",
    "x": 24,
    "y": 206,
    "w": 294,
    "text": "Balkonda, perdenin gölgesinde göğsümde uyudun. Ben de kıpırdamadan kitabımı okumaya çalıştım.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "m7-3",
    "t": "hand",
    "x": 24,
    "y": 318,
    "w": 200,
    "text": "sıcak bir ağustos",
    "font": "caveat",
    "weight": 700,
    "size": 25,
    "color": "#D91D3D",
    "lh": 1.05,
    "r": -2
   },
   {
    "id": "m7-4",
    "t": "sticker",
    "x": 250,
    "y": 412,
    "w": 76,
    "h": 60,
    "kind": "sun"
   },
   {
    "id": "m7-5",
    "t": "body",
    "x": 24,
    "y": 490,
    "w": 294,
    "text": "14 Ağustos 2026 · 3 aylık",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-08-14T12:00:00.000Z"
 },
 {
  "id": "m2",
  "title": "Bir pazar günü",
  "date": "2026-10-30",
  "type": "collage",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "m2-0",
    "t": "hand",
    "x": 24,
    "y": 20,
    "w": 300,
    "text": "Bir pazar günü",
    "font": "caveat",
    "weight": 700,
    "size": 38,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m2-1",
    "t": "scene",
    "x": 120,
    "y": 64,
    "w": 214,
    "h": 171,
    "kind": "park",
    "bare": true
   },
   {
    "id": "m2-2",
    "t": "body",
    "x": 24,
    "y": 112,
    "w": 100,
    "text": "Önce parka gittik. Sarı yapraklar senin.",
    "font": "kalam",
    "weight": 300,
    "size": 15,
    "color": "#2B2724",
    "lh": 1.4
   },
   {
    "id": "m2-3",
    "t": "scene",
    "x": 10,
    "y": 236,
    "w": 190,
    "h": 152,
    "kind": "eller",
    "bare": true
   },
   {
    "id": "m2-4",
    "t": "body",
    "x": 206,
    "y": 286,
    "w": 118,
    "text": "Sonra parmağımı hiç bırakmadın.",
    "font": "kalam",
    "weight": 300,
    "size": 15,
    "color": "#2B2724",
    "lh": 1.4
   },
   {
    "id": "m2-5",
    "t": "scene",
    "x": 146,
    "y": 372,
    "w": 190,
    "h": 150,
    "kind": "uyku",
    "bare": true
   },
   {
    "id": "m2-6",
    "t": "body",
    "x": 24,
    "y": 414,
    "w": 116,
    "text": "Eve dönünce göğsümde uyudun.",
    "font": "kalam",
    "weight": 300,
    "size": 15,
    "color": "#2B2724",
    "lh": 1.4
   },
   {
    "id": "m2-7",
    "t": "body",
    "x": 24,
    "y": 506,
    "w": 130,
    "text": "30 Ekim 2026",
    "font": "kalam",
    "weight": 400,
    "size": 13,
    "color": "#6B655E",
    "bind": "day"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-10-30T12:00:00.000Z"
 },
 {
  "id": "n1",
  "title": "Adını duyunca",
  "date": "2026-11-02",
  "type": "note",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "n1-0",
    "t": "body",
    "x": 30,
    "y": 96,
    "w": 230,
    "text": "2 Kasım 2026 · 5 aylık 19 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   },
   {
    "id": "n1-1",
    "t": "body",
    "x": 30,
    "y": 130,
    "w": 282,
    "text": "Adını söyleyince ilk kez başını çevirip bana baktın. Sanki “buradayım” dedin.",
    "font": "kalam",
    "weight": 300,
    "size": 23,
    "color": "#2B2724",
    "lh": 1.55
   },
   {
    "id": "n1-2",
    "t": "hand",
    "x": 30,
    "y": 360,
    "w": 160,
    "text": "— annen",
    "font": "caveat",
    "weight": 700,
    "size": 28,
    "color": "#D91D3D",
    "lh": 1.05
   },
   {
    "id": "n1-3",
    "t": "sticker",
    "x": 262,
    "y": 26,
    "w": 62,
    "h": 50,
    "kind": "flower",
    "r": 6
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-11-02T12:00:00.000Z"
 },
 {
  "id": "m8",
  "title": "Altı aylık oldun!",
  "date": "2026-11-14",
  "type": "mixed",
  "bg": "#FFFFFF",
  "els": [
   {
    "id": "m8-0",
    "t": "num",
    "x": 14,
    "y": 40,
    "w": 190,
    "text": "6",
    "font": "fredoka",
    "weight": 600,
    "size": 240,
    "color": "#D91D3D",
    "bind": "ageMonths"
   },
   {
    "id": "m8-1",
    "t": "scene",
    "x": 146,
    "y": 130,
    "w": 196,
    "h": 157,
    "kind": "bebek",
    "bare": true
   },
   {
    "id": "m8-2",
    "t": "sticker",
    "x": 212,
    "y": 112,
    "w": 64,
    "h": 44,
    "kind": "crown",
    "r": -8
   },
   {
    "id": "m8-3",
    "t": "sticker",
    "x": 294,
    "y": 96,
    "w": 26,
    "h": 26,
    "kind": "star",
    "r": 12
   },
   {
    "id": "m8-4",
    "t": "sticker",
    "x": 168,
    "y": 78,
    "w": 20,
    "h": 20,
    "kind": "star",
    "r": -10
   },
   {
    "id": "m8-5",
    "t": "sticker",
    "x": 308,
    "y": 262,
    "w": 22,
    "h": 22,
    "kind": "star"
   },
   {
    "id": "m8-6",
    "t": "hand",
    "x": 24,
    "y": 316,
    "w": 300,
    "text": "Altı aylık oldun!",
    "font": "caveat",
    "weight": 700,
    "size": 40,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m8-7",
    "t": "body",
    "x": 24,
    "y": 370,
    "w": 290,
    "text": "Pastanın kremasını parmağınla tattın; akşama kadar o parmağı bırakmadın.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "m8-8",
    "t": "body",
    "x": 24,
    "y": 486,
    "w": 300,
    "text": "14 Kasım 2026 · 6 aylık",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-11-14T12:00:00.000Z"
 },
 {
  "id": "m3",
  "title": "İlk kaşık",
  "date": "2026-11-18",
  "type": "illus",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "m3-0",
    "t": "hand",
    "x": 24,
    "y": 28,
    "w": 300,
    "text": "İlk kaşık",
    "font": "caveat",
    "weight": 700,
    "size": 48,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m3-1",
    "t": "scene",
    "x": -12,
    "y": 108,
    "w": 262,
    "h": 210,
    "kind": "mama",
    "bare": true
   },
   {
    "id": "m3-2",
    "t": "hand",
    "x": 236,
    "y": 156,
    "w": 96,
    "text": "önlük kurtarılamadı",
    "font": "caveat",
    "weight": 700,
    "size": 24,
    "color": "#D91D3D",
    "lh": 1.05,
    "r": -6
   },
   {
    "id": "m3-3",
    "t": "body",
    "x": 24,
    "y": 346,
    "w": 294,
    "text": "İlk kaşıkta yüzünü buruşturdun, ikincide ağzını kendin açtın. Önlüğün turuncuya boyandı, ben de.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "m3-4",
    "t": "body",
    "x": 24,
    "y": 476,
    "w": 294,
    "text": "18 Kasım 2026 · 6 aylık 4 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-11-18T12:00:00.000Z"
 },
 {
  "id": "n2",
  "title": "Battaniyenin kenarı",
  "date": "2026-12-05",
  "type": "note",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "n2-0",
    "t": "body",
    "x": 30,
    "y": 44,
    "w": 230,
    "text": "5 Aralık 2026 · 6 aylık 21 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   },
   {
    "id": "n2-1",
    "t": "body",
    "x": 30,
    "y": 80,
    "w": 282,
    "text": "Ağlarken battaniyenin kenarını avucuna verince sakinleşiyorsun. Not aldım, unutmayayım.",
    "font": "kalam",
    "weight": 300,
    "size": 23,
    "color": "#2B2724",
    "lh": 1.55
   },
   {
    "id": "n2-2",
    "t": "hand",
    "x": 30,
    "y": 312,
    "w": 160,
    "text": "— annen",
    "font": "caveat",
    "weight": 700,
    "size": 28,
    "color": "#D91D3D",
    "lh": 1.05
   },
   {
    "id": "n2-3",
    "t": "sticker",
    "x": 258,
    "y": 452,
    "w": 62,
    "h": 50,
    "kind": "cloud",
    "r": 6
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-12-05T12:00:00.000Z"
 },
 {
  "id": "m9",
  "title": "Yağmur, sonra güneş",
  "date": "2026-12-09",
  "type": "free",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "m9-0",
    "t": "hand",
    "x": 24,
    "y": 24,
    "w": 300,
    "text": "Yağmur, sonra güneş",
    "font": "caveat",
    "weight": 700,
    "size": 38,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m9-1",
    "t": "draw",
    "d": "M250 104 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0",
    "color": "#E9A400",
    "sw": 4,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-2",
    "t": "draw",
    "d": "M276 54 L276 66 M276 142 L276 154 M226 104 L238 104 M314 104 L326 104 M241 69 L249 77 M303 131 L311 139 M311 69 L303 77 M249 131 L241 139",
    "color": "#E9A400",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-3",
    "t": "draw",
    "d": "M52 170 C32 170 30 144 52 142 C54 120 88 116 96 136 C108 124 132 130 130 150 C148 152 148 172 130 174 Z",
    "color": "#2F86C9",
    "sw": 3.5,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-4",
    "t": "draw",
    "d": "M62 194 l-6 16 M88 198 l-6 16 M114 194 l-6 16 M140 198 l-6 16",
    "color": "#2F86C9",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-5",
    "t": "draw",
    "d": "M72 254 h150 v150 h-150 Z M147 254 v150 M72 329 h150",
    "color": "#2B2724",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-6",
    "t": "draw",
    "d": "M96 282 q14 -10 28 0 M170 352 q14 -10 28 0",
    "color": "#2B2724",
    "sw": 2,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-7",
    "t": "draw",
    "d": "M262 432 C260 396 264 376 262 352 M298 432 C300 404 296 388 298 372",
    "color": "#4E8A3E",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-8",
    "t": "draw",
    "d": "M252 346 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M288 366 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0",
    "color": "#D91D3D",
    "sw": 3.5,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-9",
    "t": "draw",
    "d": "M276 242 c-10 -14 -30 -4 -20 12 l20 18 l20 -18 c10 -16 -10 -26 -20 -12 Z",
    "color": "#D91D3D",
    "sw": 3.5,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "m9-10",
    "t": "body",
    "x": 24,
    "y": 428,
    "w": 220,
    "text": "Pencereden baktık; ben çizdim, sen kalemi ağzına götürdün.",
    "font": "kalam",
    "weight": 300,
    "size": 16,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "m9-11",
    "t": "body",
    "x": 24,
    "y": 510,
    "w": 220,
    "text": "9 Aralık 2026 · 6 aylık 25 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 13,
    "color": "#6B655E",
    "bind": "date"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-12-09T12:00:00.000Z"
 },
 {
  "id": "m4",
  "title": "Göğsümde uyudun",
  "date": "2026-12-11",
  "type": "illus",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "m4-0",
    "t": "hand",
    "x": 24,
    "y": 26,
    "w": 300,
    "text": "Göğsümde uyudun",
    "font": "caveat",
    "weight": 700,
    "size": 38,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m4-1",
    "t": "body",
    "x": 24,
    "y": 76,
    "w": 294,
    "text": "11 Aralık 2026 · 6 aylık 27 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   },
   {
    "id": "m4-2",
    "t": "body",
    "x": 24,
    "y": 108,
    "w": 262,
    "text": "Diş etin kızarıktı, gece iki kez uyandın. Sabaha karşı göğsümde uyuyakaldın; ben pencerenin aydınlanmasını bekledim.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "m4-3",
    "t": "scene",
    "x": 62,
    "y": 262,
    "w": 290,
    "h": 222,
    "kind": "uyku",
    "bare": true
   },
   {
    "id": "m4-4",
    "t": "hand",
    "x": 24,
    "y": 494,
    "w": 200,
    "text": "nefesini saydım",
    "font": "caveat",
    "weight": 700,
    "size": 26,
    "color": "#D91D3D",
    "lh": 1.05
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-12-11T12:00:00.000Z"
 },
 {
  "id": "m5",
  "title": "Parmağımı bırakmadın",
  "date": "2026-12-12",
  "type": "illus",
  "bg": "#FFFFFF",
  "els": [
   {
    "id": "m5-0",
    "t": "hand",
    "x": 0,
    "y": 52,
    "w": 342,
    "text": "Parmağımı bırakmadın",
    "font": "caveat",
    "weight": 700,
    "size": 36,
    "color": "#2B2724",
    "lh": 1.05,
    "align": "center"
   },
   {
    "id": "m5-1",
    "t": "body",
    "x": 44,
    "y": 112,
    "w": 254,
    "text": "Bugün parmağımı avucuna alıp sımsıkı tuttun. Çekmeye çalıştım, bırakmadın. Ben de hiç bırakmayacağım.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5,
    "align": "center"
   },
   {
    "id": "m5-2",
    "t": "body",
    "x": 0,
    "y": 226,
    "w": 342,
    "text": "12 Aralık 2026 · 6 aylık 28 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "align": "center",
    "bind": "date"
   },
   {
    "id": "m5-3",
    "t": "scene",
    "x": -20,
    "y": 262,
    "w": 382,
    "h": 278,
    "kind": "eller",
    "bare": true
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-12-12T12:00:00.000Z"
 },
 {
  "id": "m6",
  "title": "Sabah güneşi",
  "date": "2026-12-13",
  "type": "photo",
  "bg": "#FFFFFF",
  "els": [
   {
    "id": "m6-0",
    "t": "scene",
    "x": 0,
    "y": 0,
    "w": 342,
    "h": 300,
    "kind": "kucak"
   },
   {
    "id": "m6-1",
    "t": "hand",
    "x": 24,
    "y": 318,
    "w": 226,
    "text": "pencere önü, saat 9",
    "font": "caveat",
    "weight": 700,
    "size": 28,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "m6-2",
    "t": "body",
    "x": 24,
    "y": 364,
    "w": 206,
    "text": "Güneş odaya girince gözlerini kıstın, sonra elini ışığa uzattın.",
    "font": "kalam",
    "weight": 300,
    "size": 16,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "m6-3",
    "t": "sticker",
    "x": 254,
    "y": 308,
    "w": 64,
    "h": 42,
    "kind": "arrow",
    "r": -70
   },
   {
    "id": "m6-4",
    "t": "hand",
    "x": 238,
    "y": 368,
    "w": 92,
    "text": "kahvem soğudu",
    "font": "caveat",
    "weight": 700,
    "size": 23,
    "color": "#D91D3D",
    "lh": 1.05,
    "r": -4
   },
   {
    "id": "m6-5",
    "t": "body",
    "x": 24,
    "y": 492,
    "w": 300,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-12-13T12:00:00.000Z"
 },
 {
  "id": "n3",
  "title": "Ba-ba",
  "date": "2026-12-13",
  "type": "note",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "n3-0",
    "t": "body",
    "x": 30,
    "y": 44,
    "w": 230,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   },
   {
    "id": "n3-1",
    "t": "body",
    "x": 30,
    "y": 80,
    "w": 282,
    "text": "Bu sabah “ba-ba” dedin gibi geldi. Belki tesadüftü; yine de buraya yazıyorum.",
    "font": "kalam",
    "weight": 300,
    "size": 23,
    "color": "#2B2724",
    "lh": 1.55
   },
   {
    "id": "n3-2",
    "t": "hand",
    "x": 150,
    "y": 312,
    "w": 160,
    "text": "— annen",
    "font": "caveat",
    "weight": 700,
    "size": 28,
    "color": "#D91D3D",
    "lh": 1.05
   },
   {
    "id": "n3-3",
    "t": "sticker",
    "x": 22,
    "y": 452,
    "w": 62,
    "h": 50,
    "kind": "sun",
    "r": -8
   }
  ],
  "sample": true,
  "status": "saved",
  "updatedAt": "2026-12-13T12:00:00.000Z"
 }
] as Page[];

export const sampleBooks: Book[] = [
 {
  "id": "b1",
  "title": "Ömer Taha’nın ilk yılı",
  "sub": "Mayıs 2026 – Mayıs 2027",
  "format": "a4",
  "numbers": true,
  "bleed": true,
  "cover": {
   "style": "rakam",
   "color": "cherry",
   "num": "1",
   "scene": "kucak",
   "hand": ""
  },
  "pageIds": [
   "m1",
   "m7",
   "m2",
   "n1",
   "m8",
   "m3",
   "n2",
   "m9",
   "m4",
   "m5",
   "m6",
   "n3"
  ],
  "updatedAt": "2026-12-12T12:00:00.000Z",
  "sample": true
 },
 {
  "id": "b2",
  "title": "İlk dokuz ayımız",
  "sub": "hazırlanıyor",
  "format": "kare",
  "numbers": true,
  "bleed": false,
  "cover": {
   "style": "foto",
   "color": "butter",
   "scene": "kucak",
   "num": "9",
   "hand": ""
  },
  "pageIds": [
   "m1",
   "m7",
   "m2",
   "m8",
   "m3"
  ],
  "updatedAt": "2026-11-20T12:00:00.000Z",
  "sample": true
 },
 {
  "id": "b3",
  "title": "2026 hatıraları",
  "sub": "Bir yılın küçük anları",
  "format": "a5",
  "numbers": true,
  "bleed": true,
  "cover": {
   "style": "rakam",
   "color": "cream",
   "num": "26",
   "scene": "park",
   "hand": ""
  },
  "pageIds": [
   "m1",
   "m7",
   "m2",
   "m8",
   "m3",
   "m9",
   "m4",
   "m5",
   "m6"
  ],
  "updatedAt": "2026-12-10T12:00:00.000Z",
  "sample": true
 },
 {
  "id": "b4",
  "title": "Birlikte büyüyoruz",
  "sub": "Annenle sen",
  "format": "kare",
  "numbers": false,
  "bleed": false,
  "cover": {
   "style": "renk",
   "color": "paper",
   "scene": "eller",
   "num": "",
   "hand": "sımsıkı"
  },
  "pageIds": [
   "m5",
   "m4",
   "m6",
   "m8"
  ],
  "updatedAt": "2026-12-12T12:00:00.000Z",
  "sample": true
 },
 {
  "id": "b5",
  "title": "Küçük ama unutulmaz anlar",
  "sub": "Notlar ve sözcükler",
  "format": "a5",
  "numbers": true,
  "bleed": false,
  "cover": {
   "style": "renk",
   "color": "cherry",
   "scene": "uyku",
   "num": "",
   "hand": "unutmayayım"
  },
  "pageIds": [
   "n1",
   "n2",
   "m9",
   "n3"
  ],
  "updatedAt": "2026-12-13T12:00:00.000Z",
  "sample": true
 }
] as Book[];

export const templateContent: Record<TemplateKey, PageContent> = {
 "portre": {
  "type": "illus",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "t0",
    "t": "scene",
    "x": 21,
    "y": 62,
    "w": 300,
    "h": 240,
    "kind": "kucak",
    "bare": true
   },
   {
    "id": "t1",
    "t": "hand",
    "x": 0,
    "y": 322,
    "w": 342,
    "text": "İlk gülümsemen",
    "font": "caveat",
    "weight": 700,
    "size": 42,
    "color": "#2B2724",
    "lh": 1.05,
    "align": "center"
   },
   {
    "id": "t2",
    "t": "body",
    "x": 0,
    "y": 376,
    "w": 342,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "align": "center",
    "bind": "date"
   },
   {
    "id": "t3",
    "t": "body",
    "x": 46,
    "y": 410,
    "w": 250,
    "text": "Sabah emzirdikten sonra yüzüme bakıp gülümsedin.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5,
    "align": "center"
   },
   {
    "id": "t4",
    "t": "hand",
    "x": 0,
    "y": 482,
    "w": 342,
    "text": "bu sabahı hiç unutma",
    "font": "caveat",
    "weight": 700,
    "size": 24,
    "color": "#D91D3D",
    "lh": 1.05,
    "align": "center"
   }
  ]
 },
 "rakam": {
  "type": "mixed",
  "bg": "#FFFFFF",
  "els": [
   {
    "id": "t0",
    "t": "num",
    "x": 14,
    "y": 40,
    "w": 190,
    "text": "6",
    "font": "fredoka",
    "weight": 600,
    "size": 240,
    "color": "#D91D3D",
    "bind": "ageMonths"
   },
   {
    "id": "t1",
    "t": "scene",
    "x": 146,
    "y": 130,
    "w": 196,
    "h": 157,
    "kind": "bebek",
    "bare": true
   },
   {
    "id": "t2",
    "t": "sticker",
    "x": 212,
    "y": 112,
    "w": 64,
    "h": 44,
    "kind": "crown",
    "r": -8
   },
   {
    "id": "t3",
    "t": "sticker",
    "x": 294,
    "y": 96,
    "w": 26,
    "h": 26,
    "kind": "star",
    "r": 12
   },
   {
    "id": "t4",
    "t": "sticker",
    "x": 168,
    "y": 78,
    "w": 20,
    "h": 20,
    "kind": "star",
    "r": -10
   },
   {
    "id": "t5",
    "t": "sticker",
    "x": 308,
    "y": 262,
    "w": 22,
    "h": 22,
    "kind": "star"
   },
   {
    "id": "t6",
    "t": "hand",
    "x": 24,
    "y": 316,
    "w": 300,
    "text": "Altı aylık oldun!",
    "font": "caveat",
    "weight": 700,
    "size": 40,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "t7",
    "t": "body",
    "x": 24,
    "y": 370,
    "w": 290,
    "text": "Pastanın kremasını parmağınla tattın; akşama kadar o parmağı bırakmadın.",
    "font": "kalam",
    "weight": 300,
    "size": 17,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "t8",
    "t": "body",
    "x": 24,
    "y": 486,
    "w": 300,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ]
 },
 "not": {
  "type": "note",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "t0",
    "t": "body",
    "x": 30,
    "y": 44,
    "w": 230,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   },
   {
    "id": "t1",
    "t": "body",
    "x": 30,
    "y": 80,
    "w": 282,
    "text": "Ağlarken battaniyenin kenarını avucuna verince sakinleşiyorsun. Not aldım, unutmayayım.",
    "font": "kalam",
    "weight": 300,
    "size": 23,
    "color": "#2B2724",
    "lh": 1.55
   },
   {
    "id": "t2",
    "t": "hand",
    "x": 30,
    "y": 312,
    "w": 160,
    "text": "— annen",
    "font": "caveat",
    "weight": 700,
    "size": 28,
    "color": "#D91D3D",
    "lh": 1.05
   },
   {
    "id": "t3",
    "t": "sticker",
    "x": 258,
    "y": 452,
    "w": 62,
    "h": 50,
    "kind": "cloud",
    "r": 6
   }
  ]
 },
 "hikaye": {
  "type": "collage",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "t0",
    "t": "hand",
    "x": 24,
    "y": 20,
    "w": 300,
    "text": "Bir pazar günü",
    "font": "caveat",
    "weight": 700,
    "size": 38,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "t1",
    "t": "scene",
    "x": 120,
    "y": 64,
    "w": 214,
    "h": 171,
    "kind": "park",
    "bare": true
   },
   {
    "id": "t2",
    "t": "body",
    "x": 24,
    "y": 112,
    "w": 100,
    "text": "Önce parka gittik. Sarı yapraklar senin.",
    "font": "kalam",
    "weight": 300,
    "size": 15,
    "color": "#2B2724",
    "lh": 1.4
   },
   {
    "id": "t3",
    "t": "scene",
    "x": 10,
    "y": 236,
    "w": 190,
    "h": 152,
    "kind": "eller",
    "bare": true
   },
   {
    "id": "t4",
    "t": "body",
    "x": 206,
    "y": 286,
    "w": 118,
    "text": "Sonra parmağımı hiç bırakmadın.",
    "font": "kalam",
    "weight": 300,
    "size": 15,
    "color": "#2B2724",
    "lh": 1.4
   },
   {
    "id": "t5",
    "t": "scene",
    "x": 146,
    "y": 372,
    "w": 190,
    "h": 150,
    "kind": "uyku",
    "bare": true
   },
   {
    "id": "t6",
    "t": "body",
    "x": 24,
    "y": 414,
    "w": 116,
    "text": "Eve dönünce göğsümde uyudun.",
    "font": "kalam",
    "weight": 300,
    "size": 15,
    "color": "#2B2724",
    "lh": 1.4
   },
   {
    "id": "t7",
    "t": "body",
    "x": 24,
    "y": 506,
    "w": 130,
    "text": "13 Aralık 2026",
    "font": "kalam",
    "weight": 400,
    "size": 13,
    "color": "#6B655E",
    "bind": "day"
   }
  ]
 },
 "kenarsiz": {
  "type": "photo",
  "bg": "#FFFFFF",
  "els": [
   {
    "id": "t0",
    "t": "scene",
    "x": 0,
    "y": 0,
    "w": 342,
    "h": 300,
    "kind": "kucak"
   },
   {
    "id": "t1",
    "t": "hand",
    "x": 24,
    "y": 318,
    "w": 226,
    "text": "pencere önü, saat 9",
    "font": "caveat",
    "weight": 700,
    "size": 28,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "t2",
    "t": "body",
    "x": 24,
    "y": 364,
    "w": 206,
    "text": "Güneş odaya girince gözlerini kıstın, sonra elini ışığa uzattın.",
    "font": "kalam",
    "weight": 300,
    "size": 16,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "t3",
    "t": "sticker",
    "x": 254,
    "y": 308,
    "w": 64,
    "h": 42,
    "kind": "arrow",
    "r": -70
   },
   {
    "id": "t4",
    "t": "hand",
    "x": 238,
    "y": 368,
    "w": 92,
    "text": "kahvem soğudu",
    "font": "caveat",
    "weight": 700,
    "size": 23,
    "color": "#D91D3D",
    "lh": 1.05,
    "r": -4
   },
   {
    "id": "t5",
    "t": "body",
    "x": 24,
    "y": 492,
    "w": 300,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ]
 },
 "serbest": {
  "type": "free",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "t0",
    "t": "hand",
    "x": 24,
    "y": 24,
    "w": 300,
    "text": "Yağmur, sonra güneş",
    "font": "caveat",
    "weight": 700,
    "size": 38,
    "color": "#2B2724",
    "lh": 1.05
   },
   {
    "id": "t1",
    "t": "draw",
    "d": "M250 104 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0",
    "color": "#E9A400",
    "sw": 4,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t2",
    "t": "draw",
    "d": "M276 54 L276 66 M276 142 L276 154 M226 104 L238 104 M314 104 L326 104 M241 69 L249 77 M303 131 L311 139 M311 69 L303 77 M249 131 L241 139",
    "color": "#E9A400",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t3",
    "t": "draw",
    "d": "M52 170 C32 170 30 144 52 142 C54 120 88 116 96 136 C108 124 132 130 130 150 C148 152 148 172 130 174 Z",
    "color": "#2F86C9",
    "sw": 3.5,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t4",
    "t": "draw",
    "d": "M62 194 l-6 16 M88 198 l-6 16 M114 194 l-6 16 M140 198 l-6 16",
    "color": "#2F86C9",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t5",
    "t": "draw",
    "d": "M72 254 h150 v150 h-150 Z M147 254 v150 M72 329 h150",
    "color": "#2B2724",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t6",
    "t": "draw",
    "d": "M96 282 q14 -10 28 0 M170 352 q14 -10 28 0",
    "color": "#2B2724",
    "sw": 2,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t7",
    "t": "draw",
    "d": "M262 432 C260 396 264 376 262 352 M298 432 C300 404 296 388 298 372",
    "color": "#4E8A3E",
    "sw": 3,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t8",
    "t": "draw",
    "d": "M252 346 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M288 366 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0",
    "color": "#D91D3D",
    "sw": 3.5,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t9",
    "t": "draw",
    "d": "M276 242 c-10 -14 -30 -4 -20 12 l20 18 l20 -18 c10 -16 -10 -26 -20 -12 Z",
    "color": "#D91D3D",
    "sw": 3.5,
    "x": 0,
    "y": 0,
    "w": 342
   },
   {
    "id": "t10",
    "t": "body",
    "x": 24,
    "y": 428,
    "w": 220,
    "text": "Pencereden baktık; ben çizdim, sen kalemi ağzına götürdün.",
    "font": "kalam",
    "weight": 300,
    "size": 16,
    "color": "#2B2724",
    "lh": 1.5
   },
   {
    "id": "t11",
    "t": "body",
    "x": 24,
    "y": 510,
    "w": 220,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 13,
    "color": "#6B655E",
    "bind": "date"
   }
  ]
 },
 "blank": {
  "type": "blank",
  "bg": "#FFFDF9",
  "els": [
   {
    "id": "t0",
    "t": "body",
    "x": 24,
    "y": 24,
    "w": 294,
    "text": "13 Aralık 2026 · 6 aylık 29 günlük",
    "font": "kalam",
    "weight": 400,
    "size": 14,
    "color": "#6B655E",
    "bind": "date"
   }
  ]
 }
} as Record<TemplateKey, PageContent>;
