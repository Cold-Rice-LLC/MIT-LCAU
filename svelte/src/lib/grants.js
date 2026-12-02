import { dayKey } from '#lib/events.js';

/**
 * Whether `doc` still shows: a grant until the end of its Closes On day in
 * Cambridge, and anything without one always.
 */
export const isOpen = ({ closesOn }, now = new Date()) => !closesOn || closesOn >= dayKey(now);
