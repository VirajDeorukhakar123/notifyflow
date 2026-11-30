
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  STATES,
  canTransition,
  transition,
  isTerminal,
  getAllowedTransitions,
  InvalidTransitionError
} from "../src/state-machine.js";

describe("Message states", () => {
  it("contains exactly nine states", () => {
    assert.equal(Object.keys(STATES).length, 9);
  });

  it("prevents modification of state constants", () => {
    assert.ok(Object.isFrozen(STATES));
  });
});

describe("Valid state transitions", () => {
  const validTransitions = [
    ["scheduled", "queued"],
    ["queued", "sending"],
    ["queued", "suppressed"],
    ["sending", "sent"],
    ["sending", "retrying"],
    ["retrying", "sending"],
    ["retrying", "dead"],
    ["sent", "delivered"],
    ["sent", "bounced"],
    ["dead", "queued"]
  ];

  for (const [from, to] of validTransitions) {
    it(`allows ${from} -> ${to}`, () => {
      assert.equal(canTransition(from, to), true);
    });
  }
});

describe("Invalid state transitions", () => {
  const invalidTransitions = [
    ["queued", "delivered"],
    ["queued", "sent"],
    ["sending", "queued"],
    ["delivered", "sending"],
    ["bounced", "queued"],
    ["suppressed", "sending"],
    ["dead", "sending"],
    ["sent", "retrying"],
    ["queued", "queued"],
    ["unknown", "queued"],
    ["queued", "unknown"],
    ["toString", "queued"],
    [null, "queued"]
  ];

  for (const [from, to] of invalidTransitions) {
    it(`rejects ${from} -> ${to}`, () => {
      assert.equal(canTransition(from, to), false);
    });
  }
});

describe("Transition function", () => {
  it("returns the next state for a valid transition", () => {
    assert.equal(
      transition(STATES.QUEUED, STATES.SENDING),
      STATES.SENDING
    );
  });

  it("throws InvalidTransitionError for an invalid transition", () => {
    assert.throws(
      () => transition(STATES.QUEUED, STATES.DELIVERED),
      InvalidTransitionError
    );
  });

  it("includes transition details in the error", () => {
    assert.throws(
      () => transition("queued", "delivered"),
      {
        name: "InvalidTransitionError",
        message: "Invalid state transition: queued -> delivered",
        from: "queued",
        to: "delivered"
      }
    );
  });
});

describe("Terminal states", () => {
  for (const state of ["delivered", "bounced", "suppressed"]) {
    it(`recognizes ${state} as terminal`, () => {
      assert.equal(isTerminal(state), true);
    });
  }

  for (const state of [
    "scheduled",
    "queued",
    "sending",
    "retrying",
    "sent",
    "dead",
    "unknown"
  ]) {
    it(`does not treat ${state} as terminal`, () => {
      assert.equal(isTerminal(state), false);
    });
  }
});

describe("Allowed transitions", () => {
  it("returns allowed transitions for queued", () => {
    assert.deepEqual(
      getAllowedTransitions("queued"),
      ["sending", "suppressed"]
    );
  });

  it("returns an empty array for delivered", () => {
    assert.deepEqual(
      getAllowedTransitions("delivered"),
      []
    );
  });

  it("returns an empty array for an unknown state", () => {
    assert.deepEqual(
      getAllowedTransitions("unknown"),
      []
    );
  });

  it("protects internal transition rules from mutation", () => {
    const allowed = getAllowedTransitions("queued");

    allowed.push("delivered");

    assert.equal(
      canTransition("queued", "delivered"),
      false
    );
  });
});

describe("Complete message lifecycle", () => {
  it("supports successful delivery", () => {
    let status = STATES.SCHEDULED;

    status = transition(status, STATES.QUEUED);
    status = transition(status, STATES.SENDING);
    status = transition(status, STATES.SENT);
    status = transition(status, STATES.DELIVERED);

    assert.equal(status, STATES.DELIVERED);
    assert.equal(isTerminal(status), true);
  });

  it("supports failure followed by successful retry", () => {
    let status = STATES.QUEUED;

    status = transition(status, STATES.SENDING);
    status = transition(status, STATES.RETRYING);
    status = transition(status, STATES.SENDING);
    status = transition(status, STATES.SENT);
    status = transition(status, STATES.DELIVERED);

    assert.equal(status, STATES.DELIVERED);
  });

  it("supports dead-letter replay", () => {
    let status = STATES.QUEUED;

    status = transition(status, STATES.SENDING);
    status = transition(status, STATES.RETRYING);
    status = transition(status, STATES.DEAD);
    status = transition(status, STATES.QUEUED);

    assert.equal(status, STATES.QUEUED);
  });

  it("supports recipient opt-out", () => {
    const status = transition(
      STATES.QUEUED,
      STATES.SUPPRESSED
    );

    assert.equal(isTerminal(status), true);
  });
});





