import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ThemeControl from './ThemeControl';

describe('ThemeControl', () => {
  it('shows System, Light and Dark radios with the current one checked', () => {
    render(<ThemeControl preference="light" onChange={vi.fn()} collapsed={false} />);

    expect(screen.getByRole('radiogroup', { name: 'Theme' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((radio) => radio.textContent)).toEqual(['System', 'Light', 'Dark']);
    expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Dark' })).not.toBeChecked();
  });

  it('reports the clicked option', () => {
    const onChange = vi.fn();
    render(<ThemeControl preference="system" onChange={onChange} collapsed={false} />);

    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));

    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('collapses to one icon button that names the current theme and cycles System, Light, Dark', () => {
    const onChange = vi.fn();
    const { rerender } = render(<ThemeControl preference="system" onChange={onChange} collapsed />);

    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Theme: System' }));
    expect(onChange).toHaveBeenLastCalledWith('light');

    rerender(<ThemeControl preference="light" onChange={onChange} collapsed />);
    fireEvent.click(screen.getByRole('button', { name: 'Theme: Light' }));
    expect(onChange).toHaveBeenLastCalledWith('dark');

    rerender(<ThemeControl preference="dark" onChange={onChange} collapsed />);
    fireEvent.click(screen.getByRole('button', { name: 'Theme: Dark' }));
    expect(onChange).toHaveBeenLastCalledWith('system');
  });
});
