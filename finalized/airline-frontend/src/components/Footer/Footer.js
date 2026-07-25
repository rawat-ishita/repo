import React from "react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-logo mono">CASATA AIRLINES</div>
          <p className="footer-tagline">Departures you can set your watch to.</p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>Company</h4>
            <p>About</p>
            <p>Careers</p>
          </div>
          <div>
            <h4>Support</h4>
            <p>Manage booking</p>
            <p>Baggage policy</p>
          </div>
          <div>
            <h4>Legal</h4>
            <p>Terms</p>
            <p>Privacy</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Casata Airlines.</div>
    </footer>
  );
}
