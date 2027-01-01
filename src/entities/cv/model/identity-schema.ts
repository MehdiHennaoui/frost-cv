import { z } from "zod";

// Its own file: cv.ts needs the empty value and cv-content-schema.ts imports cv.ts.
export const identitySchema = z.object({
	firstName: z.string(),
	lastName: z.string(),
	jobTitle: z.string(),
	email: z.string(),
	phone: z.string(),
	postalCode: z.string(),
	linkedin: z.string(),
	github: z.string(),
	website: z.string(),
	description: z.string(),
});

export type Identity = z.infer<typeof identitySchema>;

export const EMPTY_IDENTITY = Object.fromEntries(
	Object.keys(identitySchema.shape).map((key) => [key, ""]),
) as Identity;
