// All supported notification states
export const STATES = Object.freeze({
  SCHEDULED: "scheduled",
  QUEUED: "queued",
  SENDING: "sending",
  RETRYING: "retrying",
  SENT: "sent",
  DELIVERED: "delivered",
  BOUNCED: "bounced",
  SUPPRESSED: "suppressed",
  DEAD: "dead"
});

// Allowed state transitions
const TRANSITIONS = Object.freeze({
  [STATES.SCHEDULED]: Object.freeze([
    STATES.QUEUED
  ]),

  [STATES.QUEUED]: Object.freeze([
    STATES.SENDING,
    STATES.SUPPRESSED
  ]),

  [STATES.SENDING]: Object.freeze([
    STATES.SENT,
    STATES.RETRYING
  ]),

  [STATES.RETRYING]: Object.freeze([
    STATES.SENDING,
    STATES.DEAD
  ]),

  [STATES.SENT]: Object.freeze([
    STATES.DELIVERED,
    STATES.BOUNCED
  ]),

  [STATES.DELIVERED]: Object.freeze([]),

  [STATES.BOUNCED]: Object.freeze([]),

  [STATES.SUPPRESSED]: Object.freeze([]),

  [STATES.DEAD]: Object.freeze([
    STATES.QUEUED
  ])
});

// States with no outgoing transitions
const TERMINAL_STATES = new Set([
  STATES.DELIVERED,
  STATES.BOUNCED,
  STATES.SUPPRESSED
]);

// Custom error for invalid transitions
export class InvalidTransitionError extends Error {
  constructor(from, to) {
    super(`Invalid state transition: ${from} -> ${to}`);

    this.name = "InvalidTransitionError";
    this.from = from;
    this.to = to;
  }
}

// Check whether a transition is allowed
export function canTransition(from, to) {
  if (
    typeof from !== "string" ||
    typeof to !== "string" ||
    !Object.hasOwn(TRANSITIONS, from)
  ) {
    return false;
  }

  return TRANSITIONS[from].includes(to);
}

// Validate and return the next state
export function transition(from, to) {
  if (!canTransition(from, to)) {
    throw new InvalidTransitionError(from, to);
  }

  return to;
}

// Check whether a state has no outgoing transitions
export function isTerminal(state) {
  return TERMINAL_STATES.has(state);
}

// Return a copy of the allowed transitions
export function getAllowedTransitions(state) {
  if (
    typeof state !== "string" ||
    !Object.hasOwn(TRANSITIONS, state)
  ) {
    return [];
  }

  return [...TRANSITIONS[state]];
}