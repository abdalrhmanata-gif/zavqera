export declare const SHARED_PATH: string;
export declare const SHARED_LANGUAGES: readonly string[];
export declare const LINK_TOOL_PATHS: readonly string[];
export declare const LINK_TOOL_LANGUAGES: readonly string[];
export declare function sharedHomePath(lang: string): string;
export declare function linkToolPath(path: string, lang: string): string;
export declare function linkToolAddress(pathname: string, lang: string): string | null;
