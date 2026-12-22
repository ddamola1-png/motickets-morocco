import moment from "moment";
import { currencies } from "../constant";



export const formatMAD = (amount: number | string, decimals = 2) => {
  const n = typeof amount === "number" ? amount : parseFloat(amount) || 0;
  return `${n.toFixed(decimals)} MAD`;
};

export const getTags = (tags: string) => {
  return tags.split(", ");
};

// The database cannot store most characters outside basic Latin (emoji, symbols such
// as hearts, bold-style letters) and turns them into "?". Writing them as HTML
// character codes keeps them intact, and the page shows them correctly. Accented
// letters (Latin-1) are left as they are. Also removes the <font> wrappers that
// Google Translate adds to the editor when the page is being translated.
export const cleanDescription = (html: string) => {
  return (html || "")
    .replace(/<\/?font[^>]*>/gi, "")
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u0100-\uFFFF]/g, (ch) => {
      const code =
        ch.length === 2
          ? (ch.charCodeAt(0) - 0xd800) * 0x400 +
            (ch.charCodeAt(1) - 0xdc00) +
            0x10000
          : ch.charCodeAt(0);
      return `&#x${code.toString(16).toUpperCase()};`;
    });
};

// Titles, venues and ticket names are stored with "&" written as "&amp;" (the live
// server rejects a raw "&" in a form field). Encode on the way out, decode on display.
export const encodeAmp = (value: any) =>
  String(value === undefined || value === null ? "" : value).replace(/&/g, "&amp;");

export const decodeEntities = (value: any) => {
  if (typeof value !== "string" || value.indexOf("&") === -1) return value;
  return value.replace(
    /&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
    (match: string, entity: string) => {
      const e = entity.toLowerCase();
      if (e === "amp") return "&";
      if (e === "lt") return "<";
      if (e === "gt") return ">";
      if (e === "quot") return '"';
      if (e === "apos") return "'";
      if (e === "nbsp") return " ";
      const code = e.charAt(1) === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (!isFinite(code) || code <= 0 || code > 0x10ffff) return match;
      if (code > 0xffff) {
        const c = code - 0x10000;
        return String.fromCharCode(0xd800 + (c >> 10), 0xdc00 + (c & 0x3ff));
      }
      return String.fromCharCode(code);
    }
  );
};

// Decodes the text fields of one event (title, venue, ticket names).
export const decodeEvent = (event: any) => {
  if (!event || typeof event !== "object") return event;
  const out: any = { ...event };
  if (typeof out.title === "string") out.title = decodeEntities(out.title);
  if (typeof out.venue === "string") out.venue = decodeEntities(out.venue);
  if (Array.isArray(out.ticketCategories)) {
    out.ticketCategories = out.ticketCategories.map((c: any) =>
      c && typeof c.name === "string" ? { ...c, name: decodeEntities(c.name) } : c
    );
  }
  return out;
};

// Decodes every event in an API reply of the form { data: [...] } or { data: {...} }.
export const decodeEventsResponse = (res: any) => {
  if (!res || typeof res !== "object") return res;
  const d = res.data;
  if (Array.isArray(d)) {
    return { ...res, data: d.map((item: any) => decodeEvent(item)) };
  }
  if (d && typeof d === "object" && "title" in d) {
    return { ...res, data: decodeEvent(d) };
  }
  return res;
};

const eventMoment = (date: any, time: any) => {
  if (!date) return NaN;
  const t = String(time || "00:00").slice(0, 5);
  return new Date(`${String(date).slice(0, 10)}T${t}:00`).getTime();
};

// Events that are still to come (or running) first, soonest first; events that have
// ended after them, most recent first.
export const sortEventsByDate = (events: any[]) => {
  if (!Array.isArray(events)) return events;
  const now = Date.now();
  const startOf = (e: any) => eventMoment(e?.from_date, e?.from_time);
  const endOf = (e: any) => {
    const start = startOf(e);
    const end = eventMoment(e?.to_date || e?.from_date, e?.to_time || "23:59");
    return isNaN(end) ? start : Math.max(start, end);
  };
  const key = (e: any) => (isNaN(startOf(e)) ? Number.MAX_SAFE_INTEGER : startOf(e));
  const upcoming = events.filter((e) => !(endOf(e) < now));
  const ended = events.filter((e) => endOf(e) < now);
  upcoming.sort((a, b) => key(a) - key(b));
  ended.sort((a, b) => key(b) - key(a));
  return [...upcoming, ...ended];
};

// Picture addresses of an event, in order. Used so a broken first picture does not
// hide the working ones behind it.
export const eventImageUrls = (imgs: any[] | undefined, base: string) =>
  (imgs || []).filter((i) => i && i.img).map((i) => `${base}${i.img}`);

