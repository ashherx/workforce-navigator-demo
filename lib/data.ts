import type { Age, Need, Occupation, Provider } from "./types";

// Every provider, phone number, wage and skill below is invented sample data.

export const NEED_LABEL: Record<Need, string> = {
  housing: "A safe place to live",
  utilities: "Help with a utility bill",
  food: "Food for my household",
  childcare: "Childcare",
  transport: "A way to get to work",
  coaching: "Resume or interview help",
  training: "Training for a new skill",
  job: "A job, or a better one",
};

export const AGE_LABEL: Record<Age, string> = {
  under18: "Under 18",
  "18to24": "18 to 24",
  "25plus": "25 or older",
};

export const EDUCATION_LABEL = {
  none: "No diploma yet",
  hs: "High school diploma or GED",
  some: "Some college or a certificate",
  degree: "College degree",
} as const;

const ALL: Age[] = ["under18", "18to24", "25plus"];
const ADULT: Age[] = ["18to24", "25plus"];

type Seed = Omit<Provider, "checked"> & { daysAgo: number };

const SEED: Seed[] = [
  { id: "p1", name: "Sample Housing Help Desk", need: "housing", service: "Rent help and short-term housing referrals", nextStep: "Call and ask for a housing intake appointment. Have your lease or notice ready if you have one.", eligibility: "Usually for adults who are behind on rent or have nowhere stable to stay.", ages: ADULT, evenings: false, phone: "704-555-0101", daysAgo: 12 },
  { id: "p2", name: "Sample Youth Shelter Line", need: "housing", service: "Safe housing support for young people", nextStep: "Call any time and say you need a safe place to stay.", eligibility: "Usually for people under 25.", ages: ["under18", "18to24"], evenings: true, phone: "704-555-0102", daysAgo: 20 },
  { id: "p3", name: "Sample Utility Relief Fund", need: "utilities", service: "One-time help with power, water or gas bills", nextStep: "Call with your latest bill in front of you and ask what help is open this month.", eligibility: "Usually based on household income and a past-due bill.", ages: ADULT, evenings: false, phone: "704-555-0103", daysAgo: 8 },
  { id: "p4", name: "Sample Neighborhood Pantry", need: "food", service: "Weekly groceries", nextStep: "Visit during open hours. Bring bags, and ask about delivery if travel is hard.", eligibility: "Usually open to anyone who needs food.", ages: ALL, evenings: true, phone: "704-555-0104", daysAgo: 31 },
  { id: "p5", name: "Sample Childcare Connection", need: "childcare", service: "Help finding and paying for childcare", nextStep: "Call and ask which openings match your work hours, then ask about cost support.", eligibility: "Usually for parents who are working, studying or looking for work.", ages: ADULT, evenings: false, phone: "704-555-0105", daysAgo: 15 },
  { id: "p6", name: "Sample Evening Care Network", need: "childcare", service: "Childcare for evening and weekend shifts", nextStep: "Call and tell them your shift times. Ask for the waitlist length at each site.", eligibility: "Usually for parents with evening, night or weekend work.", ages: ADULT, evenings: true, phone: "704-555-0106", daysAgo: 118, flag: "The opening hours on the provider's page changed." },
  { id: "p7", name: "Sample Rides to Work", need: "transport", service: "Bus passes and shared rides to work or training", nextStep: "Call with your home ZIP code and work address. Ask when the next pass is available.", eligibility: "Usually for people starting a job or training.", ages: ALL, evenings: true, phone: "704-555-0107", daysAgo: 22 },
  { id: "p8", name: "Sample Career Center", need: "coaching", service: "One-to-one career coaching, resumes and interview practice", nextStep: "Book a first meeting. Bring a list of past jobs, even a rough one.", eligibility: "Usually open to adults looking for work.", ages: ADULT, evenings: false, phone: "704-555-0108", daysAgo: 5 },
  { id: "p9", name: "Sample Youth Works", need: "coaching", service: "First jobs, internships and coaching for young people", nextStep: "Call and ask for a youth coach. A parent, guardian or school counselor can call with you.", eligibility: "Usually for people aged 16 to 24.", ages: ["under18", "18to24"], evenings: true, phone: "704-555-0109", daysAgo: 17 },
  { id: "p10", name: "Sample Skills College", need: "training", service: "Short certificates in health care, trades and technology", nextStep: "Ask an adviser which course starts next and what financial help you can apply for.", eligibility: "Usually for adults. Some courses need a diploma or GED.", ages: ADULT, evenings: true, phone: "704-555-0110", daysAgo: 40 },
  { id: "p11", name: "Sample Career and Technical High School", need: "training", service: "Free career classes while you finish school", nextStep: "Ask a school counselor which programs have space next term.", eligibility: "Usually for enrolled high school students.", ages: ["under18"], evenings: false, phone: "704-555-0111", daysAgo: 103 },
  { id: "p12", name: "Sample Employer Connection", need: "job", service: "Introductions to employers who are hiring", nextStep: "Call after you have a resume. Ask which employers are hiring for the role you want.", eligibility: "Usually for people ready to start work within 60 days.", ages: ADULT, evenings: false, phone: "704-555-0112", daysAgo: 9 },
];

