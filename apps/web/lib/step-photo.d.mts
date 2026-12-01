export declare const PHOTO_MAX_BYTES: number;
export declare const PHOTO_MAX_EDGE: number;
export declare const PHOTO_QUALITY: number;
export declare function isPhotoPath(value: unknown): value is string;
export declare function fitWithin(width: number, height: number, max?: number): { width: number; height: number };
export declare function looksLikeJpeg(bytes: Uint8Array | null | undefined): boolean;
export declare function photoRefusal(code: string | undefined): string;