// onError handler for plain <img> tags: try the next picture, then the placeholder.
export const nextImageOnError = (
  e: { currentTarget: HTMLImageElement },
  urls: string[],
  placeholder: string
) => {
  const el = e.currentTarget;
  const next = Number(el.dataset.try || "0") + 1;
  if (next < urls.length) {
    el.dataset.try = String(next);
    el.src = urls[next];
  } else {
    el.onerror = null;
    el.src = placeholder;
  }
};

export const convertHTMLCode = (description: string) => {
  return <div dangerouslySetInnerHTML={{ __html: description }} />;
};

export const getCurrency = (data: any) => {
  const findCurrency =
    data && currencies.find((item) => item.name === data?.currency)?.value;
  const currency = findCurrency ? findCurrency : "MAD";
  return currency;
};
export const getCurrencyCode = (data: any) => {
  const findCurrency =
    data && currencies.find((item) => item.name === data?.currency)?.name;
  const currency = findCurrency ? findCurrency : "MAD";
  return currency;
};


export const getCurrencyName = (data: any) => {
  const findCurrency =
    data && currencies.find((item) => item.name === data?.currency)?.name;
  const currency = findCurrency ? findCurrency : "MAD";
  return currency;
};

type Props = {
  ticketCategories: Array<any>;
  currency: string;
};

export const PriceSelection = ({ ticketCategories, currency }: Props) => {
  const prices = ticketCategories.map((category) => category.price);
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  return (
    <span>
      {" "}
      {}
      {lowestPrice === highestPrice
        ? `${lowestPrice} ${currency}`
        : `${lowestPrice} - ${highestPrice} ${currency}`}
    </span>
  );
};

// Display-only French labels for event categories. The stored value stays unchanged.
const CATEGORY_LABELS_FR: { [key: string]: string } = {
  festival: "Festival",
  conference: "Conférence",
  seminar: "Séminaire",
  "executive meeting": "Réunion exécutive",
  webinar: "Webinaire",
  "comedy and standup": "Comédie et stand-up",
  "musical show": "Spectacle musical",
  "trade fair": "Foire commerciale",
  "charity events/fundraisers": "Événements caritatifs / Collectes de fonds",
  "club nights and bars": "Soirées en club et bars",
  "club and bars": "Soirées en club et bars",
  concerts: "Concerts",
  concert: "Concert",
  "cultural events": "Événements culturels",
  "trade show": "Salon professionnel",
  "film screenings": "Projections de films",
  "galas/dinners": "Galas / Dîners",
  gigs: "Concerts (ou petits spectacles)",
  "sports events": "Événements sportifs",
  "theatre/performing arts": "Théâtre / Arts du spectacle",
  workshops: "Ateliers",
  others: "Autres",
};

export const categoryLabel = (category?: string | null) => {
  if (!category) return "";
  return CATEGORY_LABELS_FR[category.trim().toLowerCase()] || category;
};


// Booking fee charged to the buyer on top of the ticket price.
// Default is 10 %; it can be changed with REACT_APP_BOOKING_FEE_PERCENT in Netlify.
// Free tickets never carry a fee.
export const BOOKING_FEE_PERCENT = Number(
  process.env.REACT_APP_BOOKING_FEE_PERCENT || 10
);

export const bookingFeePerTicket = (price: number | string): number => {
  const p = Number(price) || 0;
  if (p <= 0) return 0;
  return Math.round(p * BOOKING_FEE_PERCENT) / 100;
};

// Maximum tickets one buyer can take per ticket category
export const MAX_TICKETS_PER_PERSON = 10;

// Build and download an .ics calendar file for an event
export const downloadEventCalendar = (event: any) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
      d.getHours()
    )}${pad(d.getMinutes())}00`;
  const formats = ["YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD HH:mm", "YYYY-MM-DD hh:mm A"];
  const start = moment(`${event.from_date} ${event.from_time || "00:00:00"}`, formats).toDate();
  const endDate = event.to_date || event.from_date;
  let end = moment(`${endDate} ${event.to_time || event.from_time || "00:00:00"}`, formats).toDate();
  if (isNaN(end.getTime()) || end <= start) end = new Date(start.getTime() + 3 * 3600 * 1000);
  const esc = (t: string) => String(t || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MoTickets//FR",
    "BEGIN:VEVENT",
    `UID:${event.sn}@motickets`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(event.title)}`,
    `LOCATION:${esc(event.venue)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(event.slug || "evenement")}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const directionsUrl = (venue: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue || "")}`;

// Shrinks big pictures in the browser before upload (max 1600px, JPEG) so event
// images are light to download. GIFs and already small files are left untouched.
export const compressImage = async (
  file: File,
  maxDim = 1600,
  quality = 0.85
): Promise<File> => {
  try {
    if (
      !file.type.startsWith("image/") ||
      file.type === "image/gif" ||
      file.type === "image/svg+xml"
    ) {
      return file;
    }
    const url = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    URL.revokeObjectURL(url);
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    if (scale === 1 && file.size < 600 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {
      type: "image/jpeg",
      lastModified: file.lastModified,
    });
  } catch (e) {
    return file;
  }
};
