export type RaciRole = "" | "R" | "A" | "C" | "I";
export type RaciGrid = Record<string, Record<string, RaciRole>>;
export declare const RACI_ROLES: readonly RaciRole[];
export declare const RACI_EXAMPLE: { tasks: string; people: string; grid: RaciGrid };
export declare function nextRole(role: string): RaciRole;
export declare function resizeGrid(tasks: string[], people: string[], previous?: RaciGrid): RaciGrid;
export declare function raciProblems(grid: RaciGrid, tasks: string[], people: string[]): Record<string, ("no-a" | "many-a" | "no-r")[]>;
export declare function accountableFor(grid: RaciGrid, task: string, people: string[]): string;
export declare function raciAsPlan(grid: RaciGrid, tasks: string[], people: string[], title?: string): string;
