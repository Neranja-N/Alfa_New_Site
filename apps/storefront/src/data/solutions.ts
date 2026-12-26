export type SolutionAccent = "amber" | "emerald";

export interface SolutionStat {
  label: string;
  value: string;
  detail: string;
}

export interface SolutionSystemType {
  id: string;
  label: string;
  badge: string;
  headline: string;
  description: string;
  highlights: string[];
  idealFor: string;
  specLabel: string;
  specValue: string;
}

export interface SolutionBenefit {
  title: string;
  description: string;
  icon: "ShieldCheck" | "Zap" | "Gauge" | "Cpu" | "Clock" | "Wrench" | "BatteryCharging" | "Thermometer" | "Sun" | "CheckCircle2" | "Settings" | "Award";
}

export interface SolutionSpecRow {
  parameter: string;
  primary: string;
  secondary: string;
  tertiary?: string;
}

export interface SolutionFaq {
  question: string;
  answer: string;
}

export interface EnergySolution {
  slug: string;
  title: string;
  shortTitle: string;
  cardSummary: string;
  cardTag: string;
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  heroDescription: string;
  heroBullets?: string[];
  accent: SolutionAccent;
  icon: "Zap" | "BatteryCharging" | "Wrench" | "Cpu" | "Sun" | "Wind";
  heroImage: string;
  heroImageAlt: string;
  categorySlug: string | null;
  topologyFilter?: "True Online UPS" | "Line-Interactive UPS";
  parentSolution?: { title: string; slug: string };
  subSolutions?: Array<{ label: string; slug: string }>;
  productRangeTitle: string;
  productRangeSubtitle: string;
  ctaLabel: string;
  legacyPath: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  stats: SolutionStat[];
  systemTypesTitle: string;
  systemTypes: SolutionSystemType[];
  benefitsTitle: string;
  benefits: SolutionBenefit[];
  specTableTitle: string;
  specTableHeaders: [string, string, string] | [string, string, string, string];
  specRows: SolutionSpecRow[];
  applications: string[];
  relatedProjectSlugs: string[];
  faqs: SolutionFaq[];
  whatsappPrompt: string;
  isServiceOnly?: boolean;
}

