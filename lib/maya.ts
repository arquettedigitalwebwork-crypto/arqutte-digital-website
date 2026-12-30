// What Maya knows and how she understands a question.
// Every fact here is on the page. The FAQ answers are read from schema.json, so change them there.
import schema from "@/lib/schema.json";
import { WHATSAPP } from "@/lib/site";

export type Do =
  | { ask: string }
  | { go: string; topic?: string }
  | { href: string }
  | { run: "tour" | "book" | "numbers" | "film" };
export type Option = { label: string; do: Do };
/** `voice` is what she says aloud when the text has a name or a number in it. */
export type Reply = { text: string; voice?: string[]; options?: Option[] };

const graph = schema["@graph"] as { "@type": string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] }[];
const faqs = graph.find((x) => x["@type"] === "FAQPage")?.mainEntity ?? [];
const faq = (start: string) => faqs.find((q) => q.name.startsWith(start))?.acceptedAnswer.text ?? "";

export const wa = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const ask = (label: string, question = label): Option => ({ label, do: { ask: question } });
const go = (label: string, where: string, topic?: string): Option => ({ label, do: { go: where, topic } });
const link = (label: string, href: string): Option => ({ label, do: { href } });
const BOOK: Option = { label: "Book a free call", do: { run: "book" } };
const TOUR: Option = { label: "Show me around", do: { run: "tour" } };
const NUMBERS: Option = { label: "Work out my break-even", do: { run: "numbers" } };

export const START: Option[] = [TOUR, ask("What do you do?"), ask("I have an idea", "I have a business idea"), ask("What does it cost?"), NUMBERS, BOOK];

export const SERVICES = [
  { name: "Business launch and company registration", items: ["Idea validation", "Private limited, LLP and OPC registration", "GST, PAN and trademark paperwork", "Business model and pricing", "Naming and brand identity", "Website and digital setup"] },
  { name: "Branding, website development and business systems", items: ["Brand identity", "Company, clinic and retail websites", "E-commerce websites", "CRM setup", "Sales funnels and lead tracking"] },
  { name: "Digital marketing services and growth", items: ["SEO, local SEO and AI search", "Google Ads and Meta ads", "Social media marketing and video", "Lead generation", "Conversion fixes", "Quarterly growth plans"] },
  { name: "Market research and feasibility reports", items: ["Demand and competitor study", "Location research", "Investment and cost planning", "Revenue and break-even", "Three-year financial model", "Risk check"] },
  { name: "AI automation", items: ["AI chat assistants", "Instant replies to new leads", "CRM and sales workflows", "SOPs and process automation"] },
  { name: "Business audits, hiring and investor preparation", items: ["Business and marketing audits", "Hiring for the right roles", "Pitch deck and financial plan", "Investor introductions"] },
];
export const STEPS: [string, string][] = [
  ["Idea", "We put it on one page: who buys, and why."],
  ["Feasibility", "We check demand, rivals, cost and break-even before you spend."],
  ["Registration", "We help you pick the company type. Our CA partners file the papers."],
  ["Branding", "A name and a look that customers remember."],
  ["Website", "A fast site that answers questions and brings enquiries."],
  ["AI systems", "Every lead gets a quick reply and lands in one list."],
  ["SOPs", "Simple written steps, so work runs the same way every day."],
  ["Hiring", "We help you write the roles, meet people and choose."],
  ["Launch", "One checklist for opening day, from signboard to Google profile."],
  ["Marketing", "SEO, Google Ads and social media, planned as one."],
  ["Growth", "A monthly look at the cost of each enquiry, and what to fix next."],
  ["Investment", "A pitch deck and numbers investors can read. We never promise funding."],
];
export const INDUSTRIES = ["Healthcare and clinics", "Retail and supermarkets", "Restaurants, cafes and cloud kitchens", "Real estate", "Education and coaching", "Beauty and wellness", "Manufacturing and automation", "E-commerce and D2C", "Fitness and sports", "Logistics and services", "Agriculture and agri-tech"];
export const WORK: [string, string, string][] = [
  ["Devita Dental and Maxillo Facial Care", "dental, Rajajinagar", "https://devitafacialcare.in/"],
  ["EasyRobotics", "robotics, Denmark (website work)", "https://easyrobotics.biz/"],
  ["PRALASH Dermystique & Dentique", "skin, hair and dental, Bangalore", "https://pralash.com/"],
  ["Dental Destination", "dental, Frazer Town", "https://dentaldestinationblr.com/"],
  ["Ariah Aesthetics", "skin, hair and cosmetic surgery, Thanisandra", "https://theariah.com/"],
  ["Umbrella Aesthetics", "dental, skin and hair, Mysuru", "https://umbrellaaesthetics.com/"],
  ["Excell ENT Clinic", "ENT, Bangalore", "https://www.excellenthealthcare.in/"],
  ["Perfect U", "skin and hair, Bangalore", "https://www.perfectuclinics.com/"],
];
export const OFFICE = "Ground Floor, No. 9, 6th Main Rd, SBM Colony, Anandnagar, Hebbal, Bengaluru, Karnataka 560032";
export const MAP = "https://www.google.com/maps/search/?api=1&query=Arquette%20Digital%20Hebbal%20Bengaluru&query_place_id=ChIJ6ZqV0CUXrjsRkAg1NOoMdMI";
export const PHONES = ["+91 86600 86039", "+91 80503 55854"];
export const EMAIL = "info@arquettedigital.com";
export const TOPICS = ["I have an idea", "I have money to invest", "I have a business", "I want a feasibility report"];

