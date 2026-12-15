import type { FrameId, RushId, SizeId, TechId } from "./catalog";

export type Orient = "p" | "l";

export interface Order {
  size: SizeId;
  orient: Orient;
  tech: TechId;
  frame: FrameId;
  rush: RushId;
  theme: string;
  name: string;
  email: string;
  consent: boolean;
}

export type RadioKey = "size" | "orient" | "tech" | "frame" | "rush";
export type TextKey = "theme" | "name" | "email";
export type Errors = Partial<Record<TextKey | "consent", string>>;
