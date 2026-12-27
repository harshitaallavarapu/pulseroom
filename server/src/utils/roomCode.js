import { randomInt } from 'node:crypto';

// Capitals + digits WITHOUT look-alikes: no 0/O, no 1/I/L
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 characters
export const ROOM_CODE_LENGTH = 6;

// Returns a random code like "K7QM2X"
export const generateRoomCode = () => {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
};