const list = (items: string[]) => items.map((i) => "• " + i).join("\n");
const tel = (n: string) => "tel:" + n.replace(/\s/g, "");
const service = (i: number, options: Option[] = []): Reply => ({
  text: `${SERVICES[i].name} includes:\n${list(SERVICES[i].items)}`,
  options: [...options, go("See it on the page", "#services"), BOOK],
});

/** Good morning, afternoon or evening, by the visitor's own clock. */
export const daytime = (h = new Date().getHours()) => (h < 5 || h >= 17 ? "Good evening" : h < 12 ? "Good morning" : "Good afternoon");
export const HELLO = (h?: number) => `Namaste, ${daytime(h).toLowerCase()}! I’m Maya.`;
export const WELCOME = "Welcome to Arquette Digital. Shall I show you around?";
export const FIRST = (h?: number) => `${HELLO(h)} I’m Arquette Digital’s virtual assistant. Ask me anything about this website, or pick one of these.`;

// The first rule that scores highest answers. Longer matches score more than short ones.
type Rule = { on: RegExp; weight?: number; reply: (q: string) => Reply };
export const RULES: Rule[] = [
  { on: /\b(hi+|hello|hey+|namaste|namaskara?m?|good (morning|afternoon|evening)|vanakkam)\b/, weight: 1, reply: () => ({ text: `${daytime()}! How can I help you today?`, options: START }) },
  { on: /\bhow are you|how r u|kaise ho|how do you do\b/, weight: 6, reply: () => ({ text: "I’m doing great, thank you for asking! What are you planning: a new business, an investment, or growing one you already run?", options: [ask("A new idea", "I have a business idea"), ask("An investment", "I have money to invest"), ask("I run a business", "I have a business")] }) },
  { on: /\b(thanks?|thank you|thx|dhanyavad|great|awesome|super|nice)\b/, weight: 1, reply: () => ({ text: "You’re welcome! Anything else you would like to know?", options: [TOUR, BOOK] }) },
  { on: /\b(bye|goodbye|see you|good night)\b/, weight: 3, reply: () => ({ text: "Bye for now! I’ll be right here in the corner if you need me." }) },
  { on: /\b(who are you|your name|are you (a )?(real|human|robot|bot|ai|person)|who is maya|you a chat ?bot)\b/, weight: 7, reply: () => ({ text: "I’m Maya, Arquette Digital’s virtual assistant. I’m not a person: I answer from what is written on this website. To talk to the team, book a free call.", options: [BOOK, link("WhatsApp the team", wa("Hello Arquette Digital, I would like to talk to your team."))] }) },
  { on: /\b(tour|show me|around|explain (the |this |your )?(website|site|page)|guide me|walk me)\b/, weight: 5, reply: () => ({ text: "Happy to! I’ll walk you through the page, one part at a time.", options: [{ label: "Start the tour", do: { run: "tour" } }] }) },
  { on: /\b(what (do|does|can) (you|u|arquette|arquette digital|your company|this company|the company|it) (do|offer|provide)|about (you|arquette|the company|your company)|kya kar|who is arquette|what is arquette|what is this)\b/, weight: 6, reply: () => ({ text: faq("What does Arquette Digital do"), options: [ask("See all services", "What services do you offer?"), TOUR, BOOK] }) },
  { on: /\b(services?|offer(ings?)?|what all|help with)\b/, weight: 2, reply: () => ({ text: `We have six services, and the same team handles every one. Use one or all six:\n${list(SERVICES.map((s) => s.name))}`, options: [ask("Registration", "company registration"), ask("Websites", "website development"), ask("Marketing", "digital marketing"), ask("AI automation"), go("See them on the page", "#services")] }) },
  { on: /\b(idea|start ?up|start (a|my|new|own)|new business|begin|where do i start)\b/, weight: 3, reply: () => ({ text: faq("I have a business idea"), options: [{ label: "Test my idea", do: { run: "book" } }, NUMBERS, ask("See the 12 steps", "12 steps")] }) },
  { on: /\b(invest(ing|ment)?|money to|spare money|capital|franchise)\b/, weight: 3, reply: () => ({ text: faq("I have money to invest"), options: [{ label: "Compare options", do: { run: "book" } }, NUMBERS] }) },
  { on: /\b(have a business(?! idea)|existing|running|run a|grow(th|ing)?|scale|more (customers?|sales|leads)|audit|not growing|stuck)\b/, weight: 3, reply: () => ({ text: "For a business that is already running, we start with an audit and a 90-day plan. It finds what is stopping you from growing.\n\nAfter that, we fix it with you, and marketing runs month to month.", options: [{ label: "Audit my business", do: { run: "book" } }, ask("What does an audit cover?", "business audit hiring investor service"), ask("Marketing", "digital marketing")] }) },
  { on: /\b(regist(er|ration|ering)|incorporat\w*|pvt|private limited|llp|opc|gst|pan card|trade ?mark|company type|roc)\b/, weight: 5, reply: () => ({ text: faq("Do you handle company registration"), options: [ask("What’s included?", "business launch included"), BOOK] }) },
  { on: /\b(business launch included)\b/, weight: 9, reply: () => service(0) },
  { on: /\b(cost|price|prices|pricing|fees?|charges?|budget|how much|rates?|packages?|quote|quotation|kitna|paisa|kharcha|expensive|cheap)\b/, weight: 4, reply: () => ({ text: faq("How much do business consulting"), options: [BOOK, ask("What happens on the call?", "how does it start process")] }) },
  { on: /\b(how long|how soon|time ?line|how many (days|months)|when will i (see|get)|results?)\b/, weight: 4, reply: () => ({ text: faq("How long does digital marketing take"), options: [ask("Marketing services", "digital marketing"), BOOK] }) },
  { on: /\b(clinics?|hospitals?|doctors?|dental|dentist|skin|ent|healthcare|medical|nmc)\b/, weight: 4, reply: () => ({ text: faq("Do you do digital marketing for clinics"), options: [go("See clinic work", "#work"), BOOK] }) },
  { on: /\b(web ?sites?|web (design|development|page)|landing pages?|e-?commerce (web)?sites?|online store|crm|brand(ing)?|logo|identity|funnels?)\b/, weight: 3, reply: () => service(1, [go("See our work", "#work")]) },
  { on: /\b(digital marketing|marketing|seo|google ads?|meta ads?|facebook|social media|ads|advertis\w*|leads?|lead generation|rank(ing)?s?|google)\b/, weight: 3, reply: () => service(2, [ask("How long does it take?", "How long does digital marketing take to work?")]) },
  { on: /\b(market research|research|feasib\w*|report|demand|competitors?|location study|financial model|risk)\b/, weight: 4, reply: () => service(3, [NUMBERS]) },
  { on: /\b(ai|automation|automate|whatsapp bot|chat ?bots?|chat assistants?|workflows?|ai systems?)\b/, weight: 4, reply: () => service(4) },
  { on: /\b(business audit|audits|hiring|hire|recruit\w*|(need|find|get) (staff|employees|people)|investors?|pitch deck|funding|fund ?rais\w*|loan)\b/, weight: 4, reply: (q) => { const r = service(5); return /invest|pitch|fund|loan/.test(q) ? { ...r, text: r.text + "\n\nWe never promise funding, because nobody can honestly guarantee it." } : r; } },
  { on: /\b(12 steps?|twelve steps?|steps|journey|stages?|roadmap)\b/, weight: 5, reply: () => ({ text: `One team, from idea to investment, in 12 steps:\n${STEPS.map((s, i) => `${i + 1}. ${s[0]}`).join("\n")}\n\nAsk me about any step, for example “step 5”.`, options: [go("See the steps", "#steps"), BOOK] }) },
  { on: /\b(process|how (do|does) (it|you|this) (work|start)|what happens|first call|next step|procedure|how does it start)\b/, weight: 5, reply: () => ({ text: "It goes like this:\n1. First call: free, 30 minutes. Tell us your idea, budget or problem.\n2. Written quote: you see the fee and what it covers. Nothing starts until you agree.\n3. Report or audit: new businesses get a feasibility report. Running ones get an audit and a 90-day plan.\n4. Build and grow: we register, build, hire and launch with you. Marketing then runs month to month.", options: [BOOK, go("See it on the page", ".start")] }) },
  { on: /\b(break ?-?even|calculat\w*|planner|profit|how many sales|numbers)\b/, weight: 5, reply: () => ({ text: "I can work that out with you right here. I need three numbers.", options: [NUMBERS, go("Use the sliders instead", "#numbers")] }) },
  { on: /\b(clients?|customers? (have|do)|who (do|have) you work(ed)?|portfolio|projects?|case stud\w*|examples?|past work|your work)\b/, weight: 5, reply: () => ({ text: `These are some of the businesses we work with:\n${list(WORK.map(([n, w]) => `${n}: ${w}`))}`, options: [go("See their websites", "#work"), ask("What is CA Mitra?")] }) },
  { on: /\b(ca mitra|camitra|chartered|accountants?|own product)\b/, weight: 7, reply: () => ({ text: "CA Mitra is our own product. We’re building it for chartered accountants and CA firms.", options: [link("Visit CA Mitra", "https://camitra.in/")] }) },
  { on: /\b(founder|owner|ceo|akash|who (runs|started)|who owns (arquette|the company|this)|boss|director)\b/, weight: 6, reply: () => ({ text: "Akash O M is the founder of Arquette Digital.", options: [link("Akash on LinkedIn", "https://www.linkedin.com/in/akashom/"), go("Read our story", "#about")] }) },
  { on: /\b(address|office|located|location|where are you|visit|directions?|map|hebbal|kahan)\b/, weight: 4, reply: () => ({ text: `Our office is at ${OFFICE}.`, options: [link("Open in Google Maps", MAP), BOOK] }) },
  { on: /\b(areas?|koramangala|hsr|indiranagar|whitefield|electronic city|mg road|bangalore|bengaluru|mysuru|mysore|outside bangalore|other cit(y|ies)|online)\b/, weight: 3, reply: () => ({ text: "Our office is in Hebbal. We work with owners across Bangalore, including Koramangala, HSR Layout, Indiranagar, MG Road, Whitefield and Electronic City. We’ve also worked with a clinic in Mysuru and on a website for a robotics company in Denmark.", options: [link("Open in Google Maps", MAP), BOOK] }) },
  { on: /\b(phone|call you|contact|number|mobile|talk to (a |the )?(human|person|someone|team)|speak to|reach you|human|agent)\b/, weight: 4, reply: () => ({ text: `You can call ${PHONES[0]} or ${PHONES[1]}, or email ${EMAIL}.`, options: [link("Call now", tel(PHONES[0])), link("WhatsApp", wa("Hello Arquette Digital, I would like to talk to your team.")), link("Email", "mailto:" + EMAIL), BOOK] }) },
  { on: /\b(whats ?app|email|e-mail|mail)\b/, weight: 3, reply: () => ({ text: `WhatsApp is the quickest way to reach the team. You can also email ${EMAIL}.`, options: [link("Open WhatsApp", wa("Hello Arquette Digital, I have a question.")), link("Email", "mailto:" + EMAIL)] }) },
  { on: /\b(book|appointment|schedule|meeting|free call|consult(ation)?|get started|sign up|enquir\w*|inquir\w*)\b/, weight: 5, reply: () => ({ text: "The first call is free and takes 30 minutes. I can prepare it for you in a minute.", options: [BOOK, go("Use the form instead", "#contact")] }) },
  { on: /\b(industr(y|ies)|sectors?|restaurants?|cafes?|cloud kitchens?|retail|shop|supermarkets?|real estate|education|coaching|beauty|salon|manufactur\w*|d2c|gym|fitness|sports|logistics|agri\w*|farm\w*)\b/, weight: 4, reply: () => ({ text: `Yes, we work in 11 industries:\n${list(INDUSTRIES)}`, options: [BOOK, ask("See client work", "Which clients do you work with?")] }) },
  { on: /\b(guarantee\w*|promise|sure shot|assured|100 ?%)\b/, weight: 6, reply: () => ({ text: "We make no promises of rankings, returns or funding, because nobody can honestly guarantee them. You do get research before spending, and a monthly report with the cost of each enquiry.", options: [BOOK] }) },
  { on: /\b(who owns|own (the|my) (website|data|accounts?)|my (data|accounts?)|ownership|hidden)\b/, weight: 6, reply: () => ({ text: "Your website, accounts and data stay in your name. You also see the fee and what it covers in writing, and nothing starts until you agree.", options: [BOOK] }) },
  { on: /\b(film|video|watch)\b/, weight: 4, reply: () => ({ text: "We have a short film. It runs 42 seconds and has sound.", options: [{ label: "Watch the film", do: { run: "film" } }] }) },
  { on: /\b(instagram|youtube|linkedin|social (links?|accounts?|pages?)|follow you)\b/, weight: 6, reply: () => ({ text: "You can follow us here:", options: [link("Instagram", "https://www.instagram.com/arquette_digital"), link("YouTube", "https://www.youtube.com/@Arquette_Digital")] }) },
  { on: /\b(shares?|mutual funds?|stocks?|trading|crypto)\b/, weight: 7, reply: () => ({ text: "We don’t advise on shares or mutual funds. We help people compare business options on demand, set-up cost, break-even and risk.", options: [ask("Compare business options", "I have money to invest")] }) },
  { on: /\b(open(ing)? (hours?|times?)|timings?|office hours|working hours|sunday|saturday|open (today|now|on))\b/, weight: 7, reply: () => ({ text: "Our office hours aren’t on this website, so I don’t want to guess. The team can tell you on WhatsApp or by phone.", options: [link("Ask on WhatsApp", wa("Hello Arquette Digital, when is your office open?")), link("Call now", tel(PHONES[0]))] }) },
  { on: /\b(jobs?|careers?|vacanc\w*|internships?|work for you|join (you|your team))\b/, weight: 7, reply: () => ({ text: "This website doesn’t list any openings. You can email the team and ask.", options: [link("Email the team", "mailto:" + EMAIL)] }) },
  { on: /\b(privacy|(chat|this|messages?) saved|saved? (my|this) (chat|messages?|details)|(is|are) (this|my) \w* ?(safe|secure|private)|store (my|this))\b/, weight: 5, reply: () => ({ text: "This chat isn’t saved. It disappears when you leave the page. If you book a call, WhatsApp opens with your message, and you decide whether to send it." }) },
];

