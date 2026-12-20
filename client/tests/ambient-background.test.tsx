import '@testing-library/jest-dom/vitest';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AmbientBackground } from '../src/dvie/components/AmbientBackground';
import { DEFAULT_INTERFACE_PREFS } from '../src/dvie/utils/interface-prefs';

afterEach(cleanup);

describe('AmbientBackground', () => {
  it('renders aria-hidden decorative layer and switches cleanly across background presets', () => {
    const { container, rerender } = render(<AmbientBackground prefs={DEFAULT_INTERFACE_PREFS} />);
    const layer = container.querySelector('.dvie-ambient');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer).toHaveAttribute('data-bg-style', 'none');
    expect(container.querySelector('.dvie-ambient__aurora')).toBeNull();
    expect(container.querySelector('.dvie-ambient__particles')).toBeNull();

    rerender(<AmbientBackground prefs={{ ...DEFAULT_INTERFACE_PREFS, bgStyle: 'aurora' }} />);
    expect(container.querySelector('.dvie-ambient__aurora')).toBeInTheDocument();
    expect(container.querySelector('.dvie-ambient__shapes')).toBeInTheDocument();

    rerender(<AmbientBackground prefs={{ ...DEFAULT_INTERFACE_PREFS, bgStyle: 'particles' }} />);
    expect(container.querySelector('.dvie-ambient__particles')).toBeInTheDocument();

    rerender(
      <AmbientBackground
        prefs={{ ...DEFAULT_INTERFACE_PREFS, bgStyle: 'grid', showParticles: false }}
      />,
    );
    expect(container.querySelector('.dvie-ambient__grid')).toBeInTheDocument();
    expect(container.querySelector('.dvie-ambient__particles')).toBeNull();
  });

  it('hides all decorative layers when motion is set to reduced', () => {
    const { container } = render(
      <AmbientBackground
        prefs={{
          ...DEFAULT_INTERFACE_PREFS,
          bgStyle: 'aurora',
          motion: 'reduced',
          showParticles: true,
          showFloatingShapes: true,
        }}
      />,
    );
    const layer = container.querySelector('.dvie-ambient');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer).toHaveAttribute('data-motion', 'reduced');
    expect(container.querySelector('.dvie-ambient__aurora')).toBeNull();
    expect(container.querySelector('.dvie-ambient__particles')).toBeNull();
    expect(container.querySelector('.dvie-ambient__shapes')).toBeNull();
  });
});
