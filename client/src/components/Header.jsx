import React from 'react';
import { STRINGS } from '../constants/strings.js';

export function Header() {
  return (
    <header className="header" role="banner">
      <div className="header__container">
        <div className="header__brand">
          <svg
            className="header__logo"
            viewBox="0 0 24 24"
            width="32"
            height="32"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" fill="rgba(37,99,235,0.15)" stroke="var(--color-primary)" />
            <path d="M12 12c-2.5-3-2.5-7 0-9 2.5 2 2.5 6 0 9Z" fill="var(--color-accent)" stroke="var(--color-accent)" />
          </svg>
          <div>
            <h1 className="header__title">{STRINGS.APP_NAME}</h1>
            <p className="header__tagline">{STRINGS.TAGLINE}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
export default Header;
