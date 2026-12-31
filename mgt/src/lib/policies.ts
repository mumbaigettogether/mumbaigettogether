export const policyVersion = "1.2";

export const policies = [
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "shipping-policy", label: "Shipping & Delivery Policy" },
  { slug: "terms-of-use", label: "Terms of Use" },
  { slug: "refund-policy", label: "Refund, Return & Cancellation Policy" },
  { slug: "eula", label: "End User License Agreement (EULA)" },
] as const;

export type PolicySlug = typeof policies[number]["slug"];
