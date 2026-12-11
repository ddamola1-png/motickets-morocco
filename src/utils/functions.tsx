import { currencies } from "../constant";



export const formatMAD = (amount: number | string, decimals = 2) => {
  const n = typeof amount === "number" ? amount : parseFloat(amount) || 0;
  return `${n.toFixed(decimals)} MAD`;
};

export const getTags = (tags: string) => {
  return tags.split(", ");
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
