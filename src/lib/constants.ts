export const BRAND_PALETTE = {
  midnightBlack: "#100D0D",
  deepBurgundy: "#431A28",
  champagneGold: "#C6A36A",
  warmIvory: "#F6F0E8",
  softBeige: "#D9CBBB",
  charcoal: "#242020",
} as const;

export const WOMEN_CATEGORIES = [
  "Bridal Lehengas",
  "Designer Sarees",
  "Wedding Gowns",
  "Reception Dresses",
  "Anarkali Suits",
  "Indo-Western Wear",
] as const;

export const MEN_CATEGORIES = [
  "Designer Sherwanis",
  "Wedding Suits",
  "Tuxedos",
  "Jodhpuri Sets",
  "Kurta Sets",
  "Indo-Western Outfits",
] as const;

export const ALL_CATEGORIES = [...WOMEN_CATEGORIES, ...MEN_CATEGORIES] as const;

export const OCCASIONS = [
  "Wedding",
  "Reception",
  "Engagement",
  "Mehendi",
  "Sangeet",
  "Haldi",
  "Church Wedding",
  "Nikah",
  "Birthday",
  "Corporate Events",
  "Special Celebrations",
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Custom"] as const;

export const CITIES = [
  "Mumbai",
  "New Delhi",
  "Bengaluru",
  "Hyderabad",
  "Jaipur",
  "Kochi",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
] as const;

export const RENTAL_STEPS = [
  {
    step: "01",
    title: "Discover Your Look",
    description:
      "Explore curated bridal lehengas, couture sarees, royal sherwanis, and black-tie ensembles crafted by master artisans.",
  },
  {
    step: "02",
    title: "Choose Your Event Date",
    description:
      "Select your celebration date to check real-time calendar availability across every garment size—zero double-bookings.",
  },
  {
    step: "03",
    title: "Select Your Size",
    description:
      "Pick your standard silhouette or submit custom alteration notes for our in-house atelier tailors to prepare prior to dispatch.",
  },
  {
    step: "04",
    title: "Confirm Your Rental",
    description:
      "Lock your look securely with transparent rental pricing and a fully refundable garment security deposit.",
  },
  {
    step: "05",
    title: "Wear It Beautifully",
    description:
      "Receive your steamed, inspected ensemble in an archival garment box—or collect it following a private fitting at our salon.",
  },
  {
    step: "06",
    title: "Return After Your Occasion",
    description:
      "Leave the dry cleaning to us. Once your piece returns and passes atelier inspection, your deposit is released promptly.",
  },
] as const;

export const WHY_AMAZECLOSET = [
  {
    number: "I",
    title: "Curated Designer Collections",
    description:
      "Every piece is hand-selected for heirloom weave quality, modern silhouette balance, and architectural presence on camera.",
  },
  {
    number: "II",
    title: "Premium Garment Quality",
    description:
      "Structured can-cans, intact hand-zardozi motifs, fine raw silks, and pristine linings verified prior to every dispatch.",
  },
  {
    number: "III",
    title: "Professional Garment Care",
    description:
      "Multi-stage specialist dry cleaning, steam finishing, and delicate beadwork restoration follow every single wearing.",
  },
  {
    number: "IV",
    title: "Effortless Rental Process",
    description:
      "Transparent 3, 5, or 7-day windows, clear refundable deposits, real-time date availability, and coordinated returns.",
  },
  {
    number: "V",
    title: "Flexible Occasion Styling",
    description:
      "Outfits tailored for weddings, receptions, sangeets, mehendi mornings, church ceremonies, nikahs, and black-tie galas.",
  },
  {
    number: "VI",
    title: "Attentive Concierge Support",
    description:
      "Dedicated styling guidance for individual clients alongside volume coordination for planners, boutiques, and studios.",
  },
] as const;

export const SAMPLE_TESTIMONIALS = [
  {
    id: "t1",
    quote:
      "Wearing the Zohra Burgundy Velvet Lehenga felt indistinguishable from commissioning a bespoke heirloom piece—except my wardrobe stayed effortless.",
    author: "Ananya R.",
    occasion: "Wedding Ceremony • Udaipur",
    sampleLabel: "Sample review — replace with verified client feedback",
  },
  {
    id: "t2",
    quote:
      "Our reception sherwani and bandhgala arrived pressed inside archival boxes with precise sleeve adjustments. Every photograph looked cinematic.",
    author: "Rohan & Meera K.",
    occasion: "Reception & Sangeet • Mumbai",
    sampleLabel: "Sample review — replace with verified client feedback",
  },
  {
    id: "t3",
    quote:
      "As a destination wedding studio, partnering with AmazeCloset gave our editorial shoots access to cohesive luxury ensembles on dependable timelines.",
    author: "Karan V.",
    occasion: "B2B Studio Partner • New Delhi",
    sampleLabel: "Sample review — replace with verified client feedback",
  },
] as const;

export const FAQ_ITEMS = [
  {
    category: "Rentals & Booking",
    question: "How far in advance should I reserve my wedding outfit?",
    answer:
      "We recommend reserving bridal and groom ensembles 3 to 8 weeks ahead of your celebration date to secure your preferred size and allow comfortable alteration turnaround. Last-minute requests within 7 days may be accommodated subject to live availability.",
  },
  {
    category: "Rentals & Booking",
    question: "What is included in the standard 3-day rental window?",
    answer:
      "Your 3-day window covers arrival or pickup the day before your event, your celebration day, and scheduled return handoff the day after. Extended 5-day and 7-day windows are available directly on every product page for destination weddings.",
  },
  {
    category: "Fit & Alterations",
    question: "Can outfits be altered to my measurements?",
    answer:
      "Yes. Temporary, fabric-safe alterations (hems, waist adjustments, sleeve refinements) are performed prior to dispatch when you provide measurements during booking. We never cut original couture seam allowances.",
  },
  {
    category: "Care & Hygiene",
    question: "Do I need to dry-clean the garment before returning it?",
    answer:
      "Never. Please leave all garment care to our specialists. Each piece undergoes professional cleaning, odor-neutralizing steam treatment, and motif inspection inside our atelier after every rental.",
  },
  {
    category: "Deposits & Payments",
    question: "How does the refundable security deposit work?",
    answer:
      "A transparent security deposit is collected alongside the rental fee at checkout. Once the garment is returned and completes our post-event quality inspection (typically within 2–4 business days), the full deposit is refunded to your original payment method.",
  },
  {
    category: "B2B Partnerships",
    question: "Do you offer bulk rentals for wedding planners, studios, and boutiques?",
    answer:
      "Yes. Our B2B Partnership program supports wedding planners, fashion boutiques, production houses, photographers, and event management firms with curated lookbooks, priority blocking, and consolidated billing. Submit a request via the B2B Portal.",
  },
] as const;
