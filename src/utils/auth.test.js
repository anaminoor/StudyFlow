import { beforeEach, describe, expect, it } from 'vitest';
import { addUserToLocalStorage, validateAuthInput, validateLoginCredentials } from './auth.js';
import { DEMO_ACCOUNT } from '../data/defaults.js';

// jsdom gives each test file a real localStorage; start every test from an empty one.
beforeEach(() => {
  localStorage.clear();
});

describe('validateAuthInput', () => {
  it('resolves with a trimmed, lower-case email', async () => {
    await expect(validateAuthInput({ email: '  Student@Example.COM ', password: 'secret' })).resolves.toEqual({
      name: '',
      email: 'student@example.com',
      password: 'secret',
    });
  });

  it('rejects an email without an @ and a domain', async () => {
    await expect(validateAuthInput({ email: 'student.example.com', password: 'secret' })).rejects.toThrow(
      'Please enter a valid email address',
    );
  });

  it('on sign-up, needs a name and a password of at least 8 characters', async () => {
    await expect(validateAuthInput({ email: 'a@b.co', password: 'longenough' }, true)).rejects.toThrow('full name');
    await expect(validateAuthInput({ name: 'Ana', email: 'a@b.co', password: 'short' }, true)).rejects.toThrow(
      'at least 8 characters',
    );
  });
});

describe('validateLoginCredentials', () => {
  it('logs in with the demo account', async () => {
    const user = await validateLoginCredentials(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    expect(user).toMatchObject({ id: DEMO_ACCOUNT.id, email: DEMO_ACCOUNT.email });
  });

  it('logs in to the demo account with the current password when an old one was saved', async () => {
    const oldDemo = { ...DEMO_ACCOUNT, name: 'Renamed', password: 'old-demo-password' };
    localStorage.setItem('sf_users', JSON.stringify([oldDemo]));
    const user = await validateLoginCredentials(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    expect(user).toMatchObject({ id: DEMO_ACCOUNT.id, name: 'Renamed' });
    await expect(validateLoginCredentials(DEMO_ACCOUNT.email, 'old-demo-password')).rejects.toThrow('password is incorrect');
  });

  it('rejects a wrong password', async () => {
    await expect(validateLoginCredentials(DEMO_ACCOUNT.email, 'wrong-password')).rejects.toThrow('password is incorrect');
  });

  it('rejects an email that has no account', async () => {
    await expect(validateLoginCredentials('nobody@example.com', 'whatever')).rejects.toThrow('No account was found');
  });
});

describe('addUserToLocalStorage', () => {
  it('saves a new account so it can log in', async () => {
    await addUserToLocalStorage({ name: 'Ana', email: 'ana@example.com', password: 'password123' });
    await expect(validateLoginCredentials('ana@example.com', 'password123')).resolves.toMatchObject({ name: 'Ana' });
  });

  it('refuses a second account with the same email', async () => {
    await addUserToLocalStorage({ name: 'Ana', email: 'ana@example.com', password: 'password123' });
    await expect(
      addUserToLocalStorage({ name: 'Other', email: 'ANA@example.com', password: 'password456' }),
    ).rejects.toThrow('already exists');
  });
});
