import React from 'react';
import { STRINGS } from '../constants/strings.js';

export function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__container">
        <p className="footer__disclaimer">{STRINGS.DISCLAIMER}</p>
        <p className="footer__copyright">
          © {new Date().getFullYear()} {STRINGS.APP_NAME}. Powered by Open-Meteo & Google Gemini.
        </p>
      </div>
    </footer>
  );
}
export default Footer;