export function seedDirectory(now = new Date()): Provider[] {
  return SEED.map(({ daysAgo, ...p }) => ({
    ...p,
    checked: new Date(now.getTime() - daysAgo * 86_400_000).toISOString().slice(0, 10),
  }));
}

export const OCCUPATIONS: Occupation[] = [
  { id: "cashier", title: "Cashier", wage: 14.5, education: "none", skills: ["Customer service", "Handling payments", "Listening", "Attention to detail"], training: "On-the-job training" },
  { id: "food", title: "Food service worker", wage: 14, education: "none", skills: ["Customer service", "Food safety", "Teamwork", "Working quickly"], training: "On-the-job training" },
  { id: "warehouse", title: "Warehouse worker", wage: 18, education: "none", skills: ["Lifting and moving", "Inventory", "Teamwork", "Attention to detail"], training: "On-the-job training" },
  { id: "driver", title: "Delivery driver", wage: 19.5, education: "hs", skills: ["Driving", "Customer service", "Lifting and moving", "Planning a route"], training: "Clean driving record" },
  { id: "aide", title: "Home health aide", wage: 15.5, education: "none", skills: ["Caring for people", "Listening", "Keeping records", "Teamwork"], training: "Short aide course" },
  { id: "teller", title: "Bank teller", wage: 20, education: "hs", skills: ["Customer service", "Handling payments", "Attention to detail", "Keeping records"], training: "On-the-job training" },
  { id: "support", title: "Customer support specialist", wage: 21.5, education: "hs", skills: ["Customer service", "Listening", "Using computers", "Keeping records"], training: "On-the-job training" },
  { id: "medassist", title: "Medical assistant", wage: 21, education: "some", skills: ["Caring for people", "Keeping records", "Customer service", "Attention to detail"], training: "Certificate, often under a year" },
  { id: "forklift", title: "Forklift operator", wage: 21, education: "none", skills: ["Lifting and moving", "Inventory", "Operating equipment", "Attention to detail"], training: "Short safety certification" },
  { id: "dispatch", title: "Logistics coordinator", wage: 26, education: "hs", skills: ["Planning a route", "Inventory", "Using computers", "Customer service"], training: "Certificate or experience" },
  { id: "hvac", title: "HVAC technician", wage: 27, education: "some", skills: ["Operating equipment", "Customer service", "Attention to detail", "Solving problems"], training: "Certificate or apprenticeship" },
  { id: "itsupport", title: "IT support technician", wage: 28, education: "some", skills: ["Using computers", "Customer service", "Solving problems", "Listening"], training: "Entry-level IT certificate" },
];
