import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "That name is a bit long."),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  message: z.string().trim().min(10, "A little more detail would help (10+ characters).").max(2000, "Please keep it under 2000 characters."),
  /** Honeypot: real visitors never fill this. */
  website: z.string().max(0).optional().default(""),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const CHAT_LIMITS = { maxMessages: 16, maxChars: 800, maxBodyBytes: 24_000 } as const;

export const chatRequestSchema = z.object({
  offline: z.boolean().optional(),
  messages: z
    .array(
      z.object({
        id: z.string().max(80).optional(),
        role: z.enum(["user", "assistant"]),
        parts: z.array(z.object({ type: z.string(), text: z.string().optional() }).loose()).max(20),
      }).loose(),
    )
    .min(1)
    .max(60),
});
