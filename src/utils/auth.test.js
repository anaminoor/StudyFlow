import { describe, expect, it } from 'vitest';
import { validateAuthInput } from './auth.js';

describe('validateAuthInput', () => {
  it('resolves with a trimmed, lower-case email for a valid login', async () => {
    const result = await validateAuthInput({ email: '  Noor@StudyFlow.edu ', password: 'password123' });
    expect(result).toEqual({ name: '', email: 'noor@studyflow.edu', password: 'password123' });
  });

  it('rejects an email without an @', async () => {
    await expect(validateAuthInput({ email: 'noor.studyflow.edu', password: 'password123' }))
      .rejects.toThrow('Please enter a valid email address');
  });

  it('rejects a missing password', async () => {
    await expect(validateAuthInput({ email: 'noor@studyflow.edu', password: '' }))
      .rejects.toThrow('Please enter your password.');
  });

  it('asks for a name when signing up', async () => {
    await expect(validateAuthInput({ name: '  ', email: 'noor@studyflow.edu', password: 'password123' }, true))
      .rejects.toThrow('Please enter your full name.');
  });

  it('needs at least 8 characters in a sign-up password', async () => {
    await expect(validateAuthInput({ name: 'Noor', email: 'noor@studyflow.edu', password: 'short' }, true))
      .rejects.toThrow('at least 8 characters');
  });
});
