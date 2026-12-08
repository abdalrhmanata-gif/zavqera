export declare const CHROME_STORE_URL: string | null;
export declare const EDGE_STORE_URL: string | null;
export declare const CHROME_REVIEWS_URL: string;
export declare const EXTENSION_KEYS: { installed: string; uses: string; dismissed: string; reviewAsked: string };
export declare const REVIEW_AFTER_USES: number;
export declare function shouldOfferExtension(input?: { userAgent?: string; mobile?: boolean; installed?: boolean; dismissed?: boolean }): boolean;
export declare function shouldAskForReview(input?: { installed?: boolean; uses?: number; asked?: boolean }): boolean;
export declare function isEdge(userAgent?: string): boolean;
export declare function extensionStore(userAgent?: string): { browser: "edge" | "chrome"; url: string | null; reviewsUrl: string | null };
