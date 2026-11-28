import React from 'react';

export function LoadingSpinner({ label = 'Loading air quality data...' }) {
  return (
    <div className="spinner-container" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true"></div>
      <span className="spinner-text">{label}</span>
    </div>
  );
}
export default LoadingSpinner;
