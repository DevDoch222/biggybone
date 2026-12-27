import { img } from "./images";
import { included, lowestRate, rates } from "./rates";

export const site = {
  name: "BiggyBone PetHub",
  short: "BiggyBone",
  tagline: "Love. Care. Trust.",
  phone: "+234 806 192 5811",
  phoneHref: "tel:+2348061925811",
  whatsapp: "2348061925811", // international format, no "+", used for wa.me links
  email: "uteredavid4@gmail.com",
  address: "152, Aladelola Street, Ikosi-Ketu, Lagos State",
  hours: [
    { day: "Mon – Fri", time: "7:00am – 8:00pm" },
    { day: "Saturday", time: "8:00am – 6:00pm" },
    { day: "Sunday", time: "9:00am – 5:00pm" },
  ],
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/shop", label: "Shop" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export type IconKey = "home" | "scissors" | "health" | "bowl" | "graduation" | "heart" | "car";

export type Service = {
  slug: string;
  title: string;
  label: string; // short lowercase label like the reference category cards
  tagline: string;
  icon: IconKey;
  image: string;
  priceFrom: number | null; // null = priced on request
  unit: string;
  summary: string;
  description: string;
  features: string[];
  schedule: { time: string; activity: string }[];
};

export const services: Service[] = [
  {
    slug: "pet-boarding",
    title: "Pet Boarding",
    label: "pet boarding",
    tagline: "Safe & comfortable stay",
    icon: "home",
    image: img.cozyBed,
    priceFrom: lowestRate,
    unit: "day",
    summary:
      "A safe, loving home away from home for dogs, cats, rabbits and hamsters, with 24/7 supervision and regular photo/video updates.",
    description:
      "Going away shouldn't mean worrying. Every guest gets clean, secure, species-appropriate accommodation, scheduled feeding, fresh water and a team keeping an eye on them around the clock. Prices are per pet, per 24 hours, and you pay less when you bring your pet's own food.",
    features: included.slice(0, 6),
    schedule: [
      { time: "7:00am", activity: "Morning check, potty break & breakfast" },
      { time: "9:00am", activity: "Supervised exercise & play (dogs)" },
      { time: "12:00pm", activity: "Fresh water, rest & quiet time" },
      { time: "3:00pm", activity: "Cleaning, hygiene & welfare check" },
      { time: "6:00pm", activity: "Dinner & evening wind-down" },
      { time: "Night", activity: "Settled in, supervised 24/7" },
    ],
  },
  {
    slug: "grooming",
    title: "Grooming",
    label: "grooming",
    tagline: "Clean, fresh & stylish",
    icon: "scissors",
    image: img.groomingHands,
    priceFrom: null,
    unit: "session",
    summary: "Baths, brushing, nail trims and tidy-ups, so your pet goes home clean, fresh and looking their best.",
    description:
      "Book a grooming session on its own or add one to the end of a stay. We take it slow and gentle, and we'll tell you about anything we notice on their skin, coat or nails along the way.",
    features: [
      "Bath & blow-dry",
      "Brushing & de-shedding",
      "Nail trimming",
      "Ear cleaning",
      "Coat tidy-up",
      "Add it to the end of any stay",
    ],
    schedule: [
      { time: "Step 1", activity: "Coat & skin check" },
      { time: "Step 2", activity: "Warm bath" },
      { time: "Step 3", activity: "Gentle dry" },
      { time: "Step 4", activity: "Brush & tidy" },
      { time: "Step 5", activity: "Nails & ears" },
      { time: "Step 6", activity: "Fresh & ready for home" },
    ],
  },
  {
    slug: "health-care",
    title: "Health Care",
    label: "health care",
    tagline: "Wellness, checkups & treatments",
    icon: "health",
    image: img.vetWithCat,
    priceFrom: null,
    unit: "visit",
    summary: "Wellness checks, daily welfare monitoring and medication given exactly as prescribed.",
    description:
      "Every guest is checked on arrival and watched closely throughout their stay. We give medication as prescribed, keep an eye on appetite and behaviour, and get a vet involved quickly if anything seems off, keeping you informed at every step.",
    features: [
      "Health check on arrival",
      "Daily welfare & behaviour monitoring",
      "Medication given as prescribed",
      "Tick & flea checks",
      "Vet visit when needed",
      "You're kept informed",
    ],
    schedule: [
      { time: "Arrival", activity: "Health, coat & vaccination record check" },
      { time: "Daily", activity: "Appetite, energy & behaviour monitoring" },
      { time: "As prescribed", activity: "Medication & treatments" },
      { time: "If needed", activity: "Vet visit, with you informed first" },
      { time: "Pickup", activity: "Health notes handed over" },
    ],
  },
  {
    slug: "nutrition",
    title: "Nutrition",
    label: "nutrition",
    tagline: "Quality food & diet advice",
    icon: "bowl",
    image: img.goldenPuppy,
    priceFrom: null,
    unit: "",
    summary: "Quality food and feeding plans that match home, or bring your pet's own food and pay less.",
    description:
      "Happy tummies make happy stays. Choose our quality food and supplies, or bring your pet's own and save on every night. We follow your feeding schedule, cater for special diets and are always happy to give diet advice.",
    features: [
      "Quality food included (our-food rate)",
      "Bring your own food and save",
      "Feeding schedules that match home",
      "Special diets on request",
      "Fresh water at all times",
      "Diet advice for your pet",
    ],
    schedule: [
      { time: "Booking", activity: "Choose our food or your own" },
      { time: "Check-in", activity: "Share feeding times & portions" },
      { time: "Daily", activity: "Scheduled meals, fresh water" },
      { time: "Pickup", activity: "Appetite notes & diet tips" },
    ],
  },
  {
    slug: "training",
    title: "Training",
    label: "training",
    tagline: "Obedience & behaviour support",
    icon: "graduation",
    image: img.puppyLookingUp,
    priceFrom: null,
    unit: "session",
    summary: "Reward-based obedience and behaviour support: manners, recall, leash skills and confidence.",
    description:
      "Turn boarding time into learning time. We use positive, reward-based methods only. Add sessions to any stay or book them on their own, and we'll show you how to keep the good habits going at home.",
    features: [
      "Reward-based methods only",
      "Sit, stay & come",
      "Leash manners",
      "Behaviour support",
      "Add sessions to any stay",
      "Tips to keep it up at home",
    ],
    schedule: [
      { time: "Week 1", activity: "Sit, stay, name recognition" },
      { time: "Week 2", activity: "Loose-leash walking" },
      { time: "Week 3", activity: "Reliable recall" },
      { time: "Week 4", activity: "Polite greetings" },
      { time: "Pickup", activity: "Owner handover lesson" },
    ],
  },
  {
    slug: "mating",
    title: "Mating",
    label: "mating",
    tagline: "Safe, supervised breeding",
    icon: "heart",
    image: img.dogsRunning,
    priceFrom: null,
    unit: "",
    summary: "Planned, supervised mating for dogs, with health and records checked first.",
    description:
      "Breeding is where BiggyBone began. If you're planning a litter, we'll talk it through with you, check both dogs' health and vaccination records, and supervise the mating calmly and safely at the hub. Get in touch to discuss your dog and the price.",
    features: [
      "Talk it through with us first",
      "Health & vaccination records checked",
      "Calm, supervised introductions",
      "Safe, supervised mating",
      "Your dog stays with us if needed",
      "Price on request",
    ],
    schedule: [
      { time: "Step 1", activity: "Message us about your dog" },
      { time: "Step 2", activity: "Health & records check" },
      { time: "Step 3", activity: "Plan the dates together" },
      { time: "Step 4", activity: "Supervised introduction & mating" },
      { time: "After", activity: "We keep you updated" },
    ],
  },
  {
    slug: "pick-up-drop-off",
    title: "Pick Up & Drop Off",
    label: "pick up & drop off",
    tagline: "Safe, reliable transport",
    icon: "car",
    image: img.dogStreet,
    priceFrom: null,
    unit: "trip",
    summary: "Safe, reliable transport to and from the hub. Priced according to your location.",
    description:
      "No time for the drive? We'll collect your pet at the start of their stay and bring them home at the end. Your pet travels secured and supervised, and the price depends on your location.",
    features: [
      "Door-to-door pickup",
      "Pets secured during the ride",
      "Collection on check-in day",
      "Drop-off at the end of the stay",
      "Priced by location",
      "Add it when you book",
    ],
    schedule: [
      { time: "Booking", activity: "Tick \"Pick up & drop off\"" },
      { time: "Next", activity: "We confirm the price for your area" },
      { time: "Check-in", activity: "We collect your pet" },
      { time: "Checkout", activity: "We bring them home" },
    ],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

export const trustBadges = [
  { name: "Safe & Secure", sub: "environment" },
  { name: "Professional", sub: "care" },
  { name: "24/7", sub: "supervision" },
  { name: "Clean & Hygienic", sub: "facility" },
  { name: "Regular Updates", sub: "photos & videos" },
  { name: "Lots of Love", sub: "always" },
];

export const steps = [
  { n: "01", title: "Book online", text: "Choose your dates, your pets and a food option. You'll see the price straight away and get a booking reference." },
  { n: "02", title: "Pay your deposit", text: "Send your booking to us on WhatsApp and pay a 70% deposit to secure your dates. The balance is due at check-in." },
  { n: "03", title: "Regular updates", text: "Photo and video updates while you're away, and you can call or message us any time." },
  { n: "04", title: "Happy reunion", text: "Pick up a happy, well-cared-for pet, or let us drop them off at home." },
];

export const stats = [
  { value: 24, suffix: "/7", label: "Supervision" },
  { value: 4, suffix: "", label: "Kinds of pets we board" },
  { value: 7, suffix: "", label: "Services under one roof" },
  { value: 5, suffix: "%", label: "Off long stays for new clients" },
];

export const faqs = [
  { q: "How is the price worked out?", a: "Per pet, per 24 hours, based on the type and size of your pet and whether you bring your own food. See the full price list on our Pricing page." },
  { q: "Can I bring my pet's own food?", a: "Yes, and it's cheaper. Every pet has two rates: one with our food and supplies, and a lower one when you bring your own. Label everything and we'll follow your feeding instructions." },
  { q: "How do I secure my booking?", a: "Book online, send the booking to us on WhatsApp, then pay a 70% deposit. The balance is due before or at check-in." },
  { q: "Do you give discounts for long stays?", a: "Yes. New clients get 5% off stays longer than 7 nights." },
  { q: "Do prices change during the holidays?", a: "During the holiday season rates may increase by 10–15%. We'll confirm the exact price when you book." },
  { q: "What does my pet need to stay with you?", a: "Dogs and cats need appropriate, up-to-date vaccination records, and tick and flea prevention must be current. Please tell us about any medical conditions, medication or behavioural concerns when you book." },
  { q: "How will I know my pet is okay?", a: "We send regular photo and video updates, and you can call or WhatsApp us any time." },
  { q: "Is someone with the pets at night?", a: "Yes. Pets are supervised 24/7." },
  { q: "Do different animals stay together?", a: "No. Cats, dogs, rabbits and hamsters each stay in species-appropriate, separate accommodation." },
  { q: "Can you give medication?", a: "Yes. Tell us about any medication when you book. If it needs special handling there's a separate charge, and special diets are quoted separately too." },
  { q: "Do you offer mating services?", a: "Yes. We offer planned, supervised mating for dogs. Message us about your dog first: we check health and vaccination records before anything is arranged, and the price is confirmed with you." },
  { q: "Can a sick pet stay?", a: "Sick or potentially infectious animals can't enter communal boarding. Please get in touch and we'll talk through the options." },
  { q: "What if I'm late collecting my pet?", a: "Late collection attracts an additional daily charge, so please let us know as early as possible if your plans change." },
];

/** image: null shows initials until a real photo is added to /public. */
export const team: { name: string; role: string; image: string | null }[] = [
  { name: "Utere Mary", role: "Partner Veterinarian", image: null },
  { name: "Utere David Olanrewaju", role: "Founders", image: "/team-founder.jpeg" },
  { name: "Utere Martha", role: "Head Groomer", image: null },
  { name: "Utere Micheal", role: "Lead Walker & Trainer", image: null },
];

export const values = [
  { title: "Safety first", text: "Secure accommodation, vaccination checks at admission and 24/7 supervision." },
  { title: "Love, not kennels", text: "Comfortable beds, cuddles and routines that feel like home." },
  { title: "Radical transparency", text: "Regular photo and video updates, and you can reach us any time." },
];

export type GalleryItem = { src: string; alt: string; tag: "Dogs" | "Cats" | "Play" | "Spa" };

export const gallery: GalleryItem[] = [
  { src: img.dogsRunning, alt: "Two dogs racing down a trail", tag: "Play" },
  { src: img.catOnTable, alt: "Ginger cat lounging by the window", tag: "Cats" },
  { src: img.goldenRetriever, alt: "Golden retriever smiling", tag: "Dogs" },
  { src: img.groomingHands, alt: "Retriever getting brushed", tag: "Spa" },
  { src: img.kittenPlay, alt: "Kitten reaching up to play", tag: "Cats" },
  { src: img.dogBeach, alt: "Dog splashing through the waves", tag: "Play" },
  { src: img.samoyed, alt: "Fluffy samoyed after a spa day", tag: "Spa" },
  { src: img.beagle, alt: "Happy beagle face", tag: "Dogs" },
  { src: img.catStairs, alt: "Tabby cat on the stairs", tag: "Cats" },
  { src: img.fluffyRunning, alt: "Fluffy dog running on the grass", tag: "Play" },
  { src: img.schnauzer, alt: "Freshly groomed schnauzer", tag: "Spa" },
  { src: img.husky, alt: "Husky looking at the camera", tag: "Dogs" },
  { src: img.sleepyCat, alt: "Orange cat napping", tag: "Cats" },
  { src: img.spanielGrass, alt: "Spaniel rolling in the grass", tag: "Play" },
  { src: img.frenchieYellow, alt: "French bulldog in a yellow hoodie", tag: "Dogs" },
  { src: img.corgiWhite, alt: "Corgi relaxing after a bath", tag: "Spa" },
];

/** Shop delivery rules (naira). Delivery fee applies inside Lagos. */
export const shopConfig = {
  deliveryFee: 3000,
  freeDeliveryFrom: 50000,
  pickupNote: "Pick up free at the hub: 152, Aladelola Street, Ikosi-Ketu.",
  categories: ["Food & Treats", "Toys", "Beds & Comfort", "Walking", "Apparel", "Cat Essentials", "Feeding", "Grooming"],
};

export const searchIndex = [
  ...navLinks.map((l) => ({ title: l.label, href: l.href, kind: "Page" })),
  { title: "Book a stay", href: "/book", kind: "Page" },
  { title: "My bookings", href: "/bookings", kind: "Page" },
  { title: "Pet shop", href: "/shop", kind: "Page" },
  { title: "Cart & checkout", href: "/cart", kind: "Page" },
  { title: "FAQ", href: "/faq", kind: "Page" },
  ...services.map((s) => ({ title: s.title, href: `/services/${s.slug}`, kind: "Service" })),
  { title: "Dog size guide", href: "/pricing#size-guide", kind: "Pricing" },
  { title: "Booking & payment terms", href: "/pricing#terms", kind: "Pricing" },
  { title: "Admission requirements", href: "/pricing#requirements", kind: "Pricing" },
  ...rates.map((r) => ({ title: `${r.name} boarding`, href: `/book?pet=${r.id}`, kind: "Price" })),
  ...faqs.map((f) => ({ title: f.q, href: "/faq", kind: "FAQ" })),
];