// Small typing slips: "registraton", "markting", "webiste"
const WORDS = "registration register marketing website websites business services service feasibility automation investment invest branding digital consulting industries clients founder location address appointment calculator pricing charges hiring trademark whatsapp instagram contact feasible research investors restaurant education manufacturing guarantee process growth company report budget".split(" ");
const near = (a: string, b: string, max: number) => {
  if (Math.abs(a.length - b.length) > max) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i), before: number[] = [];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row;
    row = next;
  }
  return row[b.length] <= max;
};
export const tidy = (q: string) =>
  q.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}%'\s.-]/gu, " ").split(/\s+/)
    .map((w) => (w.length < 5 || WORDS.includes(w) ? w : (WORDS.find((k) => near(w, k, w.length > 7 ? 2 : 1)) ?? w)))
    .join(" ").replace(/\.(?=\s|$)/g, "").trim();

export const isBooking = (q: string) => /\b(book|schedule|arrange|fix) (me )?(a |an |my )?(free )?(call|appointment|meeting|consultation|slot)\b/.test(tidy(q));
export const isTour = (q: string) => /\b(show me around|start the tour|give me a tour|explain (the |this |your )?(website|site|page))\b/.test(tidy(q));

/** Finds the best answer, or null when the website doesn't say. */
export function find(question: string): Reply | null {
  const q = tidy(question);
  const step = q.match(/\bstep (\d{1,2})\b/);
  if (step && STEPS[+step[1] - 1]) {
    const [name, line] = STEPS[+step[1] - 1];
    return { text: `Step ${step[1]} of 12 is ${name}. ${line}`, options: [{ label: "I need help here", do: { run: "book" } }, ask("All 12 steps", "12 steps")] };
  }
  let best: Rule | null = null, top = 0;
  for (const r of RULES) {
    const hits = q.match(new RegExp(r.on.source, "g"));
    if (!hits) continue;
    const score = (r.weight ?? 3) + hits.length * 0.6 + Math.max(...hits.map((h) => h.length)) / 12;
    if (score > top) [best, top] = [r, score];
  }
  return best ? best.reply(q) : null;
}
export const reply = (question: string): Reply =>
  find(question) ?? {
    text: UNKNOWN,
    options: [link("Send my question", wa(`Hello Arquette Digital, I have a question: ${question}`)), ask("See all services", "What services do you offer?"), BOOK],
  };

