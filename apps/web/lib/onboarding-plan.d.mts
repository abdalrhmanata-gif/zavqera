export type OnboardingOwner = "hr" | "it" | "manager" | "buddy" | "hire";
export type OnboardingStep = { text: string; owner: OnboardingOwner; offset: number; date: string; phase: "before" | "first30" | "to60" | "to90" };
export declare const ONBOARDING_OWNERS: readonly OnboardingOwner[];
export declare const ONBOARDING_LANGUAGES: readonly string[];
export declare function onboardingPlan(options: { start: string; lang?: string }): OnboardingStep[];
export declare function onboardingAsPlan(plan: OnboardingStep[], names?: Partial<Record<OnboardingOwner, string>>, title?: string): string;
