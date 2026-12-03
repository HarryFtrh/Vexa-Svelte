import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VBadge from './VBadge.svelte';

const textSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<span>${text}</span>`
  }));

describe('VBadge', () => {
  it('renders children with soft primary variant by default', () => {
    const { container } = render(VBadge, {
      props: {
        children: textSnippet('Active')
      }
    });

    expect(screen.getByText('Active')).toBeTruthy();
    const badge = container.firstElementChild as HTMLElement;
    expect(badge.className).toContain('bg-primary-soft');
    expect(badge.className).toContain('text-primary');
  });

  it('renders solid and neutral variants correctly', () => {
    const { container: solidContainer } = render(VBadge, {
      props: {
        variant: 'success',
        solid: true,
        children: textSnippet('Paid')
      }
    });

    const solidBadge = solidContainer.firstElementChild as HTMLElement;
    expect(solidBadge.className).toContain('bg-success');
    expect(solidBadge.className).toContain('text-primary-foreground');

    const { container: neutralContainer } = render(VBadge, {
      props: {
        variant: 'neutral',
        children: textSnippet('Draft')
      }
    });

    const neutralBadge = neutralContainer.firstElementChild as HTMLElement;
    expect(neutralBadge.className).toContain('bg-subtle');
    expect(neutralBadge.className).toContain('text-secondary');
  });

  it('renders status dot indicator only when dot prop is true', () => {
    const { container: withoutDot } = render(VBadge, {
      props: {
        children: textSnippet('Pending')
      }
    });
    expect(withoutDot.querySelector('.h-1\\.5.w-1\\.5')).toBeNull();

    const { container: withDot } = render(VBadge, {
      props: {
        dot: true,
        variant: 'warning',
        children: textSnippet('Queued')
      }
    });
    expect(withDot.querySelector('.h-1\\.5.w-1\\.5')).toBeTruthy();
  });

  it('overrides conflicting classes via cn()', () => {
    const { container } = render(VBadge, {
      props: {
        variant: 'primary',
        solid: true,
        class: 'bg-emerald-600 px-4',
        children: textSnippet('Custom')
      }
    });

    const badge = container.firstElementChild as HTMLElement;
    expect(badge.className).toContain('bg-emerald-600');
    expect(badge.className).toContain('px-4');
    expect(badge.className).not.toContain('bg-primary');
    expect(badge.className).not.toContain('px-2');
  });
});