export const ENERGY_SOLUTIONS: EnergySolution[] = [
  {
    slug: "uninterrupted-power-supply",
    title: "Uninterrupted Power Supply (UPS)",
    shortTitle: "Uninterrupted Power Supply (UPS)",
    cardSummary:
      "True Online Double-Conversion & Line-Interactive UPS systems (650VA – 200+ kVA) with 0 ms transfer protection for IT, medical, and industrial loads.",
    cardTag: "0 ms Online Protection",
    eyebrow: "True Online & Line-Interactive Backup",
    headline: "UPS Systems in Sri Lanka",
    headlineAccent: "for Critical Applications",
    heroDescription:
      "Alfa Energy Tech supplies and services UPS (uninterruptible power supply) systems that provide backup power for data centres, server rooms, industrial facilities, telecom networks and healthcare environments.",
    heroBullets: [
      "High-power UPS systems support large-scale, mission-critical operations.",
      "Low- and medium-power UPS systems protect distributed infrastructure and smaller sites.",
      "Modular UPS systems offer built-in redundancy and scalable capacity.",
    ],
    accent: "amber",
    icon: "Zap",
    heroImage: "/solutions/ups-hero.jpg",
    heroImageAlt: "Enterprise data center corridor with True Online UPS power protection systems",
    categorySlug: "ups",
    subSolutions: [
      { label: "Online UPS", slug: "online-ups-systems" },
      { label: "Line-Interactive", slug: "line-interactive-ups" },
    ],
    productRangeTitle: "Explore Our UPS Product Range",
    productRangeSubtitle:
      "Compare True Online Double-Conversion and Line-Interactive UPS models with official Sri Lankan warranty, live LKR pricing, and downloadable technical datasheets.",
    ctaLabel: "Request UPS Sizing & Quote",
    legacyPath: "/uninterrupted-power-supply/",
    seoTitle: "UPS Systems Sri Lanka | Online & Line-Interactive UPS | Alfa Energy Tech",
    seoDescription:
      "Shop True Online Double-Conversion UPS (1kVA–200kVA) and Line-Interactive UPS in Sri Lanka. 0 ms transfer time, Unity PF 1.0, official warranty, datasheets, and expert installation by Alfa Energy Tech.",
    keywords: [
      "UPS Sri Lanka",
      "Online UPS Colombo",
      "True Online Double Conversion UPS",
      "Line Interactive UPS Sri Lanka",
      "Alfa Energy Neo Plus UPS",
      "1kVA 3kVA 6kVA 10kVA UPS Sri Lanka",
      "Server Room UPS",
      "Medical Lab UPS",
    ],
    stats: [
      { label: "Transfer Time", value: "0 ms", detail: "True Online continuous protection" },
      { label: "Power Range", value: "650VA – 200kVA+", detail: "Desktop to parallel enterprise" },
      { label: "Power Factor", value: "Up to 1.0", detail: "Unity kVA = kW active output" },
      { label: "Output Wave", value: "Pure Sine", detail: "Safe for servers & diagnostics" },
    ],
    systemTypesTitle: "UPS Architectures We Engineer & Supply",
    systemTypes: [
      {
        id: "online",
        label: "True Online UPS",
        badge: "Double Conversion • 0 ms",
        headline: "Continuous AC→DC→AC Pure Sine Wave Protection",
        description:
          "True Online Double-Conversion UPS systems (such as the Alfa Energy Neo Plus series) isolate connected equipment completely from utility sags, surges, frequency drift, and harmonics — delivering zero-millisecond seamless failover to battery power.",
        highlights: [
          "Unity Power Factor (PF 1.0) delivers full real kW capacity",
          "Wide input voltage window handles Sri Lankan grid instability",
          "Parallel N+1 redundancy & Static Transfer Switch (STS) ready",
          "Tower and rackmount configurations with SNMP / remote monitoring",
        ],
        idealFor: "Hospital labs, servers, BPOs, telecom racks, banking IT, CNC & precision electronics",
        specLabel: "Typical Ratings",
        specValue: "1KVA - 25MW (Single Phase & Three Phase)",
      },
      {
        id: "line-interactive",
        label: "Line-Interactive UPS",
        badge: "Smart AVR • Long Backup",
        headline: "Reliable Voltage Regulation & Extended Runtime",
        description:
          "Our Line-Interactive UPS systems (including the Alfa Energy SLine series) integrate Automatic Voltage Regulation (AVR) to stabilize brownouts and spikes without draining battery cycles — ideal for everyday offices, POS counters, CCTV, and extended Wi-Fi / home-office backup.",
        highlights: [
          "Built-in Boost & Buck AVR corrects low/high utility voltage",
          "Long-backup configurations (up to 8 hours with external battery bank)",
          "Cold-start and automatic restart after grid restoration",
          "Universal BS1363 / IEC outlets for rapid plug-and-play setup",
        ],
        idealFor: "Workstations, routers, CCTV systems, retail POS, SOHO & branch offices",
        specLabel: "Typical Ratings",
        specValue: "650 VA – 3 kVA",
      },
      {
        id: "parallel",
        label: "Parallel N+1 & STS",
        badge: "Enterprise High Availability",
        headline: "Redundant Multi-Unit Power Bus Architecture",
        description:
          "For facilities where downtime is not an option, Alfa Energy Tech engineers parallel redundant UPS systems with external maintenance bypass panels and high-speed Static Transfer Switches (STS). The design helps keep critical loads powered during a UPS fault or planned maintenance.",
        highlights: [
          "N+1 active load-sharing redundancy keeps critical racks alive",
          "Hot-maintainable bypass allows servicing with zero downtime",
          "Automatic dual-source failover via 32A / industrial STS",
          "Engineered battery cabinets sized for generator changeover bridging",
        ],
        idealFor: "Data centers, 24/7 BPO operations, national utilities, enterprise HQ",
        specLabel: "Availability",
        specValue: "99.99% Uptime Architecture",
      },
    ],
    benefitsTitle: "Why Sri Lankan Businesses Choose Alfa UPS Systems",
    benefits: [
      {
        icon: "Zap",
        title: "Zero-Interruption Continuity",
        description: "Protects sensitive processors, diagnostic analyzers, and databases against sudden blackouts and millisecond dips.",
      },
      {
        icon: "ShieldCheck",
        title: "Built-In Surge & Harmonic Defense",
        description: "Filters lightning transients, frequency drift, and electrical noise common on commercial power lines.",
      },
      {
        icon: "Gauge",
        title: "High Efficiency & Unity PF",
        description: "Modern PF 1.0 rectifier/inverter stages reduce wasted heat, AC load, and monthly electricity costs.",
      },
      {
        icon: "Cpu",
        title: "Smart Battery Management",
        description: "Temperature-compensated multi-stage charging prevents overcharging and extends VRLA battery life.",
      },
      {
        icon: "Clock",
        title: "Official Warranty & Local Spares",
        description: "Backed by Alfa Energy Tech Dehiwala showroom, local replacement parts, and experienced service engineers.",
      },
      {
        icon: "Award",
        title: "Turnkey Site Commissioning",
        description: "From harmonic load auditing to clean cabling, bypass panels, testing, and ongoing preventive AMC.",
      },
    ],
    specTableTitle: "Quick Comparison: Online vs. Line-Interactive UPS",
    specTableHeaders: ["Specification", "True Online UPS", "Line-Interactive UPS"],
    specRows: [
      { parameter: "Transfer Time", primary: "0 ms (Continuous)", secondary: "2 – 6 ms Typical" },
      { parameter: "Output Waveform", primary: "Pure Sine Wave (<2% THD)", secondary: "Stepped / Simulated Sine" },
      { parameter: "Voltage Conditioning", primary: "Full Double-Conversion", secondary: "Automatic Voltage Regulator (AVR)" },
      { parameter: "Power Factor", primary: "Up to 1.0 (kVA = kW)", secondary: "0.6 – 0.8 Typical" },
      { parameter: "Recommended Use", primary: "Servers, Medical, BPO, Industrial", secondary: "PCs, Routers, CCTV, POS" },
    ],
    applications: [
      "Hospitals & Diagnostic Labs",
      "Enterprise Data Centers & Servers",
      "24/7 BPO & Call Centers",
      "Banks & Financial Branches",
      "National Electricity Utilities",
      "CCTV & Access Control",
      "Industrial Automation & Printing",
      "Home Offices & Wi-Fi Routers",
    ],
    relatedProjectSlugs: [
      "lanka-hospitals-10kva-online-ups-isolation-transformer",
      "park-land-building-bpo-parallel-10kva-ups-sts",
      "leco-werahera-branch-10kva-ups-system",
    ],
    faqs: [
      {
        question: "What is the difference between a Line-Interactive UPS and a True Online UPS?",
        answer:
          "A Line-Interactive UPS uses AVR to correct minor voltage swings and switches to battery in 2–6 ms during an outage — great for PCs, routers, and POS terminals. A True Online Double-Conversion UPS continuously converts AC→DC→AC with 0 ms transfer time and a pure sine wave output, making it essential for servers, medical analyzers, and sensitive industrial loads.",
      },
      {
        question: "How do I size the right UPS capacity (kVA) for my equipment?",
        answer:
          "Add up the active wattage (W) of all connected devices, account for power factor and starting currents, and keep 20–30% safety headroom for future growth. You can use our UPS Sizing Estimator on the FAQs page or WhatsApp our engineering desk at +94 77 768 8628 for a free sizing calculation.",
      },
      {
        question: "Do Alfa Energy Tech UPS systems support extended battery backup times?",
        answer:
          "Yes. Long-backup UPS models and external battery banks can be custom-configured using deep-cycle VRLA batteries to deliver anything from 15 minutes (for generator bridging) up to 8+ hours of runtime.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I would like sizing advice and pricing for an Uninterrupted Power Supply (UPS) system.",
  },

  {
    slug: "battery-backup-solutions",
    title: "Battery Backup Solutions",
    shortTitle: "Battery Backup Solutions",
    cardSummary:
      "Sealed maintenance-free VRLA / AGM deep-cycle & lithium energy storage banks engineered for tropical temperatures, UPS cabinets, and solar storage.",
    cardTag: "12V 7.2Ah – 200Ah+",
    eyebrow: "Energy Storage Systems (ESS)",
    headline: "Battery Backup Solutions",
    headlineAccent: "Engineered for Longevity",
    heroDescription:
      "Dependable backup power starts with the battery bank. Alfa Energy Tech supplies high-rate VRLA, sealed AGM deep-cycle, and lithium-ready energy storage solutions calibrated for Sri Lanka’s tropical ambient temperatures — powering UPS systems, telecom stations, solar hybrid inverters, and emergency systems.",
    accent: "emerald",
    icon: "BatteryCharging",
    heroImage: "/solutions/battery-hero.jpg",
    heroImageAlt: "Industrial energy storage VRLA and lithium battery backup cabinets",
    categorySlug: "vrla-battery",
    productRangeTitle: "Explore Our Battery Product Range",
    productRangeSubtitle:
      "Browse genuine sealed VRLA and deep-cycle batteries from 12V 7.2Ah to high-capacity banks with official warranty and islandwide delivery.",
    ctaLabel: "Request Battery Bank Sizing",
    legacyPath: "/battery/",
    seoTitle: "UPS & Deep Cycle Batteries Sri Lanka | VRLA AGM Battery | Alfa Energy Tech",
    seoDescription:
      "Buy genuine VRLA, sealed AGM deep-cycle, and UPS backup batteries in Sri Lanka (12V 7.2Ah, 9Ah, 12Ah, 18Ah, 26Ah, 42Ah, 65Ah, 100Ah, 200Ah). Fast Colombo delivery & battery replacement service.",
    keywords: [
      "UPS Battery Sri Lanka",
      "VRLA Battery Colombo",
      "Deep Cycle Battery Sri Lanka",
      "12V 9Ah UPS Battery",
      "12V 100Ah Deep Cycle Battery",
      "AGM Battery Sri Lanka",
      "Solar Backup Battery",
      "Alfa Energy Battery",
    ],
    stats: [
      { label: "Voltage & Range", value: "12V • 7Ah–200Ah", detail: "Compact UPS to large ESS banks" },
      { label: "Technology", value: "Sealed VRLA / AGM", detail: "Zero water topping required" },
      { label: "Design Life", value: "3 – 5+ Years", detail: "Float standby optimized" },
      { label: "Safety", value: "Spill-Proof", detail: "ABS flame-retardant casing" },
    ],
    systemTypesTitle: "Battery Technologies for Every Runtime Target",
    systemTypes: [
      {
        id: "vrla-ups",
        label: "High-Rate VRLA (UPS)",
        badge: "Compact Standby • 7.2Ah – 18Ah",
        headline: "High-Discharge Batteries Built Inside Online & Line UPS",
        description:
          "Engineered for high short-duration current bursts required by double-conversion UPS cabinets, keeping mission-critical loads running smoothly during power cuts and generator startup cycles.",
        highlights: [
          "Compact F1/F2 & bolt terminals matching standard UPS trays",
          "Low self-discharge rate preserves readiness during long grid stability",
          "Absorbent Glass Mat (AGM) recombination prevents acid leaks",
          "Fresh batch stock tested prior to Colombo showroom dispatch",
        ],
        idealFor: "Internal UPS packs, network racks, alarms, emergency lighting & POS",
        specLabel: "Popular Sizes",
        specValue: "12V 7.2Ah · 9Ah · 12Ah · 18Ah",
      },
      {
        id: "deep-cycle",
        label: "Deep-Cycle AGM Banks",
        badge: "Extended Autonomy • 26Ah – 200Ah",
        headline: "Sustained Discharge Performance for Long Backup Hours",
        description:
          "Thick-plate deep-cycle batteries engineered to tolerate frequent, deeper discharge cycles without rapid plate sulfation — ideal for extended home/office inverter backup, medical clinics, and solar hybrid banks.",
        highlights: [
          "Reinforced lead-calcium grids built for cyclic discharge stress",
          "Parallel & series bank configurations (12V / 24V / 48V / 96V / 192V)",
          "Low internal resistance minimizes heat build-up during charging",
          "Pairs seamlessly with Alfa Energy Neo Plus & Pure Sine Inverters",
        ],
        idealFor: "Long-backup UPS, pure sine inverters, off-grid cabins & telecom sites",
        specLabel: "Popular Sizes",
        specValue: "12V 26Ah · 42Ah · 65Ah · 100Ah+",
      },
      {
        id: "replacement",
        label: "Battery Health & Replacement",
        badge: "Testing • Safe Recycling",
        headline: "Load-Bank Testing, Matching & Responsible Recycling",
        description:
          "Mismatched or aging batteries silently drag down entire strings. Our field technicians perform impedance checks, voltage balance tests, full string replacements, and safe recycling of spent lead-acid units.",
        highlights: [
          "Prevents premature failure from mixing old and new cells",
          "Includes inter-cell torque verification & thermal inspection",
          "Fast on-site swap for offices, banks, and hospital equipment",
          "Environmentally responsible battery collection & recycling",
        ],
        idealFor: "Enterprise UPS fleets, BPO facilities, existing solar & inverter banks",
        specLabel: "Turnaround",
        specValue: "Same / Next-Day Colombo",
      },
    ],
    benefitsTitle: "Engineered for Reliable Storage in Sri Lanka",
    benefits: [
      {
        icon: "BatteryCharging",
        title: "Maintenance-Free Operation",
        description: "Sealed valve-regulated construction requires zero distilled water refills and safe indoor rack mounting.",
      },
      {
        icon: "Thermometer",
        title: "Tropical Heat Resilience",
        description: "Formulated electrolyte and AGM separators endure warmer Sri Lankan server-room & utility environments.",
      },
      {
        icon: "ShieldCheck",
        title: "Leak-Proof & Low Off-Gassing",
        description: "High gas recombination efficiency allows enclosed cabinet installation in offices and clinics.",
      },
      {
        icon: "Gauge",
        title: "Voltage-Matched Strings",
        description: "We supply matched manufacturing batches so multi-battery DC buses charge evenly and last longer.",
      },
      {
        icon: "Wrench",
        title: "On-Site Swap & Cabling",
        description: "Qualified technicians replace heavy battery banks safely, keeping your critical UPS bypass protected.",
      },
      {
        icon: "CheckCircle2",
        title: "Fresh Verified Stock",
        description: "Every battery undergoes open-circuit voltage screening before delivery or installation.",
      },
    ],
    specTableTitle: "Battery Selection Guide by Application",
    specTableHeaders: ["Capacity Range", "Recommended System", "Typical Runtime Goal"],
    specRows: [
      { parameter: "12V 7.2Ah – 12Ah", primary: "650VA – 2kVA UPS / CCTV / Routers", secondary: "15 – 45 mins typical load" },
      { parameter: "12V 18Ah – 42Ah", primary: "1kVA – 3kVA Extended Backup UPS", secondary: "1 – 4 hours moderate load" },
      { parameter: "12V 65Ah – 100Ah", primary: "Inverters & 6kVA – 10kVA Online UPS", secondary: "2 – 8 hours office / home" },
      { parameter: "Multi-String Banks", primary: "Enterprise UPS, BPO & Off-Grid Solar", secondary: "Custom engineered runtime" },
    ],
    applications: [
      "Online & Line-Interactive UPS Cabinets",
      "Solar & Off-Grid Inverter Storage",
      "Telecom & ISP Base Stations",
      "Medical Equipment Backup",
      "Emergency Fire & Security Panels",
      "Home & Villa Inverter Banks",
      "Elevator & Access Gate Systems",
      "CCTV & Network Racks",
    ],
    relatedProjectSlugs: [
      "park-land-building-bpo-parallel-10kva-ups-sts",
      "leco-maharagama-branch-10kva-ups-system",
      "excell-grafi-neo-plus-10kva-ups-installation",
    ],
    faqs: [
      {
        question: "How often should UPS VRLA batteries be replaced in Sri Lanka?",
        answer:
          "Under normal air-conditioned operating temperatures (20–25°C), quality VRLA/AGM batteries typically last 3 to 5 years. Higher ambient heat or frequent deep outages shorten lifespan — which is why annual impedance and load testing is strongly recommended.",
      },
      {
        question: "Can I replace only one dead battery inside a multi-battery UPS string?",
        answer:
          "We do not recommend mixing brand-new batteries with heavily aged ones. Voltage and internal resistance mismatches cause the new battery to overwork and fail early. Replacing the matched string together guarantees full runtime and warranty protection.",
      },
      {
        question: "Do you handle installation and disposal of old UPS batteries?",
        answer:
          "Yes — our field service team replaces battery banks on-site across Sri Lanka and supports safe, responsible recycling of spent lead-acid batteries.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I need pricing and sizing help for UPS / Deep-Cycle Battery Backup Solutions.",
  },

  {
    slug: "repair-and-maintenance",
    title: "Repair & Maintenance (UPS, AC's, Solar Inverter & Printers)",
    shortTitle: "Repair & Maintenance",
    cardSummary:
      "Expert diagnostics, chip-level repair, preventive servicing & Annual Maintenance Contracts (AMC) for UPS systems, ACs, solar inverters, and printers.",
    cardTag: "Islandwide Rapid SLA",
    eyebrow: "Technical Diagnostics & AMC Care",
    headline: "Repair & Maintenance",
    headlineAccent: "For Critical Equipment",
    heroDescription:
      "Extend hardware lifespan and stop unexpected downtime before it happens. Alfa Energy Tech delivers multi-brand diagnostics, board-level repairs, battery testing, gas charging, preventive servicing, and tailored Annual Maintenance Contracts (AMC) covering UPS systems, Air Conditioners, Solar Inverters, and Office Printers.",
    accent: "amber",
    icon: "Wrench",
    heroImage: "/solutions/maintenance-hero.jpg",
    heroImageAlt: "Electrical engineer inspecting and testing industrial UPS power systems",
    categorySlug: "accessories",
    productRangeTitle: "Explore Supported Accessories & Power Parts",
    productRangeSubtitle:
      "Need power cords, C19 connectors, or replacement accessories? Browse available parts below or book an on-site service technician directly.",
    ctaLabel: "Book Service / AMC Inspection",
    legacyPath: "/repair-maintenance/",
    seoTitle: "UPS, AC, Solar Inverter & Printer Repair Sri Lanka | AMC | Alfa Energy Tech",
    seoDescription:
      "Professional repair, servicing & Annual Maintenance Contracts (AMC) in Sri Lanka for Online UPS, Air Conditioners (AC), Solar Inverters, and Printers. Rapid diagnostics by Alfa Energy Tech.",
    keywords: [
      "UPS Repair Sri Lanka",
      "UPS Maintenance AMC Colombo",
      "Solar Inverter Repair Sri Lanka",
      "AC Service and Repair Dehiwala",
      "Printer Repair Sri Lanka",
      "Annual Maintenance Contract UPS",
      "Battery Testing Service",
      "Alfa Energy Tech Service",
    ],
    stats: [
      { label: "Equipment Covered", value: "4 Core Lines", detail: "UPS · AC · Solar · Printers" },
      { label: "Brand Support", value: "Multi-Brand", detail: "Alfa, KStar, APC, Solis & more" },
      { label: "Coverage", value: "Islandwide", detail: "Colombo dispatch & regional sites" },
      { label: "Contracts", value: "Custom AMC", detail: "Quarterly preventive schedules" },
    ],
    systemTypesTitle: "Specialized Service Divisions",
    systemTypes: [
      {
        id: "ups-repair",
        label: "UPS Systems",
        badge: "Diagnostics • PCB • Load Test",
        headline: "True Online & Line-Interactive UPS Repair & AMC",
        description:
          "Component-level fault diagnostics, rectifier/inverter IGBT replacements, firmware checks, cooling fan overhauls, calibrated battery string replacements, and full load-bank validation across major commercial UPS brands.",
        highlights: [
          "Repairs power modules, charging circuits, LCD panels & relay boards",
          "Impedance & runtime testing of VRLA/AGM battery banks",
          "Internal dust clearance, fan bearing replacement & thermal scan",
          "Scheduled quarterly AMC keeps enterprise server rooms protected",
        ],
        idealFor: "Hospitals, banks, BPOs, IT racks, factories & office UPS fleets",
        specLabel: "Service Mode",
        specValue: "On-Site & Dehiwala Workshop",
      },
      {
        id: "ac-repair",
        label: "Air Conditioners (AC's)",
        badge: "Servicing • Gas • Fault Finding",
        headline: "Preventive AC Maintenance, Repair & Efficiency Restoration",
        description:
          "Regular coil servicing keeps cooling strong and power bills low. Our HVAC technicians service split, cassette, ducted, and VRF systems — handling pressure washing, refrigerant leak checks, PCB repairs, and drainage flushing.",
        highlights: [
          "Full indoor evaporator & outdoor condenser chemical cleaning",
          "Refrigerant leak detection, vacuuming & accurate gas top-up",
          "Inverter PCB, compressor capacitor & fan motor replacement",
          "Server room precision cooling uptime inspections",
        ],
        idealFor: "Offices, server rooms, retail showrooms, apartments & villas",
        specLabel: "Supported Units",
        specValue: "Split · Cassette · Ducted · VRF",
      },
      {
        id: "solar-repair",
        label: "Solar Inverters",
        badge: "Hybrid • Grid-Tied • Off-Grid",
        headline: "Solar & Off-Grid Inverter Troubleshooting & Restoration",
        description:
          "Keep your solar ROI generating at peak yield. We troubleshoot DC/AC surge faults, MPPT tracker errors, grid-sync shutdowns, battery BMS communication issues, and overheating alarms.",
        highlights: [
          "SPD / surge arrester, DC isolator & breaker inspection",
          "MPPT string voltage balancing & output waveform diagnostics",
          "Firmware updates & monitoring app reconnection support",
          "Inverter repair or fast-swap upgrade consultation",
        ],
        idealFor: "Residential rooftops, commercial solar arrays & off-grid sites",
        specLabel: "Types Covered",
        specValue: "On-Grid · Hybrid · Off-Grid",
      },
      {
        id: "printer-repair",
        label: "Printers & Office",
        badge: "Laser • Inkjet • Multi-Function",
        headline: "Corporate Printer Servicing & Hardware Restoration",
        description:
          "Minimize office workflow bottlenecks with rapid diagnosis and servicing for heavy-duty office laser printers, multi-function copiers, and inkjet systems — covering paper feed assemblies, fusers, rollers, and mainboards.",
        highlights: [
          "Fuser unit, pickup roller & drum assembly replacements",
          "Paper jam, streak, ghosting & printhead recovery servicing",
          "Power supply & formatter board fault repairs",
          "Preventive cleaning plans for busy corporate offices",
        ],
        idealFor: "Corporate offices, schools, clinics, print desks & retail shops",
        specLabel: "Turnaround",
        specValue: "Fast Bench Diagnostics",
      },
    ],
    benefitsTitle: "Preventive Care That Protects Your Bottom Line",
    benefits: [
      {
        icon: "Wrench",
        title: "Skilled Multi-Discipline Engineers",
        description: "One trusted Sri Lankan service partner for your power backup, climate control, solar, and office hardware.",
      },
      {
        icon: "Clock",
        title: "Faster Recovery & Less Downtime",
        description: "Structured diagnostic checklists pinpoint root causes quickly so operations return online fast.",
      },
      {
        icon: "ShieldCheck",
        title: "Genuine Quality Spare Parts",
        description: "Durable capacitors, fans, sensors, relays, and matched batteries restore factory-grade reliability.",
      },
      {
        icon: "Settings",
        title: "Tailored Annual Maintenance (AMC)",
        description: "Predictable quarterly servicing, documented inspection logs, and priority call-out response SLAs.",
      },
      {
        icon: "Thermometer",
        title: "Thermal & Safety Inspections",
        description: "Early detection of loose terminations, hot breakers, and failing batteries prevents costly failures.",
      },
      {
        icon: "Award",
        title: "Service Warranty Assurance",
        description: "Clear quotations prior to work plus warranty coverage on all repaired assemblies and replaced parts.",
      },
    ],
    specTableTitle: "Annual Maintenance Contract (AMC) Plan Highlights",
    specTableHeaders: ["Service Activity", "On-Demand Repair", "Scheduled AMC Plan"],
    specRows: [
      { parameter: "Preventive Cleaning & Inspection", primary: "Single Visit", secondary: "Quarterly / Bi-Annual" },
      { parameter: "Battery Health & Load Testing", primary: "Upon Request", secondary: "Included Every Visit" },
      { parameter: "Thermal / Terminal Safety Check", primary: "Fault Area Only", secondary: "Full System Audit" },
      { parameter: "Emergency Dispatch Priority", primary: "Standard Queue", secondary: "Priority Rapid SLA" },
      { parameter: "Service History Documentation", primary: "Job Report", secondary: "Full Annual Asset Log" },
    ],
    applications: [
      "Hospital & Laboratory Critical UPS",
      "Server Rooms & Data Centers",
      "Corporate Office Printers & IT",
      "Commercial AC & VRF Fleets",
      "Rooftop Solar PV Plants",
      "Banks, Branches & ATMs",
      "Hotels, Apartments & Retail",
      "Factories & Printing Presses",
    ],
    relatedProjectSlugs: [
      "leco-werahera-branch-10kva-ups-system",
      "park-land-building-bpo-parallel-10kva-ups-sts",
      "luxury-apartment-ac-thermal-insulation",
    ],
    faqs: [
      {
        question: "Do you repair UPS brands other than Alfa Energy?",
        answer:
          "Yes. Our technicians diagnose and service multiple commercial UPS, solar inverter, air conditioner, and office printer brands across Sri Lanka.",
      },
      {
        question: "What is included in an Annual Maintenance Contract (AMC)?",
        answer:
          "AMCs typically cover scheduled preventive servicing (quarterly or bi-annually), internal cleaning, battery impedance/runtime testing, electrical terminal checks, written asset health reports, and priority breakdown support.",
      },
      {
        question: "How can I book a repair or request an AMC quotation?",
        answer:
          "Click the WhatsApp button to send a quick photo/model name to +94 77 768 8628, or submit your equipment details via our Contact page and our service desk will respond promptly.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech service team, I would like to book a repair / maintenance inspection or request an AMC quote (UPS / AC / Solar Inverter / Printer).",
    isServiceOnly: true,
  },

  {
    slug: "isolation-transformers",
    title: "Isolation Transformers – Single & Three Phase",
    shortTitle: "Isolation Transformers",
    cardSummary:
      "Dry-type air-cooled Single-Phase & Three-Phase Galvanic Isolation Transformers (1 kVA – 1000 kVA) protecting medical, CNC, and IT equipment.",
    cardTag: "Single & Three Phase",
    eyebrow: "Galvanic Electrical Protection",
    headline: "Isolation Transformers",
    headlineAccent: "Single & Three Phase",
    heroDescription:
      "Eliminate neutral-to-earth voltage noise, ground loops, spikes, and harmonic distortion before they reach sensitive equipment. Alfa Energy Tech engineers and supplies dry-type, air-cooled galvanic isolation transformers tailored for hospitals, diagnostic labs, data centers, and industrial automation.",
    accent: "emerald",
    icon: "Cpu",
    heroImage: "/solutions/transformer-hero.jpg",
    heroImageAlt: "Three-phase dry-type galvanic isolation transformer in clean industrial room",
    categorySlug: "isolation-transformer",
    productRangeTitle: "Explore Our Isolation Transformer Product Range",
    productRangeSubtitle:
      "Browse single-phase and three-phase dry-type galvanic isolation transformers (1 kVA – 10 kVA standard & custom ratings up to 1000 kVA).",
    ctaLabel: "Request Custom kVA Quote",
    legacyPath: "/isolation-transformer/",
    seoTitle: "Isolation Transformer Sri Lanka | Single & Three Phase | Alfa Energy Tech",
    seoDescription:
      "Single-phase and three-phase dry-type Galvanic Isolation Transformers (1kVA–1000kVA) in Sri Lanka for medical labs, SNIBE analyzers, UPS output, CNC & industrial machines.",
    keywords: [
      "Isolation Transformer Sri Lanka",
      "Three Phase Isolation Transformer",
      "Single Phase Isolation Transformer",
      "Medical Isolation Transformer Sri Lanka",
      "Galvanic Isolation Transformer",
      "10kVA Isolation Transformer",
      "Dry Type Transformer Sri Lanka",
      "Neutral Earth Noise Filter",
    ],
    stats: [
      { label: "Phase Options", value: "1Φ & 3Φ", detail: "Single & three-phase designs" },
      { label: "Capacity Range", value: "1kVA – 1000kVA", detail: "Standard stock & custom builds" },
      { label: "Cooling Type", value: "Dry-Type (AN)", detail: "Air-cooled indoor safety" },
      { label: "Protection", value: "Galvanic", detail: "Eliminates ground loops & noise" },
    ],
    systemTypesTitle: "Transformer Configurations & Engineering",
    systemTypes: [
      {
        id: "single-phase",
        label: "Single Phase (1Φ)",
        badge: "230V / 230V • Lab & Office",
        headline: "Dedicated Clean Power for Sensitive Benchtop & Lab Loads",
        description:
          "Physically decouples sensitive analyzers, medical instrumentation, studio audio, and precision IT loads from dirty utility neutral-earth voltage and high-frequency spikes.",
        highlights: [
          "Electrostatic copper/aluminum shielding blocks common-mode noise",
          "Reduces neutral-to-ground voltage below strict OEM tolerances",
          "Heavy-duty ventilated powder-coated enclosure on caster wheels",
          "Available in ready-to-ship 1 kVA, 2 kVA, 3 kVA, 6 kVA & 10 kVA",
        ],
        idealFor: "SNIBE & clinical lab analyzers, medical imaging, servers & audio suites",
        specLabel: "Standard Ratings",
        specValue: "1 kVA · 2 kVA · 3 kVA · 6 kVA · 10 kVA",
      },
      {
        id: "three-phase",
        label: "Three Phase (3Φ)",
        badge: "400V / 400V • Industrial",
        headline: "Industrial Harmonic Shielding & Phase Stabilization",
        description:
          "Three-phase dry-type isolation transformers engineered for factories, CNC machining centers, heavy medical scanners, and three-phase Online UPS input/output conditioning.",
        highlights: [
          "Vector group Delta–Star (Dyn11) attenuates triplen harmonics",
          "High short-circuit withstand strength for motor inrush loads",
          "Class F / H high-temperature winding insulation",
          "Custom tap settings for varying voltage ratios upon request",
        ],
        idealFor: "CNC factories, industrial drives, commercial buildings & 3Φ UPS",
        specLabel: "Custom Range",
        specValue: "10 kVA – 1000 kVA Built to Order",
      },
      {
        id: "medical-ups",
        label: "UPS + Isolation Pairing",
        badge: "Hospital Standard",
        headline: "Complete Double-Protected Medical Power Architecture",
        description:
          "Pairing a True Online 0 ms UPS with a matched Galvanic Isolation Transformer creates the gold standard in clinical power safety — exactly as deployed at Lanka Hospitals and premier Sri Lankan laboratories.",
        highlights: [
          "Prevents analyzer error codes caused by neutral-earth leakage",
          "Adds physical safety isolation barrier for operators & patients",
          "Protects sensitive UPS inverter stages from regenerative surges",
          "Delivered as a turnkey tested & commissioned power bay",
        ],
        idealFor: "Pathology labs, ICUs, radiology suites & specialty diagnostic centers",
        specLabel: "Verified Case",
        specValue: "Lanka Hospitals 10 kVA Deployment",
      },
    ],
    benefitsTitle: "Why Galvanic Isolation Matters for Sensitive Hardware",
    benefits: [
      {
        icon: "ShieldCheck",
        title: "Eliminates Ground Loops",
        description: "Breaks direct conductive paths between utility neutral and equipment earth for safer, quieter power.",
      },
      {
        icon: "Cpu",
        title: "Common-Mode Noise Rejection",
        description: "Electrostatic shielding suppresses high-frequency spikes, RF interference, and switching transients.",
      },
      {
        icon: "Zap",
        title: "Inrush & Surge Buffering",
        description: "Magnetic flux coupling naturally dampens sudden grid voltage spikes before they damage costly PCBs.",
      },
      {
        icon: "Thermometer",
        title: "Dry-Type Air-Cooled Safety",
        description: "Zero flammable transformer oil — clean, low-maintenance indoor deployment near critical rooms.",
      },
      {
        icon: "Settings",
        title: "Custom Voltages & Vector Groups",
        description: "Need step-down 400V→200V for Japanese machinery or custom K-factor rating? Built to your exact spec.",
      },
      {
        icon: "Award",
        title: "Load-Tested & Certified",
        description: "Every unit is insulation-tested, ratio-verified, and backed by Alfa Energy Tech engineering support.",
      },
    ],
    specTableTitle: "Typical Technical Specifications",
    specTableHeaders: ["Parameter", "Single Phase (1Φ)", "Three Phase (3Φ)"],
    specRows: [
      { parameter: "Standard Capacity", primary: "1 kVA – 20 kVA", secondary: "10 kVA – 1000 kVA" },
      { parameter: "Input / Output Voltage", primary: "230V / 230V AC (Custom Avail.)", secondary: "400V / 400V AC (Dyn11)" },
      { parameter: "Frequency", primary: "50 / 60 Hz", secondary: "50 / 60 Hz" },
      { parameter: "Insulation Class", primary: "Class F / Class H", secondary: "Class F / Class H" },
      { parameter: "Cooling & Enclosure", primary: "Natural Air-Cooled (Dry-Type)", secondary: "AN / Forced Air (IP20–IP23)" },
    ],
    applications: [
      "Hospital & Diagnostic Laboratories",
      "SNIBE & Clinical Analyzers",
      "CNC & Industrial Robotics",
      "Printing & Packaging Machines",
      "Three-Phase Online UPS Output",
      "Audio, Broadcast & Studios",
      "Telecom & Data Centers",
      "Japanese / US Step-Down Equipment",
    ],
    relatedProjectSlugs: ["lanka-hospitals-10kva-online-ups-isolation-transformer"],
    faqs: [
      {
        question: "Why do medical lab analyzers require an isolation transformer alongside a UPS?",
        answer:
          "Even with a True Online UPS, utility neutral-to-earth voltage fluctuations and electrical noise can trigger measurement drift or fault errors on sensitive diagnostic analyzers. A galvanic isolation transformer creates a clean, isolated reference voltage that meets strict medical OEM standards.",
      },
      {
        question: "Can Alfa Energy Tech build custom voltage or high-kVA transformers?",
        answer:
          "Yes. Beyond our standard 1 kVA – 10 kVA stock units, we engineer custom single-phase and three-phase dry-type isolation and step-down transformers up to 1000 kVA tailored to your machine nameplate specs.",
      },
      {
        question: "Are dry-type isolation transformers safe for indoor installation?",
        answer:
          "Yes — they contain no oil or hazardous coolants, feature ventilated protective enclosures, and are designed specifically for clean indoor placement inside labs, server rooms, and factory floors.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I would like a quotation for a Single / Three-Phase Isolation Transformer.",
  },

  {
    slug: "inverter-solutions",
    title: "Inverter Solutions – Off-Grid & Solar",
    shortTitle: "Inverter Solutions",
    cardSummary:
      "Pure Sine Wave Off-Grid, Hybrid & Grid-Tied Solar Inverters engineered for Sri Lankan homes, offices, and commercial energy independence.",
    cardTag: "Off-Grid & Hybrid Solar",
    eyebrow: "Clean Renewable & Backup Power",
    headline: "Inverter Solutions",
    headlineAccent: "Off-Grid & Solar Hybrid",
    heroDescription:
      "Take control of power cuts and rising electricity tariffs. Alfa Energy Tech delivers Pure Sine Wave Off-Grid Inverters, Smart Hybrid Solar Inverters, and Grid-Tied PV solutions — combining high-efficiency MPPT solar harvesting with dependable battery storage and intelligent monitoring.",
    accent: "amber",
    icon: "Sun",
    heroImage: "/solutions/inverter-hero.jpg",
    heroImageAlt: "Commercial rooftop solar panel array and hybrid solar inverter at twilight",
    categorySlug: "inverters",
    productRangeTitle: "Explore Our Inverter & Solar Product Range",
    productRangeSubtitle:
      "Discover Pure Sine Wave, Off-Grid, and Solar Hybrid Inverters with genuine manufacturer warranty, LKR pricing, and expert system design.",
    ctaLabel: "Request Solar / Inverter Plan",
    legacyPath: "/inverter-solutions/",
    seoTitle: "Solar & Off-Grid Inverters Sri Lanka | Hybrid Pure Sine Wave | Alfa Energy Tech",
    seoDescription:
      "Shop Pure Sine Wave Off-Grid Inverters, Hybrid Solar Inverters (Huawei, Solis, Alfa Energy, Luminous) in Sri Lanka. Professional installation & battery sizing by Alfa Energy Tech.",
    keywords: [
      "Solar Inverter Sri Lanka",
      "Off Grid Inverter Sri Lanka",
      "Pure Sine Wave Inverter Colombo",
      "Hybrid Solar Inverter Sri Lanka",
      "Huawei Solar Inverter Sri Lanka",
      "5kW Solar Hybrid Inverter",
      "Luminous Inverter Sri Lanka",
      "Home Backup Inverter",
    ],
    stats: [
      { label: "Waveform", value: "Pure Sine", detail: "Safe for ACs, fridges & TVs" },
      { label: "MPPT Efficiency", value: "Up to 98.4%", detail: "Maximum daily solar harvest" },
      { label: "Topologies", value: "3 Modes", detail: "Off-Grid · Hybrid · On-Grid" },
      { label: "Warranty", value: "Up to 10 Yrs", detail: "OEM backed reliability" },
    ],
    systemTypesTitle: "Choose the Right Inverter Architecture",
    systemTypes: [
      {
        id: "off-grid",
        label: "Off-Grid / Home Backup",
        badge: "Pure Sine • Battery First",
        headline: "Reliable Pure Sine Wave Backup Without Grid Dependency",
        description:
          "Ideal for homes, apartments, shops, and remote locations facing frequent outages. Converts stored battery power (and optional solar input) into clean household AC power — quietly replacing noisy fuel generators.",
        highlights: [
          "Runs fans, lights, routers, TVs, computers & refrigeration silently",
          "Fast intelligent battery charger recovers quickly when grid returns",
          "Zero fuel, zero fumes, zero daily generator maintenance",
          "LCD diagnostics show load %, battery charge & utility status",
        ],
        idealFor: "Homes, villas, retail shops, clinics & remote sites",
        specLabel: "Typical Range",
        specValue: "1 kW · 1.8 kVA · 3 kVA · 5 kW",
      },
      {
        id: "hybrid",
        label: "Solar Hybrid",
        badge: "Solar + Battery + Grid",
        headline: "Slash Utility Bills & Stay Powered During Blackouts",
        description:
          "Hybrid solar inverters combine high-efficiency MPPT solar charging, intelligent battery backup, and CEB/LECO grid export in a single smart cabinet — automatically routing free solar power where you need it most.",
        highlights: [
          "Seamless daytime solar self-consumption & night battery discharge",
          "Zero-stress blackout backup for essential household/office circuits",
          "App-based cloud monitoring of kWh generation & savings",
          "Supports future lithium or deep-cycle battery expansion",
        ],
        idealFor: "Smart residences, corporate offices, pharmacies & clinics",
        specLabel: "Featured Brand",
        specValue: "Huawei SUN2000 & Alfa Energy",
      },
      {
        id: "on-grid",
        label: "Grid-Tied Commercial PV",
        badge: "Net Metering / Plus",
        headline: "High-Yield Commercial Rooftop Solar Generation",
        description:
          "Built for maximum return on investment under Sri Lanka’s Net Metering, Net Accounting, and Net Plus tariffs. Multi-MPPT tracking maximizes generation across complex roof orientations.",
        highlights: [
          "High conversion efficiency up to 98.4%+ with dual/multi MPPT",
          "Integrated DC/AC surge protection & anti-islanding safety",
          "Real-time fault alerts and remote string analytics",
          "End-to-end engineering, utility paperwork & commissioning",
        ],
        idealFor: "Factories, warehouses, hotels, commercial plazas & large homes",
        specLabel: "Proven Deployments",
        specValue: "6 kW & Commercial Solis Arrays",
      },
    ],
    benefitsTitle: "Why Upgrade to Alfa Energy Inverter Systems",
    benefits: [
      {
        icon: "Sun",
        title: "Lower Monthly Electricity Bills",
        description: "Harness Sri Lanka’s abundant year-round sunshine to offset expensive peak grid tariff units.",
      },
      {
        icon: "Zap",
        title: "True Pure Sine Wave Safety",
        description: "Clean sinusoidal AC output prevents motor humming, overheating, and damage to inverter appliances.",
      },
      {
        icon: "BatteryCharging",
        title: "Silent Generator Alternative",
        description: "Instant automatic backup with zero petrol/diesel queues, noise, or exhaust fumes.",
      },
      {
        icon: "Gauge",
        title: "Cloud Telemetry & Insights",
        description: "Track live load, solar yield, battery reserve, and savings directly from your smartphone.",
      },
      {
        icon: "ShieldCheck",
        title: "Built-In Protection Suite",
        description: "Guards against overload, short circuit, reverse polarity, deep battery drain, and grid surges.",
      },
      {
        icon: "Award",
        title: "Certified Design & Aftercare",
        description: "Professional roof assessment, safe DC/AC cabling, warranty handling, and long-term maintenance.",
      },
    ],
    specTableTitle: "Inverter Type Comparison",
    specTableHeaders: ["Feature", "Off-Grid / Backup", "Solar Hybrid", "Grid-Tied (On-Grid)"],
    specRows: [
      { parameter: "Works During Blackout", primary: "Yes (Battery)", secondary: "Yes (Solar + Battery)", tertiary: "No (Auto Shutdown)" },
      { parameter: "Solar Panel Compatible", primary: "Optional / MPPT Models", secondary: "Yes (Built-In)", tertiary: "Yes (Core Purpose)" },
      { parameter: "Battery Required", primary: "Yes", secondary: "Recommended / Ready", tertiary: "No" },
      { parameter: "CEB / LECO Export", primary: "No", secondary: "Yes (Grid-Interactive)", tertiary: "Yes (Primary ROI)" },
    ],
    applications: [
      "Modern Homes & Luxury Villas",
      "Work-From-Home Offices",
      "Commercial Rooftop Solar Plants",
      "Retail Shops & Pharmacies",
      "Eco-Resorts & Remote Cabins",
      "Warehouses & Light Factories",
      "Medical Clinics & Labs",
      "Apartments (Silent Backup)",
    ],
    relatedProjectSlugs: [
      "6kw-single-phase-solar-installation-project",
      "solis-smart-grid-solar-installation",
    ],
    faqs: [
      {
        question: "Will a Pure Sine Wave inverter safely run my refrigerator, fans, and Wi-Fi?",
        answer:
          "Yes — Pure Sine Wave output mirrors clean utility electricity, so inductive motors (fans, refrigerators, water pumps) and sensitive electronics run quietly without overheating or humming.",
      },
      {
        question: "What is the advantage of a Hybrid Solar Inverter over a Grid-Tied inverter?",
        answer:
          "A standard Grid-Tied inverter automatically shuts down during a utility power cut for safety. A Hybrid inverter combines solar export benefits with battery storage, keeping your essential circuits running seamlessly even when the grid fails.",
      },
      {
        question: "Can Alfa Energy Tech pair the right battery bank with my inverter?",
        answer:
          "Yes. We calculate your exact appliance wattage and desired backup hours to supply a properly matched deep-cycle battery bank, DC breakers, and clean installation.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I would like advice and pricing on Off-Grid / Hybrid Solar Inverter Solutions.",
  },

  {
    slug: "air-conditioning-solutions",
    title: "Air Conditioning Solutions (AC's)",
    shortTitle: "Air Conditioning Solutions",
    cardSummary:
      "Complete HVAC supply, installation & maintenance — Split, 4-Way Ceiling Cassette, Ducted/Ductable & Multi-Zone VRF/VRV climate control systems.",
    cardTag: "Split · Cassette · Ducted · VRF",
    eyebrow: "Precision Climate Control & HVAC",
    headline: "Air Conditioning Solutions",
    headlineAccent: "Engineered for Comfort & Efficiency",
    heroDescription:
      "From single-room inverter comfort to multi-floor commercial climate engineering. Alfa Energy Tech delivers end-to-end air conditioning supply, duct fabrication, acoustic & thermal insulation, commissioning, and ongoing servicing across Split, Ceiling Cassette, Ducted, and VRF/VRV systems in Sri Lanka.",
    accent: "emerald",
    icon: "Wind",
    heroImage: "/solutions/hvac-hero.jpg",
    heroImageAlt: "Modern luxury commercial office featuring concealed ducted and ceiling cassette air conditioning",
    categorySlug: "air-condition",
    productRangeTitle: "Explore Our Air Conditioning Solutions",
    productRangeSubtitle:
      "Every commercial HVAC and server-room cooling deployment is heat-load calculated to match your exact space. Explore available models or request a tailored site survey & LKR quotation.",
    ctaLabel: "Request Site Heat-Load Survey",
    legacyPath: "/air-conditioning-solutions/",
    seoTitle: "Air Conditioning & HVAC Solutions Sri Lanka | Split, Cassette, Ducted, VRF | Alfa Energy Tech",
    seoDescription:
      "Supply, installation, duct insulation & maintenance of Split, Ceiling Cassette, Ducted, and VRF/VRV Air Conditioning systems in Sri Lanka. Commercial & residential HVAC by Alfa Energy Tech.",
    keywords: [
      "Air Conditioning Sri Lanka",
      "HVAC Solutions Colombo",
      "VRF VRV System Sri Lanka",
      "Ceiling Cassette AC Installation",
      "Ducted AC Sri Lanka",
      "Server Room Air Conditioning",
      "AC Duct Thermal Insulation",
      "Commercial AC Contractor Sri Lanka",
    ],
    stats: [
      { label: "System Types", value: "4 Architectures", detail: "Split · Cassette · Ducted · VRF" },
      { label: "Service Scope", value: "End-to-End", detail: "Design · Install · Insulate · AMC" },
      { label: "Efficiency", value: "Inverter Ready", detail: "Reduced kWh operating cost" },
      { label: "Applications", value: "Home to Tower", detail: "Residential & commercial HVAC" },
    ],
    systemTypesTitle: "Air Conditioning Configurations We Supply & Install",
    systemTypes: [
      {
        id: "split",
        label: "Wall Split Systems",
        badge: "Residential & Office",
        headline: "Whisper-Quiet Inverter Cooling for Everyday Spaces",
        description:
          "Energy-saving wall-mounted inverter split systems delivering rapid cooling, clean air filtration, and quiet operation for bedrooms, executive offices, cabins, and compact server rooms.",
        highlights: [
          "High-efficiency inverter compressors cut monthly electricity bills",
          "Clean concealed copper piping, drain routing & weatherproof brackets",
          "Ideal for individual rooms, apartments & small retail shops",
          "Full warranty backed by Alfa Energy Tech service support",
        ],
        idealFor: "Homes, apartments, cabins, clinics & small offices",
        specLabel: "Typical Range",
        specValue: "9,000 – 24,000+ BTU/h",
      },
      {
        id: "cassette",
        label: "Ceiling Cassette (4-Way)",
        badge: "Commercial Spaces",
        headline: "Uniform 360° Airflow Hidden Flush in False Ceilings",
        description:
          "Flush-mounted 4-way ceiling cassette systems eliminate hot spots across wide open-plan offices, showrooms, lobbies, and restaurants while preserving sleek architectural interiors.",
        highlights: [
          "360° directional louver sweep ensures even room temperatures",
          "Built-in condensate lift pump simplifies ceiling drainage",
          "Space-saving concealed design leaves all wall space free",
          "Wired wall thermostat & central control compatibility",
        ],
        idealFor: "Showrooms, open offices, banks, restaurants & conference halls",
        specLabel: "Typical Range",
        specValue: "18,000 – 60,000 BTU/h",
      },
      {
        id: "ducted",
        label: "Ducted & Insulation",
        badge: "Concealed • Architectural",
        headline: "Silent Concealed Cooling With Acoustic & Thermal Ducting",
        description:
          "High-capacity concealed ductable HVAC systems paired with precision sheet-metal duct fabrication, closed-cell thermal insulation, acoustic lining, and airflow balancing — ideal for luxury apartments and modern commercial floors.",
        highlights: [
          "Invisible slot diffusers blend seamlessly into luxury ceilings",
          "Thermal & acoustic insulation prevents condensation & energy loss",
          "Custom plenum fabrication and static pressure balancing",
          "Proven luxury apartment complex execution in Colombo",
        ],
        idealFor: "Luxury apartments, hotels, corporate floors & event venues",
        specLabel: "Verified Case",
        specValue: "Luxury Apartment Duct Insulation",
      },
      {
        id: "vrf",
        label: "VRF / VRV Multi-Zone",
        badge: "Enterprise Smart HVAC",
        headline: "Intelligent Multi-Zone Control From One Outdoor Array",
        description:
          "Variable Refrigerant Flow (VRF/VRV) systems deliver independent temperature zoning for dozens of rooms simultaneously using modulated inverter efficiency and minimal outdoor footprint.",
        highlights: [
          "Individual room thermostats powered by unified high-COP outdoor units",
          "Dramatic part-load energy savings across multi-story buildings",
          "Long refrigerant piping runs suit complex commercial layouts",
          "Centralized BMS/scheduling integration & predictive diagnostics",
        ],
        idealFor: "Multi-floor offices, hospitals, boutique hotels & commercial towers",
        specLabel: "Architecture",
        specValue: "Scalable Multi-Zone Commercial",
      },
    ],
    benefitsTitle: "Complete Turnkey Climate Engineering",
    benefits: [
      {
        icon: "Thermometer",
        title: "Accurate Heat-Load Calculation",
        description: "Right-sized BTUs prevent weak cooling, excess humidity, and oversized electricity bills.",
      },
      {
        icon: "Settings",
        title: "Precision Piping & Insulation",
        description: "Nitrogen-purged brazing, pressure testing, vacuuming, and high-grade thermal/acoustic duct insulation.",
      },
      {
        icon: "Zap",
        title: "Lower Energy Consumption",
        description: "Modern inverter & VRF technologies cut operating costs significantly under Sri Lankan tariffs.",
      },
      {
        icon: "ShieldCheck",
        title: "Server-Room Ready Reliability",
        description: "Stable temperature control protects your UPS batteries, switches, and rack servers from overheating.",
      },
      {
        icon: "Wrench",
        title: "Dedicated Servicing & AMC",
        description: "Routine chemical washes, drain flushing, and priority repairs keep systems efficient year-round.",
      },
      {
        icon: "Award",
        title: "Clean Architectural Finish",
        description: "Neat trunking, flush ceiling alignment, and thorough commissioning before final handover.",
      },
    ],
    specTableTitle: "Choosing the Right AC System for Your Space",
    specTableHeaders: ["System Type", "Best Environment", "Key Advantage"],
    specRows: [
      { parameter: "Wall Split (Inverter)", primary: "Homes, Cabins, Small Offices", secondary: "Fast install, quiet & affordable" },
      { parameter: "Ceiling Cassette (4-Way)", primary: "Showrooms, Banks, Open Offices", secondary: "Even 360° airflow, saves wall space" },
      { parameter: "Ducted / Ductable", primary: "Luxury Apartments, Hotels, Halls", secondary: "Hidden linear diffusers & silent air" },
      { parameter: "VRF / VRV Multi-Zone", primary: "Commercial Towers, Hospitals", secondary: "Independent zoning & peak efficiency" },
    ],
    applications: [
      "Server Rooms & Data Centers",
      "Corporate Offices & Boardrooms",
      "Luxury Apartments & Villas",
      "Hospitals & Medical Clinics",
      "Banks & Retail Showrooms",
      "Hotels, Lounges & Restaurants",
      "Conference & Banquet Halls",
      "Multi-Floor Commercial Buildings",
    ],
    relatedProjectSlugs: ["luxury-apartment-ac-thermal-insulation"],
    faqs: [
      {
        question: "Do you provide both AC supply and complete installation including ducting?",
        answer:
          "Yes — Alfa Energy Tech handles complete turnkey HVAC execution: heat-load assessment, equipment supply, refrigerant piping, duct fabrication, thermal and acoustic insulation, commissioning, and after-sales servicing.",
      },
      {
        question: "Why is proper thermal and acoustic duct insulation important?",
        answer:
          "Quality insulation prevents cooled air from warming up inside ceiling voids, stops moisture condensation/ceiling staining, and dampens airflow vibration noise for quiet luxury interiors.",
      },
      {
        question: "Can I get a custom quotation for a multi-room or commercial AC project?",
        answer:
          "Yes. Share your floor plan or room dimensions via WhatsApp (+94 77 768 8628) or our Contact page to schedule a site assessment and detailed LKR quotation.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I would like a site survey and quotation for Air Conditioning / HVAC Solutions.",
    isServiceOnly: true,
  },
];

export const UPS_SUB_SOLUTIONS: EnergySolution[] = [
  {
    slug: "online-ups-systems",
    title: "Online UPS Systems – True Online Double Conversion",
    shortTitle: "Online UPS Systems",
    cardSummary:
      "True Online Double-Conversion UPS architectures (1 kVA – 100+ kVA & Modular up to 25 MW) delivering 0 ms transfer time and pure sine wave power.",
    cardTag: "True Online • 0 ms",
    eyebrow: "True Online Double-Conversion UPS",
    headline: "Online UPS Systems",
    headlineAccent: "Reliable Protection for Critical Applications",
    heroDescription:
      "In today’s always-connected world, uninterrupted power is essential for business continuity. Built with true online double-conversion technology, Alfa Energy Online UPS systems deliver continuous, clean pure sine-wave electricity with zero transfer time — safeguarding IT infrastructure, data centers, server rooms, telecom networks, healthcare diagnostics, and industrial automation.",
    heroBullets: [
      "Single-Phase Alfa Energy Neo Plus (1 kVA – 10 kVA) Tower & Rackmount RT models.",
      "Three-Phase Enterprise & Modular Online UPS (10 kVA – 100 kVA+ up to 25 MW, 3In/1Out & 3In/3Out).",
      "Active Power Factor Correction (up to 0.99) with up to 95.5% Online / 98.5% ECO efficiency.",
    ],
    accent: "amber",
    icon: "Zap",
    heroImage: "/solutions/online-ups-hero.jpg?v=2",
    heroImageAlt: "Alfa Energy Neo Plus, ABB & Rackmount True Online Double-Conversion UPS Family in Enterprise Data Center",
    categorySlug: "ups",
    topologyFilter: "True Online UPS",
    parentSolution: {
      title: "Uninterrupted Power Supply (UPS)",
      slug: "uninterrupted-power-supply",
    },
    subSolutions: [
      { label: "Also Explore: Line-Interactive UPS (650VA – 3KVA)", slug: "line-interactive-ups" },
    ],
    productRangeTitle: "Explore Our Online UPS Product Range",
    productRangeSubtitle:
      "Compare genuine Alfa Energy Neo Plus and Kstar True Online Double-Conversion UPS models in Sri Lanka with live LKR pricing, official warranty, and downloadable PDF datasheets.",
    ctaLabel: "Request Online UPS Sizing & Quote",
    legacyPath: "/online-ups-systems-true-online-ups-system/",
    seoTitle: "Reliable Online UPS Systems in Sri Lanka – True Online Double Conversion",
    seoDescription:
      "Ensure zero downtime with the best True Online Double Conversion UPS Systems (1kVA–100kVA+) from Alfa Energy Tech in Sri Lanka. 0 ms transfer time, Pure Sine Wave, APFC 0.99 & official warranty.",
    keywords: [
      "Online UPS Sri Lanka",
      "True Online Double Conversion UPS Sri Lanka",
      "Alfa Energy Neo Plus Online UPS",
      "1kVA 2kVA 3kVA 6kVA 10kVA Online UPS Price Sri Lanka",
      "Three Phase Online UPS Sri Lanka",
      "Server Room Online UPS Colombo",
      "Rackmount Online UPS Sri Lanka",
      "Static Transfer Switch STS Sri Lanka",
    ],
    stats: [
      { label: "Transfer Time", value: "0 ms", detail: "Zero-interruption double conversion" },
      { label: "Capacity Scale", value: "1kVA – 25MW", detail: "1Φ Neo Plus to 3Φ Modular" },
      { label: "Input APFC", value: "Up to 0.99", detail: "Up to 95.5%–98.5% efficiency" },
      { label: "Output Wave", value: "Pure Sine", detail: "Clean <2% THD regulated AC" },
    ],
    systemTypesTitle: "True Online UPS Series & Architectures",
    systemTypes: [
      {
        id: "neo-plus-1p",
        label: "Single Phase (1KVA – 10KVA)",
        badge: "Alfa Energy Neo Plus • Tower & RT",
        headline: "Alfa Energy NEO Plus – 1KVA to 10KVA Single-Phase Online UPS",
        description:
          "The Alfa Energy Neo Plus Series delivers advanced Pure Sine Wave High-Frequency True Online UPS protection from 1 kVA to 10 kVA. Engineered with Active Power Factor Correction (APFC up to 0.99) and soft-switch inverter stages, it handles wide 110–300V Sri Lankan grid swings effortlessly without touching battery reserves.",
        highlights: [
          "True AC→DC→AC double conversion with 0 ms transfer time",
          "Unity / High Output Power Factor (1 kVA = 1 kW on Neo Plus series)",
          "Available in compact Tower and 19-inch Rackmount (Neo Plus RT) chassis",
          "Compatible with internal packs or extended external VRLA battery banks",
        ],
        idealFor: "Server rooms, clinical analyzers, banking branches, telecom edge & workstations",
        specLabel: "Standard Ratings",
        specValue: "1 kVA · 2 kVA · 3 kVA · 6 kVA · 10 kVA",
      },
      {
        id: "three-phase-online",
        label: "Three Phase (10KVA – 25MW)",
        badge: "3In/1Out & 3In/3Out • Enterprise",
        headline: "High-Capacity Three-Phase & Modular Online UPS Systems",
        description:
          "Scalable industrial and data-center three-phase Online UPS architectures (Alfa Energy 3P, Kstar, and modular enterprise systems) engineered for heavy balanced/unbalanced loads, generator compatibility, and mission-critical facility backbones.",
        highlights: [
          "Available in 3-Phase In / 1-Phase Out and 3-Phase In / 3-Phase Out topologies",
          "Hot-swappable modular power building blocks for pay-as-you-grow redundancy",
          "Smart DSP digital control with SNMP, Modbus, and dry-contact telemetry",
          "Pairs seamlessly with dry-type galvanic isolation transformers",
        ],
        idealFor: "Tier-3 data centers, hospitals, industrial automation, CNC & commercial towers",
        specLabel: "Enterprise Range",
        specValue: "10 kVA – 100 kVA+ up to 25 MW",
      },
      {
        id: "sts-parallel",
        label: "Parallel N+1 & STS",
        badge: "16A – 32A+ Redundancy",
        headline: "Zero Single-Point-of-Failure Power Bus & Static Transfer",
        description:
          "For facilities where downtime is not an option, Alfa Energy Tech engineers parallel redundant Online UPS systems paired with external maintenance bypass panels and Alfa Energy 16A–32A high-speed Static Transfer Switches (STS).",
        highlights: [
          "Active N+1 load sharing across parallel Online UPS cabinets",
          "Sub-millisecond automatic dual-source failover for single-corded IT loads",
          "Wrap-around maintenance bypass allows zero-downtime technician servicing",
          "Custom-engineered DC battery racks for seamless generator bridging",
        ],
        idealFor: "24/7 BPO operations, core network hubs, ICU suites & financial institutions",
        specLabel: "Availability",
        specValue: "99.99% Uptime Redundancy",
      },
    ],
    benefitsTitle: "Key Features of Alfa Energy Online UPS Systems",
    benefits: [
      {
        icon: "Zap",
        title: "Zero Transfer Time (0 ms)",
        description: "Continuous double-conversion ensures sensitive servers and medical diagnostics never experience even a millisecond dip.",
      },
      {
        icon: "ShieldCheck",
        title: "Complete Grid Isolation",
        description: "Regenerates a fresh, clean pure sine wave while blocking surges, lightning spikes, brownouts, and frequency drift.",
      },
      {
        icon: "Gauge",
        title: "APFC 0.99 & High Efficiency",
        description: "Soft-switch IGBT design achieves up to 95.5% online efficiency (up to 98.5% ECO mode), lowering heat and electricity bills.",
      },
      {
        icon: "BatteryCharging",
        title: "Extended Battery Autonomy",
        description: "Configurable high-rate chargers support external deep-cycle VRLA cabinets from 15 minutes to 8+ hours of runtime.",
      },
      {
        icon: "Cpu",
        title: "Smart LCD & Remote SNMP",
        description: "Real-time load %, battery health, fault logs, and optional network SNMP cards for unattended server shutdown.",
      },
      {
        icon: "Award",
        title: "Official Warranty & AMC Support",
        description: "Backed by Alfa Energy Tech Dehiwala showroom, genuine spare boards, load-bank testing, and islandwide engineering SLA.",
      },
    ],
    specTableTitle: "Alfa Energy Online UPS Technical Overview",
    specTableHeaders: ["Parameter", "Single-Phase (Neo Plus)", "Three-Phase / Modular"],
    specRows: [
      { parameter: "Capacity Range", primary: "1 kVA – 10 kVA (Tower / RT)", secondary: "10 kVA – 100 kVA+ (Up to 25 MW)" },
      { parameter: "Topology", primary: "True Online Double-Conversion", secondary: "True Online Double-Conversion" },
      { parameter: "Transfer Time", primary: "0 ms (Utility ↔ Battery)", secondary: "0 ms (Utility ↔ Battery)" },
      { parameter: "Input Voltage Window", primary: "110 – 300 VAC Wide Window", secondary: "304 – 478 VAC (3Φ + N + PE)" },
      { parameter: "Input / Output PF", primary: "APFC ≥ 0.99 / Output PF up to 1.0", secondary: "APFC ≥ 0.99 / Output PF 0.9 – 1.0" },
      { parameter: "Output Waveform", primary: "Pure Sine Wave (<2% Linear THD)", secondary: "Pure Sine Wave (<2% Linear THD)" },
    ],
    applications: [
      "Enterprise Data Centers & Server Rooms",
      "Hospital ICUs & Lab Analyzers",
      "24/7 BPO & Telecom Core Racks",
      "Banking & Financial Infrastructure",
      "Industrial PLC, CNC & Printing Presses",
      "National Power & Utility Branches",
      "Broadcast, Studio & Security Command",
      "Generator-Backed Commercial Facilities",
    ],
    relatedProjectSlugs: [
      "lanka-hospitals-10kva-online-ups-isolation-transformer",
      "park-land-building-bpo-parallel-10kva-ups-sts",
      "leco-werahera-branch-10kva-ups-system",
    ],
    faqs: [
      {
        question: "Why choose a True Online Double-Conversion UPS instead of a standard UPS?",
        answer:
          "Unlike standby or line-interactive units that pass grid power through until an outage occurs, a True Online UPS continuously converts incoming AC to DC and regenerates clean, regulated Pure Sine Wave AC with 0 ms transfer time — eliminating sags, surges, harmonic noise, and generator frequency instability.",
      },
      {
        question: "Can Alfa Energy Neo Plus Online UPS units run securely with a standby generator?",
        answer:
          "Yes. Their wide input voltage and frequency window plus Active Power Factor Correction (0.99) absorb generator voltage/frequency fluctuations cleanly without nuisance battery switching.",
      },
      {
        question: "Do you supply external battery banks and installation for 6 kVA, 10 kVA, and 3-Phase Online UPS?",
        answer:
          "Yes. Our Colombo engineering team sizes custom VRLA battery cabinets for your exact backup-hour target and delivers full on-site cabling, bypass switchgear, testing, and preventive AMC.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I would like sizing advice and LKR pricing for a True Online Double-Conversion UPS system.",
  },

  {
    slug: "line-interactive-ups",
    title: "Line-Interactive UPS Systems – Smart AVR Backup",
    shortTitle: "Line-Interactive UPS",
    cardSummary:
      "Cost-effective 650VA – 3000VA Line-Interactive UPS systems with built-in Automatic Voltage Regulation (AVR) for offices, PCs, CCTV, POS, and home networks.",
    cardTag: "Smart AVR • 650VA – 3KVA",
    eyebrow: "Smart AVR Voltage Stabilization",
    headline: "Line-Interactive UPS",
    headlineAccent: "Smart Protection for Everyday Operations",
    heroDescription:
      "Alfa Energy Line-Interactive UPS systems provide dependable, energy-efficient power backup where voltage fluctuations and short outages are common. Equipped with Automatic Voltage Regulation (AVR), they correct high and low utility voltages without draining battery power — protecting offices, workstations, networking equipment, CCTV security systems, retail POS counters, and home offices across Sri Lanka.",
    heroBullets: [
      "Alfa Energy SLine Series (650VA, 1.2KVA, 2KVA & 3KVA) plus Kstar Micro series.",
      "Built-in Boost & Buck AVR stabilizes brownouts and surges without switching to battery.",
      "Fast 4–8 ms transfer time, quiet compact footprint, and intelligent battery charging.",
    ],
    accent: "emerald",
    icon: "Zap",
    heroImage: "/solutions/line-interactive-hero.jpg",
    heroImageAlt: "Alfa Energy SLine 650VA to 3KVA Line-Interactive UPS Family in Sri Lanka",
    categorySlug: "ups",
    topologyFilter: "Line-Interactive UPS",
    parentSolution: {
      title: "Uninterrupted Power Supply (UPS)",
      slug: "uninterrupted-power-supply",
    },
    subSolutions: [
      { label: "Need 0 ms Server/Medical Power? Explore Online UPS", slug: "online-ups-systems" },
    ],
    productRangeTitle: "Explore Our Line-Interactive UPS Product Range",
    productRangeSubtitle:
      "Shop genuine Alfa Energy SLine and Kstar Line-Interactive UPS models (650VA – 3KVA) in Sri Lanka with live LKR pricing, official warranty, and instant delivery.",
    ctaLabel: "Request Line-Interactive UPS Quote",
    legacyPath: "/line-interactive-ups/",
    seoTitle: "Reliable Line Interactive UPS System (650VA – 3KVA AVR)",
    seoDescription:
      "Protect your home & office electronics from power cuts and voltage fluctuations. Shop top quality Alfa Energy SLine Line-Interactive UPS Systems (650VA–3KVA) with AVR in Sri Lanka.",
    keywords: [
      "Line Interactive UPS Sri Lanka",
      "650VA UPS Price Sri Lanka",
      "1.2KVA UPS Sri Lanka",
      "2KVA 3KVA Line Interactive UPS",
      "Alfa Energy SLine UPS",
      "Computer UPS Colombo",
      "CCTV and Router Backup UPS Sri Lanka",
      "AVR UPS System Sri Lanka",
    ],
    stats: [
      { label: "Capacity Range", value: "650VA – 3KVA", detail: "Alfa Energy SLine & Kstar series" },
      { label: "Voltage Control", value: "Boost & Buck AVR", detail: "Stabilizes without battery drain" },
      { label: "Transfer Time", value: "4 – 8 ms", detail: "Rapid seamless PC & router hold-up" },
      { label: "Operation", value: "Compact & Quiet", detail: "Ideal for desks, POS & SOHO" },
    ],
    systemTypesTitle: "Alfa Energy SLine & Line-Interactive Configurations",
    systemTypes: [
      {
        id: "sline-compact",
        label: "650VA – 1.2KVA (Desktop & SOHO)",
        badge: "SLine 650VA / 1200VA",
        headline: "Everyday Desktop, Wi-Fi Router & Home-Office Backup",
        description:
          "Compact, silent, and plug-and-play protection engineered for single desktop workstations, laptops, fiber routers, ONTs, biometric terminals, and retail billing counters.",
        highlights: [
          "Alfa SLine 650VA/390W & 1.2KVA/720W plus Kstar Micro 1200VA options",
          "Automatic Voltage Regulation (AVR) guards against daily CEB/LECO brownouts",
          "Cold-start capability and automatic self-restart when grid power returns",
          "Off-mode smart charging keeps internal sealed VRLA battery topped up",
        ],
        idealFor: "Desktop PCs, Work-From-Home setups, Wi-Fi routers, POS terminals & alarms",
        specLabel: "Popular Models",
        specValue: "650 VA (390W) · 1.2 kVA (720W)",
      },
      {
        id: "sline-pro",
        label: "2KVA – 3KVA (Office & CCTV)",
        badge: "SLine 2000VA / 3000VA",
        headline: "Higher-Wattage Protection for Multi-PC Pods, NVR & Small Racks",
        description:
          "Higher-capacity Alfa Energy SLine 2KVA (1.2KW) and 3KVA (1.8KW) Line-Interactive towers built to hold up multi-workstation clusters, 16/32-channel CCTV NVR security setups, network switches, and small office servers.",
        highlights: [
          "Dual internal high-rate 12V VRLA battery architecture for longer hold-up",
          "Clear status indicators for AC Normal, Battery Backup & Overload",
          "Built-in surge, spike, short-circuit, and deep-discharge protection",
          "Universal outlet compatibility for quick office deployment",
        ],
        idealFor: "Multi-PC office clusters, CCTV & access control rooms, clinics & retail branches",
        specLabel: "Popular Models",
        specValue: "2 kVA (1.2 kW) · 3 kVA (1.8 kW)",
      },
      {
        id: "avr-advantage",
        label: "How Smart AVR Saves Batteries",
        badge: "Voltage Stabilization",
        headline: "Corrects High & Low Grid Voltage Without Draining Battery Cycles",
        description:
          "Standard standby UPS units switch to battery every time voltage dips, wearing out batteries rapidly. Alfa Energy Line-Interactive UPS units use an autotransformer Boost & Buck AVR stage to step low voltage up and high voltage down while keeping your battery at 100% reserve for real blackouts.",
        highlights: [
          "Significantly extends internal VRLA battery service life in Sri Lanka",
          "High energy efficiency with minimal heat and low standby power draw",
          "Microprocessor-controlled voltage sensing for reliable failover",
          "Easy plug-and-play maintenance with local replacement batteries in stock",
        ],
        idealFor: "Areas with frequent evening voltage drops or industrial line fluctuations",
        specLabel: "Key Benefit",
        specValue: "Longer Battery Life & Lower Cost",
      },
    ],
    benefitsTitle: "Key Features of Alfa Energy Line-Interactive UPS",
    benefits: [
      {
        icon: "Gauge",
        title: "Automatic Voltage Regulation (AVR)",
        description: "Stabilizes brownouts and over-voltages continuously without unnecessary battery discharge.",
      },
      {
        icon: "Zap",
        title: "Fast 4–8 ms Transfer Time",
        description: "Switches to battery power instantaneously during blackouts so PCs, routers, and POS systems stay running.",
      },
      {
        icon: "ShieldCheck",
        title: "Surge & Spike Defense",
        description: "Protects delicate motherboards, power supplies, and CCTV cameras against sudden grid transients.",
      },
      {
        icon: "BatteryCharging",
        title: "Smart Battery Charging",
        description: "Charges even while the unit is switched off and guards against overcharge or deep discharge.",
      },
      {
        icon: "Clock",
        title: "Compact & Quiet Operation",
        description: "Space-saving tower footprint engineered for quiet placement beside desks, reception counters, and studios.",
      },
      {
        icon: "Award",
        title: "Genuine Alfa Warranty & Spares",
        description: "Backed by Alfa Energy Tech Colombo showroom warranty, fresh replacement batteries, and local technical care.",
      },
    ],
    specTableTitle: "Alfa Energy SLine Line-Interactive Series Specifications",
    specTableHeaders: ["Specification", "SLine 650VA / 1.2KVA", "SLine 2KVA / 3KVA"],
    specRows: [
      { parameter: "Rated Capacity", primary: "650VA (390W) / 1200VA (720W)", secondary: "2000VA (1200W) / 3000VA (1800W)" },
      { parameter: "UPS Topology", primary: "Line-Interactive with Boost & Buck AVR", secondary: "Line-Interactive with Boost & Buck AVR" },
      { parameter: "Transfer Time", primary: "4 – 8 ms Typical", secondary: "4 – 8 ms Typical" },
      { parameter: "Output Waveform (Battery)", primary: "Simulated Sine Wave", secondary: "Simulated Sine Wave" },
      { parameter: "Protection Suite", primary: "Overload, Short-Circuit, Surge & Discharge", secondary: "Overload, Short-Circuit, Surge & Discharge" },
    ],
    applications: [
      "Office Desktops & Workstations",
      "Home Offices & Wi-Fi / Fiber Routers",
      "CCTV DVR / NVR Security Systems",
      "Supermarket & Retail POS Counters",
      "Small Business Networking Switches",
      "Pharmacy & Clinic Reception Desks",
      "Biometric Access & Attendance Panels",
      "Gaming PCs & Creator Desks",
    ],
    relatedProjectSlugs: [
      "leco-maharagama-branch-10kva-ups-system",
      "excell-grafi-neo-plus-10kva-ups-installation",
    ],
    faqs: [
      {
        question: "What equipment is a Line-Interactive UPS best suited for?",
        answer:
          "Line-Interactive UPS systems (650VA – 3KVA) are ideal for desktop computers, monitors, Wi-Fi routers, CCTV NVR systems, network switches, and retail POS terminals — offering smart AVR voltage stabilization at an affordable cost.",
      },
      {
        question: "When should I choose a Line-Interactive UPS vs. a True Online UPS?",
        answer:
          "Choose Line-Interactive for everyday PCs, routers, CCTV, and POS terminals. If you are protecting mission-critical servers, medical laboratory analyzers, 3-phase industrial machines, or sensitive equipment on an unstable generator, choose our 0 ms True Online Double-Conversion UPS series.",
      },
      {
        question: "How long will a Line-Interactive UPS power my PC or Wi-Fi router during a blackout?",
        answer:
          "A typical desktop PC + monitor receives 15 to 35 minutes of backup (ample time to work through short cuts or save files safely), while a lightweight Wi-Fi router + fiber ONT can run for several hours depending on the VA rating.",
      },
    ],
    whatsappPrompt:
      "Hi Alfa Energy Tech team, I would like pricing and advice on an Alfa Energy Line-Interactive UPS (650VA – 3KVA).",
  },
];

export const ALL_SOLUTIONS: EnergySolution[] = [...ENERGY_SOLUTIONS, ...UPS_SUB_SOLUTIONS];

export function getSolutionBySlug(slug: string): EnergySolution | undefined {
  return ALL_SOLUTIONS.find((s) => s.slug === slug);
}
