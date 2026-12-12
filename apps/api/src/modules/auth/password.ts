import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// scrypt parameters. N=16384, r=8, p=1 needs ~16 MiB per hash, which keeps
// sign-up responsive while staying far above a plain digest. Parameters are
// encoded in the stored value so they can be raised later without breaking
// existing hashes.
const COST_N = 16384;
const BLOCK_SIZE_R = 8;
const PARALLELIZATION_P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const ALGORITHM = 'scrypt';

/** Upper bound on scrypt memory so a corrupted row cannot exhaust the process. */
const MAX_MEMORY_BYTES = 256 * 1024 * 1024;

function deriveKey(
  password: string,
  salt: Buffer,
  keyLength: number,
  costN: number,
  blockSize: number,
  parallelization: number,
): Promise<Buffer> {
  // scrypt needs roughly 128 * N * r bytes plus overhead; Node's default
  // maxmem (32 MiB) is too low once cost parameters are raised, so size it
  // from the stored values.
  const maxmem = 128 * costN * blockSize + 1024 * 1024;

  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      keyLength,
      { N: costN, r: blockSize, p: parallelization, maxmem },
      (error, derivedKey) => {
        if (error) {
          reject(error);
        } else {
          resolve(derivedKey);
        }
      },
    );
  });
}

/** Hashes a password as `scrypt$N$r$p$<salt>$<hash>` (base64url parts). */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derivedKey = await deriveKey(
    password,
    salt,
    KEY_LENGTH,
    COST_N,
    BLOCK_SIZE_R,
    PARALLELIZATION_P,
  );

  return [
    ALGORITHM,
    COST_N,
    BLOCK_SIZE_R,
    PARALLELIZATION_P,
    salt.toString('base64url'),
    derivedKey.toString('base64url'),
  ].join('$');
}

/** Verifies a password against a stored hash in constant time. */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [algorithm, costN, blockSize, parallelization, salt, hash] =
    storedHash.split('$');

  if (
    algorithm !== ALGORITHM ||
    costN === undefined ||
    blockSize === undefined ||
    parallelization === undefined ||
    salt === undefined ||
    hash === undefined
  ) {
    return false;
  }

  const N = Number(costN);
  const r = Number(blockSize);
  const p = Number(parallelization);

  // Bounds guard against a corrupted row turning verification into a CPU or
  // memory sink.
  if (
    !Number.isInteger(N) ||
    N < 2 ||
    N > 1_048_576 ||
    !Number.isInteger(r) ||
    r < 1 ||
    r > 32 ||
    !Number.isInteger(p) ||
    p < 1 ||
    p > 4 ||
    128 * N * r > MAX_MEMORY_BYTES
  ) {
    return false;
  }

  const saltBuffer = Buffer.from(salt, 'base64url');
  const expected = Buffer.from(hash, 'base64url');

  if (saltBuffer.length === 0 || expected.length === 0) {
    return false;
  }

  let derivedKey: Buffer;

  try {
    derivedKey = await deriveKey(
      password,
      saltBuffer,
      expected.length,
      N,
      r,
      p,
    );
  } catch {
    // Fail closed: malformed parameters must never authenticate.
    return false;
  }

  return (
    derivedKey.length === expected.length &&
    timingSafeEqual(derivedKey, expected)
  );
}
