import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { axe, toHaveNoViolations } from 'jest-axe';
import Header from '../src/components/Header.jsx';
import Footer from '../src/components/Footer.jsx';
import Disclaimer from '../src/components/Disclaimer.jsx';
import SkipLink from '../src/components/SkipLink.jsx';
import ImpactSummary from '../src/components/ImpactSummary.jsx';
import PlanView from '../src/components/PlanView.jsx';

expect.extend(toHaveNoViolations);

describe('Accessibility tests with jest-axe (zero violations)', () => {
  it('Header has no accessibility violations', async () => {
    const { container } = render(<Header />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Footer has no accessibility violations', async () => {
    const { container } = render(<Footer />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Disclaimer has no accessibility violations', async () => {
    const { container } = render(<Disclaimer aqi={150} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('SkipLink has no accessibility violations', async () => {
    const { container } = render(<SkipLink />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('ImpactSummary has no accessibility violations', async () => {
    const mockImpact = {
      dailyExposure: { before: 100, after: 40, unit: 'units', reduction: '~60%' },
      dailyCO2: { before: 2000, after: 800, unit: 'g CO2', reduction: '~1200 g' },
      methodology: 'Mathematical reduction model using EPA guidelines.',
    };
    const { container } = render(<ImpactSummary impact={mockImpact} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('PlanView with fallback notice has no accessibility violations', async () => {
    const mockPlan = {
      dailyRoutine: [{ time: 'Morning', activity: 'Commute', recommendation: 'Wear N95', why: 'Peak PM2.5', impact: 'Reduces intake' }],
      indoorHacks: [{ title: 'Purifier', description: 'Run on high', why: 'Cleans air', costLevel: 'low', impact: 'Cleans 70%' }],
      sustainableAlternatives: [{ current: 'Car', alternative: 'Metro', benefit: 'Less smog', co2Reduction: '~1.2kg', costLevel: 'low' }],
      communityActions: [{ action: 'Carpool', description: 'Coordinate with neighbors', impact: 'Lowers traffic' }],
    };
    const { container } = render(<PlanView planData={mockPlan} source="fallback" loading={false} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
