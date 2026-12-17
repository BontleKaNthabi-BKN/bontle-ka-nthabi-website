// Duplicate submission checker for the beauty academy website.
//
// Purpose: stop the SAME submission being processed twice (a double-click, a page
// refresh that re-posts, or a browser retry) — not to stop a visitor ever sending
// a second, genuinely different message. The guard is therefore keyed on the
// submission's content (email + IP + the meaningful form fields), with a short
// window. A different message from the same person is allowed straight away.
//
// In-memory only (resets on deploy); for a multi-instance deployment back this
// with Redis or a database instead.

import { createHash } from 'node:crypto';

interface SubmissionEntry {
  timestamp: number;
}

// Map of content fingerprint -> last time we saw that exact submission.
let submissionCache: Record<string, SubmissionEntry> = {};

// How long an identical submission is treated as a duplicate. Long enough to
// catch an accidental re-post (double-click / refresh), short enough not to trap
// a visitor who legitimately wants to send another message, or someone testing.
const DEDUPE_WINDOW_MS = 2 * 60 * 1000; // 2 minutes

// Clean up stale entries periodically so the cache cannot grow unbounded.
// unref() so this timer never keeps the process alive on its own.
const cleanupTimer = setInterval(() => {
  const cutoff = Date.now() - DEDUPE_WINDOW_MS;
  submissionCache = Object.fromEntries(
    Object.entries(submissionCache).filter(([, entry]) => entry.timestamp > cutoff)
  );
}, DEDUPE_WINDOW_MS);
cleanupTimer.unref?.();

/**
 * Builds a stable fingerprint for a submission from the sender and the content
 * that identifies it. Two posts with the same email, IP and content collide;
 * anything different (a new message, a different subject) does not.
 */
function fingerprint(email: string, ip: string, content: string): string {
  return createHash('sha256')
    .update(`${email.trim().toLowerCase()}|${ip}|${content.trim()}`)
    .digest('hex');
}

/**
 * Checks whether this exact submission was already seen within the dedupe window.
 * @param email The email address of the submission
 * @param ip The client IP of the request
 * @param content A string built from the submission's meaningful fields
 * @returns Promise<boolean> indicating if the submission is a duplicate
 */
export async function isDuplicateSubmission(email: string, ip: string, content = ''): Promise<boolean> {
  const cutoff = Date.now() - DEDUPE_WINDOW_MS;
  const entry = submissionCache[fingerprint(email, ip, content)];
  return !!entry && entry.timestamp > cutoff;
}

/**
 * Records a submission so an immediate re-post of the same content is caught.
 * Call this just before processing; roll it back with removeSubmission if the
 * submission ultimately fails, so the visitor can retry.
 * @param email The email address of the submission
 * @param ip The client IP of the request
 * @param content A string built from the submission's meaningful fields
 */
export async function recordSubmission(email: string, ip: string, content = ''): Promise<void> {
  submissionCache[fingerprint(email, ip, content)] = { timestamp: Date.now() };
}

/**
 * Removes a previously recorded submission so it is no longer treated as a
 * duplicate. Used to roll back a record when processing failed, which prevents a
 * failed send from locking the visitor out of retrying.
 * @param email The email address of the submission
 * @param ip The client IP of the request
 * @param content A string built from the submission's meaningful fields
 */
export async function removeSubmission(email: string, ip: string, content = ''): Promise<void> {
  delete submissionCache[fingerprint(email, ip, content)];
}
