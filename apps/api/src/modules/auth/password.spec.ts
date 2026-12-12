import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('produces a salted scrypt hash that verifies', async () => {
    const password = 'correct horse battery staple';
    const hash = await hashPassword(password);

    expect(hash).not.toContain(password);
    expect(hash).toMatch(/^scrypt\$16384\$8\$1\$/);
    await expect(verifyPassword(password, hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong password', hash)).resolves.toBe(false);
  });

  it('uses a unique salt for every hash', async () => {
    const [first, second] = await Promise.all([
      hashPassword('same password'),
      hashPassword('same password'),
    ]);

    expect(first).not.toBe(second);
  });

  it('rejects malformed stored hashes', async () => {
    await expect(verifyPassword('password', 'not-a-hash')).resolves.toBe(false);
    await expect(
      verifyPassword('password', 'scrypt$0$8$1$c2FsdA$aGFzaA'),
    ).resolves.toBe(false);
    await expect(
      verifyPassword('password', 'scrypt$16384$8$1$$'),
    ).resolves.toBe(false);
    await expect(
      verifyPassword('password', 'bcrypt$16384$8$1$c2FsdA$aGFzaA'),
    ).resolves.toBe(false);
  });

  it('verifies against parameters encoded in the hash', async () => {
    const hash = await hashPassword('parameterized');
    const [algorithm, , , , salt, digest] = hash.split('$');

    // Same salt/digest but different cost parameters must not verify.
    const tampered = [algorithm, '32768', '8', '1', salt, digest].join('$');

    await expect(verifyPassword('parameterized', tampered)).resolves.toBe(
      false,
    );
  });
});
