import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VInput from './VInput.svelte';

describe('VInput', () => {
  it('renders floating label by default and updates value on input event', async () => {
    const { container } = render(VInput, {
      props: {
        id: 'email-field',
        label: 'Email Address',
        placeholder: 'you@example.com',
        value: ''
      }
    });

    const input = screen.getByLabelText('Email Address') as HTMLInputElement;
    expect(container.querySelector('.vexa-floating-label')).toBeTruthy();
    expect(input.placeholder).toBe(' ');

    await fireEvent.input(input, { target: { value: 'harry@vexa.dev' } });
    expect(input.value).toBe('harry@vexa.dev');
  });

  it('displays error message, data-error attribute, and border-danger class when error is set', () => {
    render(VInput, {
      props: {
        id: 'username-field',
        label: 'Username',
        value: 'ab',
        hint: 'Must be at least 3 characters',
        error: 'Username is too short'
      }
    });

    const input = screen.getByLabelText('Username');
    expect(input.getAttribute('data-error')).toBe('true');
    expect(input.className).toContain('border-danger');
    expect(screen.getByText('Username is too short')).toBeTruthy();
    expect(screen.queryByText('Must be at least 3 characters')).toBeNull();
  });

  it('supports array error prop by displaying the first message', () => {
    render(VInput, {
      props: {
        id: 'code-field',
        label: 'Invite Code',
        value: '',
        error: ['Code is required', 'Invalid format']
      }
    });

    expect(screen.getByText('Code is required')).toBeTruthy();
    expect(screen.queryByText('Invalid format')).toBeNull();
  });

  it('applies disabled attribute and toggles password visibility', async () => {
    const { unmount } = render(VInput, {
      props: {
        id: 'locked-field',
        label: 'API Key',
        value: 'sk-123',
        disabled: true
      }
    });

    const lockedInput = screen.getByLabelText('API Key') as HTMLInputElement;
    expect(lockedInput.disabled).toBe(true);
    unmount();

    render(VInput, {
      props: {
        id: 'pw-field',
        label: 'Password',
        type: 'password',
        value: 'secret'
      }
    });

    const pwInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(pwInput.type).toBe('password');

    const toggleBtn = screen.getByTitle('Show password');
    await fireEvent.click(toggleBtn);
    expect(pwInput.type).toBe('text');
  });

  it('validates email live on blur and clears immediately on valid input', async () => {
    render(VInput, {
      props: { id: 'live-email', label: 'Work Email', type: 'email', value: 'bad-email' }
    });

    const input = screen.getByLabelText('Work Email') as HTMLInputElement;
    expect(screen.queryByText('Please enter a valid email address.')).toBeNull();

    await fireEvent.blur(input);
    expect(screen.getByText('Please enter a valid email address.')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await fireEvent.input(input, { target: { value: 'ops@vexa.dev' } });
    expect(screen.queryByText('Please enter a valid email address.')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });
});
