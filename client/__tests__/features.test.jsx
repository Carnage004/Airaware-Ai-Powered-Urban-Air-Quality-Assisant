import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import ProfileForm from '../src/components/ProfileForm.jsx';
import AQIDashboard from '../src/components/AQIDashboard.jsx';
import ImpactSummary from '../src/components/ImpactSummary.jsx';

describe('ProfileForm and Dashboard interactions', () => {
  it('renders AQIDashboard metrics properly when data is passed', () => {
    const mockAqi = {
      current: {
        aqi: 155,
        dominantPollutant: 'PM2.5',
        pm25: 75,
        pm10: 120,
        no2: 30,
      },
      forecast: [],
    };
    render(<AQIDashboard aqiData={mockAqi} loading={false} cityName="London" />);
    expect(screen.getByText('155')).toBeInTheDocument();
    expect(screen.getByText(/London/i)).toBeInTheDocument();
    expect(screen.getAllByText(/PM2.5/i).length).toBeGreaterThan(0);
  });

  it('renders ImpactSummary metrics and toggles methodology breakdown', () => {
    const mockImpact = {
      dailyExposure: { before: 100, after: 40, unit: 'units', reduction: '~60%' },
      dailyCO2: { before: 2000, after: 800, unit: 'g CO2', reduction: '~1200 g' },
      methodology: 'Mathematical reduction model using EPA guidelines.',
    };
    render(<ImpactSummary impact={mockImpact} />);

    expect(screen.getByText('~60%')).toBeInTheDocument();
    expect(screen.getByText('~1200 g')).toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: /How we estimated these figures/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByText(/Mathematical reduction model/i)).toBeInTheDocument();
  });

  it('allows form interaction in ProfileForm and triggers submit handler', () => {
    const onSubmit = vi.fn();
    render(<ProfileForm onSubmit={onSubmit} loading={false} hasLocation={true} />);

    const submitBtn = screen.getByRole('button', { name: /Generate My Air Quality Plan/i });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);
    expect(onSubmit).toHaveBeenCalled();
  });
});
