import React, { useState } from 'react';

export function PlanView({ planData, source, loading, onRetry }) {
  const [activeTab, setActiveTab] = useState('routine');

  if (loading) {
    return (
      <section className="plan-view plan-view--loading" aria-label="Plan Generation in Progress">
        <div className="loading-state" role="status" aria-live="polite">
          <span className="loading-orbit" aria-hidden="true"><span></span></span>
          <div className="loading-track" aria-hidden="true"><span className="loading-track__fill"></span></div>
          <p className="loading-state__message">Finding practical ways to make your day a little cleaner…</p>
        </div>
      </section>
    );
  }

  if (!planData) {
    return null;
  }

  const { dailyRoutine = [], indoorHacks = [], sustainableAlternatives = [], communityActions = [] } = planData;

  return (
    <section className="plan-view" aria-labelledby="plan-heading">
      <div className="plan-view__header">
        <div>
          <h2 id="plan-heading">Your Actionable Low-Emission Plan</h2>
          <p className="plan-view__subheading">
            Tailored specifically to your current local exposure risk and home habits.
          </p>
        </div>

        {source === 'fallback' && (
          <div className="notice-pill notice-pill--fallback" role="status" aria-live="polite">
            <span className="notice-pill__icon" aria-hidden="true">ℹ️</span>
            <div>
              <strong>Rule-Based Fallback Plan Active:</strong>
              <span> Generated via deterministic local guidelines because AI service is offline or unconfigured.</span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation tabs */}
      <div className="plan-tabs" role="tablist" aria-label="Plan Sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'routine'}
          className={`plan-tab-btn ${activeTab === 'routine' ? 'plan-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('routine')}
        >
          Daily Routine ({dailyRoutine.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'indoor'}
          className={`plan-tab-btn ${activeTab === 'indoor' ? 'plan-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('indoor')}
        >
          Indoor Hacks ({indoorHacks.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sustainable'}
          className={`plan-tab-btn ${activeTab === 'sustainable' ? 'plan-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('sustainable')}
        >
          Sustainable Alternatives ({sustainableAlternatives.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'community'}
          className={`plan-tab-btn ${activeTab === 'community' ? 'plan-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('community')}
        >
          Community Initiatives ({communityActions.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="tab-panel-content">
        {/* Daily Routine */}
        {activeTab === 'routine' && (
          <div className="cards-grid" role="tabpanel">
            {dailyRoutine.map((item, idx) => (
              <article key={idx} className="plan-card">
                <div className="plan-card__badge-row">
                  <span className="badge badge--time">{item.time}</span>
                  <span className="badge badge--activity">{item.activity}</span>
                </div>
                <h3 className="plan-card__title">{item.recommendation}</h3>
                <p className="plan-card__why">
                  <strong>Why it works:</strong> {item.why}
                </p>
                <div className="plan-card__impact">
                  <span className="impact-indicator">Impact:</span> {item.impact}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Indoor Air Hacks */}
        {activeTab === 'indoor' && (
          <div className="cards-grid" role="tabpanel">
            {indoorHacks.map((item, idx) => (
              <article key={idx} className="plan-card">
                <div className="plan-card__badge-row">
                  <span className={`badge badge--cost-${item.costLevel || 'low'}`}>
                    {item.costLevel ? `${item.costLevel.toUpperCase()} COST` : 'ZERO COST'}
                  </span>
                </div>
                <h3 className="plan-card__title">{item.title}</h3>
                <p className="plan-card__desc">{item.description}</p>
                <p className="plan-card__why">
                  <strong>Why it matters:</strong> {item.why}
                </p>
                <div className="plan-card__impact">
                  <span className="impact-indicator">Estimated Benefit:</span> {item.impact}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Sustainable Alternatives */}
        {activeTab === 'sustainable' && (
          <div className="cards-grid" role="tabpanel">
            {sustainableAlternatives.map((item, idx) => (
              <article key={idx} className="plan-card">
                <div className="plan-card__comparison">
                  <span className="comparison-from">{item.current}</span>
                  <span className="comparison-arrow" aria-hidden="true">➔</span>
                  <span className="comparison-to">{item.alternative}</span>
                </div>
                <p className="plan-card__desc">{item.benefit}</p>
                <div className="plan-card__impact plan-card__impact--highlight">
                  <span>Emission Avoidance:</span> <strong>{item.co2Reduction}</strong>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Community Actions */}
        {activeTab === 'community' && (
          <div className="cards-grid" role="tabpanel">
            {communityActions.map((item, idx) => (
              <article key={idx} className="plan-card">
                <h3 className="plan-card__title">{item.action}</h3>
                <p className="plan-card__desc">{item.description}</p>
                <div className="plan-card__impact">
                  <span className="impact-indicator">Community Influence:</span> {item.impact}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
export default PlanView;
