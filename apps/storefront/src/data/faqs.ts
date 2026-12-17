export interface FaqItem {
  id: string;
  category: "UPS Fundamentals" | "Sizing & Runtime" | "Batteries & Care" | "Solar & Protection" | "Orders & Support";
  question: string;
  answer: string;
  highlights?: string[];
  ctaLabel?: string;
  ctaHref?: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "why-need-ups",
    category: "UPS Fundamentals",
    question: "Why do you need a UPS (Uninterruptible Power Supply)?",
    answer:
      "A UPS shields your business from sudden blackouts and unstable grid voltage. It prevents active data corruption and hardware damage during outages, conditions chronic voltage spikes and brownouts that shorten equipment lifespan, keeps mission-critical workflows running seamlessly, bridges the gap until standby generators synchronize, and protects high-value assets such as enterprise servers and medical diagnostic instruments.",
    highlights: [
      "Zero data loss during unexpected grid cuts",
      "Continuous voltage conditioning against spikes & sags",
      "Instant bridge before standby generators start",
    ],
    ctaLabel: "Browse Online & Line-Interactive UPS",
    ctaHref: "/shop?category=ups",
  },
  {
    id: "choose-ups-capacity",
    category: "Sizing & Runtime",
    question: "How do I choose the right UPS capacity for my business?",
    answer:
      "Calculate the combined wattage of every critical device you plan to protect, then add 20% to 30% safety headroom for startup inrush currents and future expansion. For sensitive enterprise loads such as servers, imaging labs, or industrial printers, always round up to the next kVA tier. Alfa Energy Tech engineers also conduct on-site power load audits to size your architecture precisely.",
    highlights: [
      "Sum total connected wattage (W)",
      "Add 20%–30% headroom for safe expansion",
      "Use our interactive UPS Load Estimator on this page",
    ],
    ctaLabel: "Request Free Site Load Assessment",
    ctaHref: "/contact?service=UPS%20Systems&subject=Request%20Site%20Load%20Assessment",
  },
  {
    id: "online-vs-line-interactive-vs-offline",
    category: "UPS Fundamentals",
    question: "What is the difference between Online, Line-Interactive, and Offline UPS?",
    answer:
      "Offline (Standby) UPS systems switch to battery only after mains power fails and are best suited for basic desktop setups. Line-Interactive UPS units feature Automatic Voltage Regulation (AVR) to correct fluctuations without draining batteries — ideal for offices facing frequent grid sags. True Online (Double-Conversion) UPS systems continuously regenerate pure sine-wave AC with 0 ms transfer time, making them the mandatory standard for data centers, hospitals, utilities, and aviation.",
    highlights: [
      "Offline: Basic desktop & POS backup",
      "Line-Interactive: Built-in AVR for unstable voltage zones",
      "True Online Double-Conversion: 0 ms transfer, mission-critical grade",
    ],
  },
  {
    id: "ups-runtime-duration",
    category: "Sizing & Runtime",
    question: "How long can a UPS power my equipment during an outage?",
    answer:
      "Backup runtime depends on battery bank capacity (Ah) and your active percentage load — typically 5 to 30 minutes on standard internal-battery models. That window cleanly bridges generator startup or enables graceful server shutdown. When hours of continuous autonomy are needed, Alfa Energy Tech engineers Extended Battery Modules (EBM) and external deep-cycle VRLA or lithium racks.",
    ctaLabel: "Explore Deep-Cycle Battery Banks",
    ctaHref: "/shop?category=battery",
  },
  {
    id: "ups-with-generator",
    category: "UPS Fundamentals",
    question: "Do I still need a UPS if I already own a standby generator?",
    answer:
      "Yes — a generator and a UPS serve complementary roles. Even automatic-transfer generators require 10 to 30 seconds to crank, reach stable frequency, and assume load. Without a UPS, servers crash and diagnostic equipment resets during that handover. A True Online UPS absorbs that gap instantaneously (0 ms) and filters noisy generator waveforms.",
  },
  {
    id: "battery-replacement-cycle",
    category: "Batteries & Care",
    question: "How often does a UPS battery need to be replaced?",
    answer:
      "Sealed VRLA UPS batteries typically deliver 3 to 5 years of reliable service depending on ambient room temperature, discharge frequency, and load levels. Keeping battery rooms cool (20°C–25°C) and scheduling periodic preventive maintenance inspections helps detect weak cells early before an unexpected outage exposes them.",
    ctaLabel: "Shop Replacement UPS Batteries",
    ctaHref: "/shop?category=battery",
  },
  {
    id: "spikes-and-power-cuts",
    category: "Solar & Protection",
    question: "Can a UPS protect against both power cuts and voltage spikes?",
    answer:
      "Yes. Unlike basic surge strips that only clip extreme transients, a quality UPS actively conditions incoming power by correcting voltage sags, swells, surges, and electrical noise — while simultaneously keeping seamless battery backup ready for total blackouts. For ultra-sensitive medical labs, pairing an Online UPS with a Galvanic Isolation Transformer provides maximum electrical immunity.",
    ctaLabel: "View Galvanic Isolation Transformers",
    ctaHref: "/shop?category=isolation-transformer",
  },
  {
    id: "sri-lanka-industries",
    category: "UPS Fundamentals",
    question: "Which industries in Sri Lanka rely most on UPS systems?",
    answer:
      "Aviation, banking & financial services, telecommunications, hospitals & clinical diagnostics, electricity utilities, BPO centers, and precision manufacturing depend heavily on Online UPS infrastructure because even a split-second interruption carries severe safety, clinical, or financial consequences.",
    ctaLabel: "View Our Enterprise Deployments",
    ctaHref: "/projects",
  },
  {
    id: "isolation-transformer-need",
    category: "Solar & Protection",
    question: "When should we pair an Isolation Transformer with our Online UPS?",
    answer:
      "Whenever you power high-precision clinical analyzers (such as SNIBE diagnostic systems), MRI/CT accessories, audio-visual broadcast racks, or industrial CNC controllers where neutral-to-earth voltage or harmonic noise causes erratic faults. Galvanic isolation electrically decouples your load from raw utility disturbances.",
    ctaLabel: "See Our Lanka Hospitals Case Study",
    ctaHref: "/projects/lanka-hospitals-10kva-online-ups-isolation-transformer",
  },
  {
    id: "solar-hybrid-outage",
    category: "Solar & Protection",
    question: "Will a solar system keep my power on during a CEB/LECO outage?",
    answer:
      "Standard grid-tied (on-grid) solar systems automatically shut down during a utility blackout for line-worker safety (anti-islanding). To keep essential circuits powered during grid outages while still harvesting solar energy, choose a Smart Hybrid Inverter paired with deep-cycle or lithium battery storage.",
    ctaLabel: "Browse Solar & Hybrid Inverters",
    ctaHref: "/shop?category=inverters",
  },
  {
    id: "warranty-amc-delivery",
    category: "Orders & Support",
    question: "Do Alfa Energy Tech products include official warranty, AMC, and islandwide delivery?",
    answer:
      "Every UPS, battery, inverter, and isolation transformer includes an official Alfa Energy Tech warranty backed by our Dehiwala engineering service center. We offer islandwide delivery (free over LKR 150,000), instant official PDF quotations for corporate procurement, and Annual Maintenance Contracts (AMC) with priority rapid response.",
    ctaLabel: "Generate Instant Official Quotation PDF",
    ctaHref: "/quotation",
  },
];
