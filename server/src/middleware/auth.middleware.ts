import { clerkMiddleware, getAuth } from '@clerk/express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';

/**
 * The Clerk keys from the environment. Spaces around a key, as can slip into an `.env` file, are
 * trimmed; a missing, blank or wrong-kind key fails.
 */
const clerkKeysSchema = z.object({
  CLERK_SECRET_KEY: z
    .string()
    .trim()
    .regex(/^sk_(test|live)_\S+$/),
  CLERK_PUBLISHABLE_KEY: z
    .string()
    .trim()
    .regex(/^pk_(test|live)_\S+$/),
});

/** A signed-in user's Clerk ID, as `requireUser` stores it in `res.locals.userId`. */
const userIdSchema = z.string().min(1);

/** Clerk's middleware for one pair of raw key values, or null when those keys aren't valid. */
interface ClerkForKeys {
  /** The raw `CLERK_SECRET_KEY` it was built from. */
  secretKey: string | undefined;
  /** The raw `CLERK_PUBLISHABLE_KEY` it was built from. */
  publishableKey: string | undefined;
  /** The middleware, or null when the keys failed the check. */
  middleware: RequestHandler | null;
}

/** The last keys seen and what they produced, so the keys are only checked again when they change. */
let current: ClerkForKeys | null = null;

/**
 * Gets Clerk's middleware for the keys in the environment. The keys are checked, and the
 * middleware built, only when they differ from last time, so a change (such as a test swapping
 * the keys) never reuses middleware built for other keys.
 *
 * @returns Clerk's middleware, or null when the keys are missing or invalid.
 */
function clerkForCurrentKeys(): RequestHandler | null {
  const { CLERK_SECRET_KEY: secretKey, CLERK_PUBLISHABLE_KEY: publishableKey } = process.env;
  if (current && current.secretKey === secretKey && current.publishableKey === publishableKey) {
    return current.middleware;
  }
  const keys = clerkKeysSchema.safeParse({
    CLERK_SECRET_KEY: secretKey,
    CLERK_PUBLISHABLE_KEY: publishableKey,
  });
  current = {
    secretKey,
    publishableKey,
    middleware: keys.success
      ? clerkMiddleware({
          secretKey: keys.data.CLERK_SECRET_KEY,
          publishableKey: keys.data.CLERK_PUBLISHABLE_KEY,
        })
      : null,
  };
  return current.middleware;
}

/**
 * Reads the Clerk session token sent with the request. Answers 503 when the keys aren't set or
 * aren't valid keys, so routes that need sign-in fail clearly instead of crashing on every
 * request.
 *
 * @param req The request.
 * @param res The response.
 * @param next Continues to the next handler.
 */
export function clerkSession(req: Request, res: Response, next: NextFunction): void {
  const clerk = clerkForCurrentKeys();
  if (!clerk) {
    res.status(503).json({ success: false, error: 'Sign-in is not configured on the server.' });
    return;
  }
  void clerk(req, res, next);
}

/**
 * Answers 401 unless the request comes from a signed-in Clerk user, and otherwise puts their user
 * ID in `res.locals.userId` for the handlers after it.
 *
 * @param req The request, after `clerkSession`.
 * @param res The response.
 * @param next Continues to the next handler.
 */
export function requireUser(req: Request, res: Response, next: NextFunction): void {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ success: false, error: 'Log in to continue.' });
    return;
  }
  res.locals.userId = userId;
  next();
}

/**
 * The signed-in user's Clerk ID that `requireUser` stored.
 *
 * @param res The response.
 * @returns The user ID.
 * @throws {Error} If `requireUser` didn't run first, so no handler ever reads or writes scans
 *   under a missing ID.
 */
export function signedInUserId(res: Response): string {
  const result = userIdSchema.safeParse(res.locals.userId);
  if (!result.success) {
    throw new Error('No signed-in user: requireUser must run before this handler.');
  }
  return result.data;
}
