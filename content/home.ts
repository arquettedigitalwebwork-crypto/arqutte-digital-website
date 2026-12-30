// All page copy, word for word from docs/CONTENT.md. Do not reword without approval.
export const site = {
  url: "https://arquettedigital.com/",
  title: "Business Consulting & Digital Marketing Agency in Bangalore",
  description:
    "Start, build or grow your business with one team. Business consulting firm and digital marketing agency in Bangalore, from registration to marketing.",
  whatsapp: "918660086039",
  maps: "https://www.google.com/maps/search/?api=1&query=Arquette%20Digital%20Hebbal%20Bengaluru&query_place_id=ChIJ6ZqV0CUXrjsRkAg1NOoMdMI",
  mapEmbed:
    "https://www.google.com/maps?q=Arquette%20Digital%2C%206th%20Main%20Rd%2C%20Anandnagar%2C%20Hebbal%2C%20Bengaluru%20560032&z=16&output=embed",
};

export const nav = [
  ["Services", "#services"],
  ["12 steps", "#framework"],
  ["Feasibility", "#feasibility"],
  ["Work", "#work"],
  ["FAQs", "#faq"],
] as const;

export const doors = [
  {
    title: "I have an idea",
    text: "Find out if it can make money before you leave your job or sign a lease.",
    points: ["We test the demand and the price", "You see the cost and the break-even", "We register the company and build it with you"],
    action: "Test my idea",
    path: "idea",
  },
  {
    title: "I have money to invest",
    text: "Find the right business to start with it, and a team to set it up.",
    points: ["We compare options for your budget and area", "You see the risks beside the returns", "We set up the one you choose"],
    action: "Compare my options",
    path: "invest",
  },
  {
    title: "I have a business",
    text: "Find out what is holding it back, then fix that first.",
    points: ["We audit sales, marketing and daily work", "You get a 90-day plan", "We hire, automate and market with you"],
    action: "Audit my business",
    path: "business",
  },
];

export const stages = [
  { name: "Start", steps: ["Idea", "Feasibility", "Registration"], result: "You have a tested plan and a registered company." },
  { name: "Build", steps: ["Branding", "Website", "AI systems"], result: "You have a brand, a website and systems that catch every lead." },
  { name: "Operate", steps: ["SOPs", "Hiring", "Launch"], result: "You have a team that knows what to do on opening day." },
  { name: "Grow", steps: ["Marketing", "Growth", "Investment"], result: "You have customers, clear numbers and a pitch investors can read." },
];

export const questions = [
  "Will enough people nearby buy this?",
  "Who are you up against, and what do they charge?",
  "What will it cost to open?",
  "What could the first three years look like?",
  "What could go wrong, and what would you do?",
];

export const services = [
  {
    name: "Business launch and company registration",
    items: ["Idea validation", "Private limited, LLP and OPC registration", "GST, PAN and trademark paperwork", "Business model and pricing", "Naming and brand identity", "Website and digital setup"],
  },
  {
    name: "Market research and feasibility reports",
    items: ["Demand and competitor study", "Location research", "Investment and cost planning", "Revenue and break-even", "Three-year financial model", "Risk check"],
  },
  {
    name: "Branding, website development and business systems",
    items: ["Brand identity", "Company, clinic and retail websites", "E-commerce websites", "CRM setup", "Sales funnels and lead tracking"],
  },
  {
    name: "AI automation",
    items: ["AI chat assistants", "Instant replies to new leads", "CRM and sales workflows", "SOPs and process automation"],
  },
  {
    name: "Digital marketing services and growth",
    items: ["SEO, local SEO and AI search", "Google Ads and Meta ads", "Social media marketing and video", "Lead generation", "Conversion fixes", "Quarterly growth plans"],
  },
  {
    name: "Business audits, hiring and investor preparation",
    items: ["Business and marketing audits", "Hiring for the right roles", "Pitch deck and financial plan", "Investor introductions"],
  },
];

export const logos = [
  ["excell", "Excell ENT Clinic", 218, 56],
  ["umbrella", "Umbrella Aesthetics", 108, 100],
  ["devita", "Devita Dental and Maxillo Facial Care", 249, 56],
  ["pralash", "PRALASH Dermystique & Dentique", 170, 56],
  ["ariah", "Ariah Aesthetics", 146, 85],
  ["dentaldestination", "Dental Destination", 100, 100],
  ["perfectu", "Perfect U", 100, 100],
  ["easyrobotics", "EasyRobotics", 294, 56],
] as const;

export const healthcare = [
  ["Excell ENT Clinic", "ENT, Bangalore", "https://www.excellenthealthcare.in/"],
  ["Umbrella Aesthetics", "Dental, skin and hair, Mysuru", "https://umbrellaaesthetics.com/"],
  ["Devita Dental and Maxillo Facial Care", "Dental, Rajajinagar", "https://devitafacialcare.in/"],
  ["PRALASH Dermystique & Dentique", "Skin, hair and dental, Bangalore", "https://pralash.com/"],
  ["Ariah Aesthetics", "Skin, hair and cosmetic surgery, Thanisandra", "https://theariah.com/"],
  ["Dental Destination", "Dental, Frazer Town", "https://dentaldestinationblr.com/"],
  ["Perfect U", "Skin and hair, Bangalore", "https://www.perfectuclinics.com/"],
] as const;

export const howItWorks = [
  ["30 minutes, free", "First call", "Tell us your idea, budget or problem. We’ll tell you what we’d do first."],
  ["After the call", "Written quote", "You see the fee and what it covers. Nothing starts until you agree."],
  ["Your first paid step", "Feasibility report or audit", "New businesses get a report. Running businesses get an audit and a 90-day plan. It’s yours to keep."],
  ["Only if you say yes", "Build and grow", "We register, build, hire and launch with you. Marketing then runs month to month, with no long contract."],
] as const;

export const promises = [
  "Research before spending.",
  "Your website, accounts and data stay in your name.",
  "A monthly report with the cost of each enquiry.",
  "No promises of rankings, returns or funding. Nobody can honestly guarantee them.",
];

export const industries = [
  "Healthcare and clinics",
  "Retail and supermarkets",
  "Restaurants, cafes and cloud kitchens",
  "Real estate",
  "Education and coaching",
  "Beauty and wellness",
  "Manufacturing and automation",
  "E-commerce and D2C",
  "Fitness and sports",
  "Logistics and services",
  "Agriculture and agri-tech",
];
