import { img } from "./images";

/**
 * BiggyBone price list: one place for every boarding rate, the dog size guide,
 * what's included, admission requirements and booking terms.
 * All prices are naira per pet, per 24 hours.
 */

export type Species = "dog" | "cat" | "rabbit" | "hamster";
export type Food = "ours" | "own";

export const speciesInfo: Record<Species, { label: string; plural: string; image: string; capacity: number | null }> = {
  // capacity = how many of this species can stay per night. null = no automatic limit
  // (staff confirm every booking anyway). Set a number to block overbooking.
  dog: { label: "Dog", plural: "Dogs", image: img.goldenRetriever, capacity: null },
  cat: { label: "Cat", plural: "Cats", image: img.catGreenEyes, capacity: null },
  rabbit: { label: "Rabbit", plural: "Rabbits", image: img.rabbitLop, capacity: null },
  hamster: { label: "Hamster", plural: "Hamsters", image: img.hamster, capacity: null },
};
export const speciesList = Object.keys(speciesInfo) as Species[];

export type RateClass = {
  id: string;
  species: Species;
  name: string;
  detail?: string;
  ours: number; // with our food / supplies
  own: number; // with the owner's food / supplies
};

export const rates: RateClass[] = [
  { id: "dog-puppy", species: "dog", name: "Puppy", detail: "Below 10 kg", ours: 7000, own: 5500 },
  { id: "dog-small", species: "dog", name: "Small dog", detail: "Up to 10 kg", ours: 7000, own: 5500 },
  { id: "dog-medium", species: "dog", name: "Medium dog", detail: "10.1 – 25 kg", ours: 9000, own: 7500 },
  { id: "dog-large", species: "dog", name: "Large dog", detail: "25.1 – 40 kg", ours: 12000, own: 10000 },
  { id: "dog-xl", species: "dog", name: "XL dog", detail: "Above 40 kg", ours: 15000, own: 13000 },
  { id: "cat", species: "cat", name: "Cat", ours: 6000, own: 4500 },
  { id: "cat-large", species: "cat", name: "Large cat", ours: 7000, own: 5500 },
  { id: "rabbit", species: "rabbit", name: "Rabbit", ours: 4000, own: 3000 },
  { id: "rabbit-large", species: "rabbit", name: "Large rabbit", ours: 5000, own: 4000 },
  { id: "hamster", species: "hamster", name: "Hamster", ours: 2500, own: 2000 },
];

export const getRate = (id: string) => rates.find((r) => r.id === id);
export const lowestRate = Math.min(...rates.map((r) => r.own));
export const lowestRateFor = (s: Species) => Math.min(...rates.filter((r) => r.species === s).map((r) => r.own));

export const foodLabel: Record<Food, string> = { ours: "With our food", own: "With your own food" };
export const foodShort: Record<Food, string> = { ours: "our food", own: "own food" };

export const DEPOSIT_RATE = 0.7;
/** New clients get LONG_STAY_DISCOUNT off stays longer than LONG_STAY_NIGHTS nights. */
export const LONG_STAY_NIGHTS = 7;
export const LONG_STAY_DISCOUNT = 0.05;
export const MAX_PETS = 10;

/** Requested at booking, priced separately by staff. */
export const extras = [
  { id: "pickup", name: "Pick up & drop off", note: "Charged by location" },
  { id: "grooming", name: "Grooming before pickup", note: "Quoted separately" },
  { id: "training", name: "Training sessions", note: "Quoted separately" },
  { id: "health-check", name: "Health check", note: "Quoted separately" },
  { id: "special-diet", name: "Special diet", note: "Quoted separately" },
  { id: "medication", name: "Medication handling", note: "If special handling is needed" },
];
export const extraName = (id: string) => extras.find((e) => e.id === id)?.name ?? id;

export type PetLine = { rateId: string; count: number };

/** "2 × Medium dog, 1 × Cat" */
export const describeLines = (lines: PetLine[]) =>
  lines
    .map((l) => ({ ...l, r: getRate(l.rateId) }))
    .filter((l) => l.r)
    .map((l) => `${l.count} × ${l.r!.name}`)
    .join(", ");

export const speciesOfLines = (lines: PetLine[]): Species | "mixed" => {
  const set = new Set(lines.map((l) => getRate(l.rateId)?.species).filter(Boolean));
  return set.size === 1 ? ([...set][0] as Species) : "mixed";
};

export const sizeGuide = [
  { name: "Small", weight: "Up to 10 kg", breeds: "Chihuahua, Shih Tzu, Pomeranian, Toy Poodle", image: img.chihuahua },
  { name: "Medium", weight: "10.1 – 25 kg", breeds: "Beagle, Cocker Spaniel, French Bulldog, small Lhasa Apso", image: img.beagle },
  { name: "Large", weight: "25.1 – 40 kg", breeds: "Labrador, Golden Retriever, German Shepherd, Rottweiler", image: img.labrador },
  { name: "XL", weight: "Above 40 kg", breeds: "Great Dane, Caucasian Shepherd, English Mastiff, very large Cane Corso", image: img.rottweiler },
];

export const included = [
  "Clean and secure accommodation",
  "Scheduled feeding (where applicable)",
  "Fresh drinking water",
  "Daily cleaning and hygiene",
  "General welfare and behaviour monitoring",
  "Regular photo/video updates to owners",
  "Supervised exercise and playtime for dogs where appropriate",
];

export const admission = [
  "Dogs and cats must have appropriate, up-to-date vaccination records.",
  "Tick and flea prevention must be current.",
  "Sick or potentially infectious animals can't enter communal boarding.",
  "Owners must disclose medical conditions, medications and behavioural concerns.",
  "Cats, dogs, rabbits and hamsters stay in species-appropriate, separate accommodation.",
];

export const terms = [
  { label: "Booking deposit", value: "70% upfront" },
  { label: "Balance", value: "Before or at check-in" },
  { label: "Extended stay", value: "5% discount after 7 nights (new clients only)" },
  { label: "Holiday season", value: "Rates may increase by 10–15%" },
  { label: "Late collection", value: "Additional daily charge" },
  { label: "Medication", value: "Charged separately if special handling is required" },
  { label: "Special diet", value: "Quoted separately" },
  { label: "Transport", value: "Charged according to location" },
];

export const whyChoose = [
  { title: "Safe & secure", sub: "environment" },
  { title: "Professional", sub: "care" },
  { title: "24/7", sub: "supervision" },
  { title: "Clean & hygienic", sub: "facility" },
  { title: "Regular updates", sub: "on your pet" },
  { title: "Lots of love", sub: "always" },
];
