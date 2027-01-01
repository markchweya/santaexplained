// Minimal types for the shared film engine (film.js), for episode scripts written in TypeScript.
export type Vec3 = [number, number, number];
/** camera: position, look-at target, vertical field of view in degrees */
export type Cam = [number, number, number, number, number, number, number];
/** where a character stands: x, y, z, facing angle (radians), optional head height */
export type Spot = [number, number, number, number, number?];
export interface Hand { pos: Vec3; f: Vec3; n: Vec3; curl: number[]; pole?: Vec3; w?: number }
export interface Pose { [k: string]: any; R: Hand; L: Hand; bootR: number[]; bootL: number[]; head: number[]; smile: number; browL: number; browR: number }
export interface Extra { [who: string]: any; pills?: [string, string, number, number, number, string?][] }
export interface Shot {
  place(t: number): Record<string, Spot>;
  ins?: [number, number, Cam | ((t: number) => Cam), string?][];
  cams?: Record<string, Cam>;
  ov?: [string, number, number, string | Vec3][];
  focus?: string;
  act?(t: number, p: Pose, X: Extra, sh: { start: number; end: number }): void;
}
export const THREE: any;
export function initFilm(dir: string, opt?: object): Promise<any>;
