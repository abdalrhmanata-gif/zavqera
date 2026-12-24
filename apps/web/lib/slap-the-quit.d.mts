export type SlapHand = {
  id: number; kind: "thief" | "glove" | "friend"; slot: number; phase: "in" | "grab" | "pull" | "hit" | "back" | "done";
  time: number; reach: number; style: "plain" | "sneak" | "fake"; length: number; hits: number; side: number; tilt: number;
};
export type SlapSlot = { state: "home" | "held" | "lost"; since: number; glad: number };
export type SlapEvent = { type: string; slot?: number; left?: number; month?: number; clutch?: boolean; streak?: number; kind?: string; id?: number };
export type SlapGame = {
  time: number; day: number; over: boolean; won: boolean; slaps: number; streak: number; best: number; saves: number; lastLost: number;
  slots: SlapSlot[]; hands: SlapHand[];
  step: (dt: number) => void; slap: (id: number) => "nothing" | "friend" | "dent" | "save" | "slap"; takeEvents: () => SlapEvent[]; left: () => number;
};
export declare const SLAP_PATH: string;
export declare const THINGS: Array<{ id: string; name: string; goal: string }>;
export declare const LAST_DAY: number;
export declare const QUITTERS_DAY: number;
export declare const GRAB_TIME: number;
export declare const PULL_TIME: number;
export declare function dateParts(day: number): { month: number; day: number; name: string };
export declare function dateText(day: number): string;
export declare function dayAt(seconds: number): number;
export declare function spawnEvery(seconds: number): number;
export declare function reachTime(seconds: number): number;
export declare function maxHands(seconds: number): number;
export declare function createGame(options?: { random?: () => number }): SlapGame;
export declare function friendDay(value: string | null | undefined): number | null;
export declare function resultLine(day: number, won: boolean): string;
export declare function shareMessage(day: number, won: boolean): string;
export declare const SLAP_LABELS: {
  title: string; metaTitle: string; metaDescription: string; lead: string; slapIt: string; friend: (day: number) => string; drawer: string;
  lastOne: string; welcomeBack: string; wasFriend: string; quittersDay: string; saved: string; slaps: string[]; lasted: string; wonTitle: string;
  lastStanding: (name: string) => string; numbers: (slaps: number, best: number) => string; bestToday: (day: number) => string;
  again: string; share: string; copied: string; copyFailed: string; soundOn: string; soundOff: string; real: string; realLink: string;
  howTitle: string; how: string[]; privacy: string; canvasLabel: string;
};
