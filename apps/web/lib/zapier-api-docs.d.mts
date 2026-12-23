export type ZapierEndpoint = { action: string; method: string; title: string; used: string; text: string; fields: string[][]; example: string | null };
export declare const ZAPIER_API_DOCS: Readonly<{
  path: string; metaTitle: string; metaDescription: string; title: string; lead: string;
  labels: {
    back: string; start: string; auth: string; endpoints: string; mission: string; request: string; errors: string; support: string;
    used: string; answer: string; answerIs: string; missionLink: string; authColumns: string[]; fieldColumns: string[]; errorColumns: string[];
  };
  basics: string[]; auth: string[]; authUrls: string[][]; endpoints: ZapierEndpoint[];
  missionExample: string; missionNotes: string[]; request: string;
  errorsIntro: string; errorExample: string; errors: string[][]; limits: string; support: string;
}>;
