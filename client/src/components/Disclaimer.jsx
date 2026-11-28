import React from 'react';

export function Disclaimer({ aqi }) {
  const isHazardous = aqi && aqi >= 201;

  return (
    <aside
      className={`disclaimer-card ${isHazardous ? 'disclaimer-card--urgent' : ''}`}
      role={isHazardous ? 'alert' : 'note'}
      aria-label="Medical Disclaimer"
    >
      <div className="disclaimer-card__content">
        <svg
          className="disclaimer-card__icon"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <p>
          <strong>Medical Notice:</strong> AirAware provides general wellness and routine guidance,
          not clinical medical diagnosis or treatment.
          {isHazardous && (
            <span className="disclaimer-card__highlight">
              {' '}Air pollution levels are currently high/hazardous. Vulnerable individuals, children, and those with asthma or cardiac conditions should strictly consult a physician or healthcare provider.
            </span>
          )}
        </p>
      </div>
    </aside>
  );
}
export default Disclaimer;
