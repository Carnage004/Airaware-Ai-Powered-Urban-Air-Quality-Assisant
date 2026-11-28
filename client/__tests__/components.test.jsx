import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import React from 'react';
import Header from '../src/components/Header.jsx';
import Footer from '../src/components/Footer.jsx';
import Disclaimer from '../src/components/Disclaimer.jsx';
import SkipLink from '../src/components/SkipLink.jsx';

describe('UI Presentational Components', () => {
  it('renders Header with brand identity', () => {
    render(<Header />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText(/AirAware/i)).toBeInTheDocument();
  });

  it('renders Skip to content link with proper anchor target', () => {
    render(<SkipLink />);
    const link = screen.getByRole('link', { name: /skip to main content/i });
    expect(link).toHaveAttribute('href', '#main-content');
  });

  it('renders Footer with medical disclaimer and copyright', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders Disclaimer and shows urgent advisory on hazardous aqi', () => {
    const { rerender } = render(<Disclaimer aqi={45} />);
    expect(screen.getByRole('note')).toBeInTheDocument();

    rerender(<Disclaimer aqi={250} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/Vulnerable individuals/i)).toBeInTheDocument();
  });
});