/** Reads "2.5 lakh", "₹2,50,000", "800" or "50k". */
export function amount(text: string): number | null {
  const m = text.toLowerCase().replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l|k|thousand)?\b/);
  if (!m) return null;
  const by = !m[2] ? 1 : m[2].startsWith("c") ? 1e7 : m[2].startsWith("l") ? 1e5 : 1e3;
  return Math.round(+m[1] * by);
}
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
/** The same sum as the planner on the page. */
export const LOSS = "With those numbers you lose money on each sale. Raise the price or cut the cost.";
export function breakEven(costs: number, price: number, unit: number): string {
  if (price <= unit) return LOSS;
  const n = Math.ceil(costs / (price - unit));
  return `You need ${n.toLocaleString("en-IN")} sales a month to break even. That is about ${Math.ceil(n / 26).toLocaleString("en-IN")} a day over 26 days.\n\nThis is a simple estimate before tax and loan payments. The full report also checks demand, competitors, location and risk.`;
}

/** The walk through the page. `say` is shown and spoken. */
export const STOPS: { at: string; title: string; say: string }[] = [
  { at: "#top", title: "Welcome", say: "This is Arquette Digital. We build businesses with their owners. Pick where you are starting from: an idea, money to invest, or a business you already run." },
  { at: "#steps", title: "The 12 steps", say: "One team takes you from idea to investment in 12 steps. Use us for the whole journey, or for just one step." },
  { at: "#numbers", title: "Your numbers", say: "Try this before you sign a lease. Move the sliders to see how many sales you need each month just to cover your costs." },
  { at: "#services", title: "Six services", say: "Here are our six services: registration, branding and websites, digital marketing, market research, AI automation, and audits and hiring. You explain your business only once." },
  { at: "#work", title: "Our work", say: "These are some of the businesses we work with, from clinics in Bangalore to robotics in Denmark. CA Mitra is our own product." },
  { at: "#about", title: "Why one team", say: "Meet Akash, our founder. Instead of managing five vendors, you make one call. And we never promise rankings, returns or funding." },
  { at: ".start", title: "How it starts", say: "It starts with a free 30-minute call. Then you get a written quote, and nothing starts until you agree." },
  { at: "#questions", title: "Questions", say: "Common questions are answered here, like cost and how long marketing takes. You can also ask me." },
  { at: "#contact", title: "Your turn", say: "That’s the tour! Fill in this form, or tell me a few details and I’ll prepare your message for you." },
];

