// Every secret comes from one key, PHOTO_KEY: 32 bytes in base64, never in the repository.
// `derive`, `seal` and `open` are chrisJuresh/landing's, so its tools read what these write.
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';

/** @param {Buffer} key @param {string} purpose @param {string} [id] */
export const derive = (key, purpose, id = '') =>
  Buffer.from(hkdfSync('sha256', key, Buffer.from('landing'), `${purpose}|${id}`, 32));

export function photoKey() {
  const key = Buffer.from(process.env.PHOTO_KEY ?? '', 'base64');
  if (key.length !== 32) throw new Error('PHOTO_KEY must be 32 bytes in base64');
  return key;
}

/**
 * What a photograph is called in the store: nothing anybody could guess from its name here.
 * `version` changes with the picture, so that a deployment never finds another's under its name.
 *
 * @param {Buffer} key @param {string} name @param {string} version
 */
export const storedAs = (key, name, version) =>
  createHmac('sha256', derive(key, 'name')).update(`${name}|${version}`).digest('hex').slice(0, 32);

/** nonce (12) | ciphertext | tag (16), which is what WebCrypto expects.
 *  @param {Buffer} key @param {Buffer} bytes */
export function seal(key, bytes) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  return Buffer.concat([nonce, cipher.update(bytes), cipher.final(), cipher.getAuthTag()]);
}

/** @param {Buffer} key @param {Buffer} sealed */
export function open(key, sealed) {
  const plain = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12));
  plain.setAuthTag(sealed.subarray(-16));
  return Buffer.concat([plain.update(sealed.subarray(12, -16)), plain.final()]);
}

/** @param {Buffer} key @param {number} length */
export const stream = (key, length) =>
  createCipheriv('aes-256-ctr', key, Buffer.alloc(16)).update(Buffer.alloc(length));
