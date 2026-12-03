import { createRawSnippet } from 'svelte';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import VCard from './VCard.svelte';

const contentSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<div>${text}</div>`
  }));

describe('VCard', () => {
  it('renders title, subtitle, actions, and children with default surface and padding', () => {
    const { container } = render(VCard, {
      props: {
        title: 'Revenue Overview',
        subtitle: 'Monthly recurring metrics',
        actions: contentSnippet('Export'),
        children: contentSnippet('Card Body Content')
      }
    });

    expect(screen.getByText('Revenue Overview')).toBeTruthy();
    expect(screen.getByText('Monthly recurring metrics')).toBeTruthy();
    expect(screen.getByText('Export')).toBeTruthy();
    expect(screen.getByText('Card Body Content')).toBeTruthy();

    const card = container.firstElementChild as HTMLElement;
    expect(card.className).toContain('vexa-card');
    expect(card.className).toContain('p-5');
  });

  it('applies interactive and hero surface classes', () => {
    const { container: interactiveContainer } = render(VCard, {
      props: {
        interactive: true,
        children: contentSnippet('Interactive')
      }
    });
    expect((interactiveContainer.firstElementChild as HTMLElement).className).toContain(
      'vexa-card-interactive'
    );

    const { container: heroContainer } = render(VCard, {
      props: {
        hero: true,
        interactive: true,
        children: contentSnippet('Hero')
      }
    });
    expect((heroContainer.firstElementChild as HTMLElement).className).toContain('vexa-card-hero');
  });

  it('supports none, sm, and md padding modes', () => {
    const { container: noneContainer } = render(VCard, {
      props: {
        padding: 'none',
        children: contentSnippet('Flush')
      }
    });
    expect((noneContainer.firstElementChild as HTMLElement).className).toContain('overflow-hidden');

    const { container: smContainer } = render(VCard, {
      props: {
        padding: 'sm',
        children: contentSnippet('Compact')
      }
    });
    expect((smContainer.firstElementChild as HTMLElement).className).toContain('p-4');
  });

  it('overrides conflicting padding classes via cn()', () => {
    const { container } = render(VCard, {
      props: {
        padding: 'md',
        class: 'p-8 border-primary',
        children: contentSnippet('Custom')
      }
    });

    const card = container.firstElementChild as HTMLElement;
    expect(card.className).toContain('p-8');
    expect(card.className).toContain('border-primary');
    expect(card.className).not.toContain('p-5');
  });
});