/** Lines she says that are not answers: greetings, questions and small replies. */
export const SAY = {
  result: "Here is your result. This many sales a month will cover your costs. It is a simple estimate, before tax and loan payments.",
  price: "Got it. What is the price of one sale?",
  unit: "And what does that one sale cost you?",
  costs: "What are your monthly costs? Add up rent, salaries and bills. For example: 2.5 lakh.",
  name: "The first call is free and takes 30 minutes. What is your name?",
  business: "Nice to meet you! What is your business name and area? If it’s new, tell me the idea.",
  topic: "Where are you starting from?",
  when: "When would you like the call? The team will confirm the time with you.",
  sent: "Your message is ready! Tap the button, then press send in WhatsApp. That books your request.",
  back: "Now, back to it.",
  stopped: "No problem, I’ve stopped. What else can I help with?",
  number: "Please type a number, for example 2.5 lakh or 250000.",
  again: "Sorry, I didn’t catch your name. Could you type it again?",
  come: "Come with me!",
  mic: "I can’t use the microphone. Please allow it in your browser, or type your question.",
  silent: "I didn’t hear anything. Please try again, or type your question.",
};
export const UNKNOWN = "I can’t find that on this website, so I won’t guess. The team can answer it. Shall I send your question to them on WhatsApp?";
const times = [9, 14, 19];
/** Every fixed line, for the recording script. */
export const LINES = () => [
  ...new Set([
    ...STOPS.map((s) => s.say), ...Object.values(SAY), UNKNOWN, LOSS,
    ...times.map((h) => FIRST(h)), ...times.map((h) => `${daytime(h)}! How can I help you today?`),
    ...RULES.flatMap((r) => ["", "investor"].map((q) => r.reply(q).text)),
    ...STEPS.map((_, i) => find(`step ${i + 1}`)!.text),
  ]),
];
/** The file name of a recorded line. */
export const clip = (text: string) => {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return (h >>> 0).toString(36);
};

/** What the voice should say: no symbols, and phone numbers digit by digit. */
export const spoken = (t: string) =>
  t.replace(/\+91 (\d{5}) (\d{5})/g, (_, a, b) => `${a.split("").join(" ")}, ${b.split("").join(" ")}`)
    .replace(/₹([\d,]+)/g, "$1 rupees").replace(/•\s*/g, "").replace(/&/g, " and ").replace(/\bSOPs\b/g, "S O Ps").replace(/\bLLP\b/g, "L L P").replace(/\bOPC\b/g, "O P C")
    .replace(/([^.!?:])\n+/g, "$1. ").replace(/\n+/g, " ");
