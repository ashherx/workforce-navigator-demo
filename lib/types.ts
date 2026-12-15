export const NEEDS = [
  "housing", "utilities", "food", "childcare", "transport", "coaching", "training", "job",
] as const;
export type Need = (typeof NEEDS)[number];

export const AGES = ["under18", "18to24", "25plus"] as const;
export type Age = (typeof AGES)[number];

export const EDUCATION = ["none", "hs", "some", "degree"] as const;
export type Education = (typeof EDUCATION)[number];

export type Profile = {
  needs: Need[];
  age?: Age;
  education?: Education;
  /** Occupation id the person does now or did most recently. */
  work?: string;
  evenings?: boolean;
};

export type Provider = {
  id: string;
  name: string;
  need: Need;
  service: string;
  nextStep: string;
  /** Plain-language eligibility. The provider always makes the decision. */
  eligibility: string;
  ages: Age[];
  evenings: boolean;
  phone: string;
  /** ISO date when someone last confirmed this record. */
  checked: string;
  /** Set by an automated check when the source looks different. */
  flag?: string;
};

export type Occupation = {
  id: string;
  title: string;
  wage: number;
  education: Education;
  skills: string[];
  training: string;
};
