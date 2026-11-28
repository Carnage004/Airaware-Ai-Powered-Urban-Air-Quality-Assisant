import React, { useState } from 'react';

export function ImpactSummary({ impact, planSource = 'ai' }) {
  const [showMethodology, setShowMethodology] = useState(false);

  if (!impact) return null;

  const { dailyExposure, dailyCO2, methodology } = impact;

  return (
    <section className="impact-summary-card" aria-labelledby="impact-heading">
      <div className="impact-summary-card__header">
        <h2 id="impact-heading">Your Projected Impact</h2>
        <span className="badge badge--estimate">Approximate Projections</span>
      </div>
      <p className="impact-provenance">
        Plan recommendations: {planSource === 'ai' ? 'Gemini AI' : 'local guidance'}. Impact figures are calculated by AirAware from your profile and current AQI inputs; they are estimates, not measured outcomes.
      </p>

      <div className="impact-metrics-grid">
        {/* Exposure reduction */}
        <div className="impact-box">
          <span className="impact-box__title">Daily Inhaled PM2.5 Exposure</span>
          <div className="impact-box__comparison">
            <div className="impact-stat">
              <span className="impact-stat__label">Standard Exposure:</span>
              <span className="impact-stat__value impact-stat__value--before">
                {dailyExposure?.before} <small>{dailyExposure?.unit}</small>
              </span>
            </div>
            <div className="impact-stat">
              <span className="impact-stat__label">With Plan Followed:</span>
              <span className="impact-stat__value impact-stat__value--after">
                {dailyExposure?.after} <small>{dailyExposure?.unit}</small>
              </span>
            </div>
          </div>
          <div className="impact-box__delta">
            <span>Exposure Reduction:</span>
            <strong>{dailyExposure?.reduction}</strong>
          </div>
        </div>

        {/* Carbon emissions avoided */}
        <div className="impact-box">
          <span className="impact-box__title">Daily Carbon Footprint</span>
          <div className="impact-box__comparison">
            <div className="impact-stat">
              <span className="impact-stat__label">Baseline Footprint:</span>
              <span className="impact-stat__value impact-stat__value--before">
                {dailyCO2?.before} <small>{dailyCO2?.unit}</small>
              </span>
            </div>
            <div className="impact-stat">
              <span className="impact-stat__label">With Sustainable Shifts:</span>
              <span className="impact-stat__value impact-stat__value--after">
                {dailyCO2?.after} <small>{dailyCO2?.unit}</small>
              </span>
            </div>
          </div>
          <div className="impact-box__delta">
            <span>CO₂ Avoided:</span>
            <strong>{dailyCO2?.reduction}</strong>
          </div>
        </div>
      </div>

      {methodology && (
        <div className="methodology-drawer">
          <button
            type="button"
            className="methodology-toggle-btn"
            onClick={() => setShowMethodology(!showMethodology)}
            aria-expanded={showMethodology}
          >
            {showMethodology ? 'Hide Scientific Methodology' : 'How we estimated these figures ▾'}
          </button>
          {showMethodology && (
            <div className="methodology-content">
              <p>{methodology}</p>
              <small>
                Note: These are simplified model calculations using the assumptions shown above. They are intended for comparing choices, not predicting a measured personal exposure or verified emissions total.
              </small>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
export default ImpactSummary;
