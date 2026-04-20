import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Lock, User, Eye, EyeOff, ShieldCheck, 
  Users, BarChart3, Globe2, Shield, ArrowRight 
} from 'lucide-react';
import Logo from '../components/Logo';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Login failed');
      
      if (data.requires2FA) {
        setRequires2FA(true);
        setTempToken(data.tempToken);
        setMaskedPhone(data.phone);
      } else {
        // Direct login if 2FA is disabled on backend (not currently the case)
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySMS = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          tempToken, 
          code: smsCode, 
          phone: "+41790000000" // Hardcoded matching the backend simulation for now
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Verification failed');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="sa24-login-page">
      {/* Left Branding Panel */}
      <div className="login-branding-panel">
        <div className="branding-content">
          <div className="brand-header-row">
             <div className="logo-white-box">
                <Logo size="small" variant="standard" />
             </div>
             <div className="brand-header-text">
                <span className="bh-small">SOINS ET ACCOMPAGNEMENT</span>
                <span className="bh-large">24</span>
             </div>
          </div>

          <h1 className="welcome-title">
            Bienvenue <br />
            <span className="gradient-text">chez SA24</span>
          </h1>
          <p className="welcome-subtitle">
            Votre plateforme de gestion professionnelle, <br />
            conçue pour l'excellence des soins à domicile.
          </p>

          <div className="features-list">
             <div className="feature-item">
                <div className="f-icon"><Users size={18}/></div>
                <div className="f-text">
                   <strong>150 employés</strong>
                   <span>10 équipes · 600 clients</span>
                </div>
             </div>
             <div className="feature-item">
                <div className="f-icon"><ShieldCheck size={18}/></div>
                <div className="f-text">
                   <strong>Certifié LPD Suisse</strong>
                   <span>Données chiffrées · ISO 27001</span>
                </div>
             </div>
             <div className="feature-item">
                <div className="f-icon"><BarChart3 size={18}/></div>
                <div className="f-text">
                   <strong>Planification · Facturation · RH</strong>
                   <span>Comptabilité · Dossiers patients</span>
                </div>
             </div>
          </div>

          <div className="trust-badges">
             <span className="badge-pill blue">Sécurisé</span>
             <span className="badge-pill green">Fabriqué en Suisse</span>
             <span className="badge-pill yellow">Certifié LPD</span>
             <span className="badge-pill purple">ISO 27001</span>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="login-form-panel">
        <div className="login-card animate-fade-in">
           <div className="user-avatar-circle">
              <User size={32} color="white" />
           </div>
           <h2>{requires2FA ? 'Vérification SMS' : 'Connexion à SA24'}</h2>
           <p className="card-sub">
             {requires2FA 
               ? `Un code a été envoyé au ${maskedPhone}` 
               : 'Accédez à votre espace professionnel'}
           </p>

           {error && <div className="login-error-msg">{error}</div>}

           <form onSubmit={requires2FA ? handleVerifySMS : handleLogin} className="sa24-form">
              {!requires2FA ? (
                <>
                  <div className="sa24-input-group">
                     <div className="input-with-icon">
                        <User className="i-icon" size={20} />
                        <input 
                          type="email" 
                          placeholder="votre@email.ch" 
                          required 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                     </div>
                  </div>

                  <div className="sa24-input-group">
                     <div className="input-with-icon">
                        <Lock className="i-icon" size={20} />
                        <input 
                           type={showPassword ? "text" : "password"} 
                           placeholder="Votre mot de passe" 
                           required 
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                        />
                        <button 
                           type="button" 
                           className="password-toggle-btn"
                           onClick={() => setShowPassword(!showPassword)}
                        >
                           {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                     </div>
                  </div>
                </>
              ) : (
                <div className="sa24-input-group">
                  <div className="input-with-icon">
                    <Shield className="i-icon" size={20} />
                    <input 
                      type="text" 
                      placeholder="Code à 6 chiffres" 
                      required 
                      value={smsCode}
                      onChange={(e) => setSmsCode(e.target.value)}
                      maxLength={6}
                    />
                  </div>
                </div>
              )}

              <div className="form-links">
                 {!requires2FA && <a href="#" className="forgot-pass">Mot de passe oublié ?</a>}
              </div>

              <button type="submit" className="sa24-submit-btn" disabled={isLoading}>
                 {isLoading ? 'TRAITEMENT...' : (requires2FA ? 'VÉRIFIER LE CODE' : 'SE CONNECTER')}
              </button>

              <div className="form-disclaimer">
                 En vous connectant, vous acceptez notre <a href="#">déclaration de protection des données</a> (LPD Suisse).
                 <p>SA24 — Accès réservé au personnel autorisé</p>
              </div>
           </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
