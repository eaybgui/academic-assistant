import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ThemeSwitch from './ThemeSwitch';

describe('ThemeSwitch', () => {
  it('is a switch named Dark mode that is off while the resolved theme is light', () => {
    render(<ThemeSwitch resolved="light" onChange={vi.fn()} />);

    expect(screen.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('is on while the resolved theme is dark', () => {
    render(<ThemeSwitch resolved="dark" onChange={vi.fn()} />);

    expect(screen.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true');
  });

  it('asks for dark when flipped from light', () => {
    const onChange = vi.fn();
    render(<ThemeSwitch resolved="light" onChange={onChange} />);

    fireEvent.click(screen.getByRole('switch', { name: 'Dark mode' }));

    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('asks for light when flipped from dark', () => {
    const onChange = vi.fn();
    render(<ThemeSwitch resolved="dark" onChange={onChange} />);

    fireEvent.click(screen.getByRole('switch', { name: 'Dark mode' }));

    expect(onChange).toHaveBeenCalledWith('light');
  });
});
