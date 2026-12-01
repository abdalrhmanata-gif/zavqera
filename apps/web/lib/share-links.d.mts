export declare const SHARE_TARGETS: Array<"whatsapp" | "linkedin" | "x" | "email">;
export declare function sharedUrl(href: string): string;
export declare function shareTargetUrl(target: string, url: string, text: string): string;
export declare const MADE_WITH_URL: string;
export declare function madeWith(source: string): string;
export declare function madeWithHtml(source: string): string;
export declare function isPhone(userAgent?: string, reportedMobile?: boolean): boolean;
