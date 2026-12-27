// A participant id is a random UUID (v4) made by the audience member's browser,
// e.g. "3f2a9c1e-7b4d-4e2a-9c1f-0a8b7c6d5e4f". We accept only that exact shape.
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isParticipantId = (value) => typeof value === 'string' && UUID_V4.test(value);