import React from 'react';
import { ArrowRight, Building2, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import './Login.css';

const LoginPartner = () => {
  return (
    <div className="login-page">
      <div className="login-shell">

        <div className="login-side">
          <div className="login-side-inner">
            <Logo size="medium" variant="white" />
            <h1>Portail Partenaires</h1>
            <p className="login-side-tagline">
              Plateforme de collaboration securisee pour les partenaires de sante et institutions.
            </p>
            <div className="login-side-divider" />
            <div className="login-side-features">
              <div className="login-feature">
                <Building2 size={18} />
                <span>Dossiers partages en conformite LPD</span>
              </div>
              <div className="login-feature">
                <ShieldCheck size={18} />
                <span>Transmissions securisees et auditees</span>
              </div>
            </div>
            <p className="login-side-footer">
              SA24 &middot; Concu a Berne &middot; Heberge en Suisse &middot; LPD
            </p>
          </div>
        </div>

        <div className="login-main">
          <div className="login-card">
            <h2 className="login-card-title">Espace Securise</h2>
            <p className="login-card-subtitle">Identifiez-vous pour acceder au portail</p>

            <form onSubmit={e => e.preventDefault()} className="login-form">
              <div className="login-field">
                <label>Code Partenaire ou Email</label>
                <input type="text" placeholder="ex: PART-12345" />
              </div>
              <div className="login-field">
                <label>Cle d'acces</label>
                <input type="password" placeholder="••••••••" />
              </div>
              <button type="submit" className="login-submit">
                Acceder au portail <ArrowRight size={18} />
              </button>
            </form>

            <p className="login-card-footer">
              SA24 &mdash; Portail partenaires externe
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPartner;
