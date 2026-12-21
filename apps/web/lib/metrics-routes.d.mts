export declare const COUNTED_ROUTES: string[];

/** Reduce a pathname to one of the counted routes, or "other". */
export declare function normaliseRoute(pathname: string | null | undefined): string;

/** Reduce a referrer URL to a bare host, "internal", or "direct". */
export declare function normaliseReferrer(
  referrer: string | null | undefined,
  selfHost?: string | null,
): string;

/** The only names a link's ?utm_source= can be stored under. */
export declare const LINK_SOURCES: string[];

/** Reduce a utm_source to "utm.<known name>", or null. */
export declare function normaliseLinkSource(value: string | null | undefined): string | null;

/** Whether a browser name belongs to a crawler or a test tool. */
export declare function isAutomatedVisit(browserName: string | null | undefined): boolean;
