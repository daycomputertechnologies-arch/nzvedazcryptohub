export type TeamMember = {
  role: string;
  name?: string;
  photo?: string;
  phone?: string;
  email?: string;
};

export const COACH_PHONE_PLACEHOLDER = "+000 000 0000";

export const leadership: TeamMember[] = [
  { role: "CEO", name: "Vengai Dzvedere", photo: "/brand/Vengai Dzvedere.png" },
  { role: "COO" },
];

export const coaches: TeamMember[] = Array.from({ length: 12 }, (_, index) => ({
  role: `Coach ${index + 1}`,
  phone: COACH_PHONE_PLACEHOLDER,
  email: `coach${index + 1}@nzvedazcryptohub.io`,
}));
