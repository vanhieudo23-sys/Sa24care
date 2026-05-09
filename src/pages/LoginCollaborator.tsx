import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shield, ArrowRight, Mail, Lock, Calendar, Heart, Clock } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuthContext } from '../context/AuthContext';
import './Login.css';

const LoginCollaborator = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthContext();
  const [activeTab, setActiveTab] = useState<'login' | 'info'>('login');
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
       const API_URL = import.meta.env.VITE_API_URL || '/api';
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Identifiants invalides');
      if (data.requires2FA) {
        setRequires2FA(true);
        setTempToken(data.tempToken);
        setMaskedPhone(data.phone);
      } else {
        setAuth(data.token, data.user);
        navigate('/dashboard-soignant');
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
       const API_URL = import.meta.env.VITE_API_URL || '/api';
      const response = await fetch(`${API_URL}/auth/verify-sms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tempToken, code: smsCode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Code invalide');
      setAuth(data.token, data.user);
      navigate('/mon-planning');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-tabs">
          <button
            className={`login-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => { setActiveTab('login'); setError(''); }}
          >
            Connexion
          </button>
          <button
            className={`login-tab ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => { setActiveTab('info'); setError(''); }}
          >
            A propos
          </button>
        </div>

        {activeTab === 'login' && (
          <div className="login-tab-content">
            <div className="login-logo">
              <Logo size="medium" variant="standard" />
            </div>

            <h1 className="login-title">
              {requires2FA ? 'Verification SMS' : 'Espace Collaborateurs'}
            </h1>
            <p className="login-subtitle">
              {requires2FA
                ? `Code envoye au ${maskedPhone}`
                : 'Portail soignant &mdash; Cockpit professionnel'}
            </p>

            {error && (
              <div className="login-error">
                <Shield size={14} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={requires2FA ? handleVerifySMS : handleLogin} className="login-form">
              {!requires2FA ? (
                <>
                  <div className="login-field">
                    <div className="login-input-wrap">
                      <Mail size={17} className="login-input-icon" />
                      <input type="email" placeholder="Adresse email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                  </div>
                  <div className="login-field">
                    <div className="login-input-wrap">
                      <Lock size={17} className="login-input-icon" />
                      <input type={showPassword ? 'text' : 'password'} placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required />
                      <button type="button" className="login-eye" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="login-field">
                  <div className="login-input-wrap">
                    <Shield size={17} className="login-input-icon" />
                    <input type="text" inputMode="numeric" placeholder="Code a 6 chiffres" value={smsCode} onChange={e => setSmsCode(e.target.value.replace(/\D/g, ''))} maxLength={6} className="login-sms-input" />
                  </div>
                  <span className="login-hint">Code demo : <strong>123456</strong></span>
                </div>
              )}

              <button type="submit" className="login-btn" disabled={isLoading}>
                {isLoading ? 'Connexion...' : requires2FA ? 'Verifier' : 'Se connecter'}
                {!isLoading && <ArrowRight size={17} />}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'info' && (
          <div className="login-tab-content">
            <div className="login-logo">
              <Logo size="medium" variant="standard" />
            </div>

            <h1 className="login-title">Espace Collaborateurs</h1>
            <p className="login-subtitle">
              Votre cockpit de travail quotidien
            </p>

            <div className="info-grid">
              <div className="info-card">
                <Calendar size={22} />
                <div>
                  <strong>Planning quotidien et mensuel</strong>
                  <span>Consultez vos tournees, patients assignes et horaires en temps reel</span>
                </div>
              </div>
              <div className="info-card">
                <Heart size={22} />
                <div>
                  <strong>Dossiers patients</strong>
                  <span>Accedez aux observations, traitements et transmissions securisees</span>
                </div>
              </div>
              <div className="info-card">
                <Clock size={22} />
                <div>
                  <strong>Saisie des temps</strong>
                  <span>Enregistrez vos prestations, deplacements et notes de service</span>
                </div>
              </div>
            </div>

            <div className="info-footer">
              <p>
                <strong>SA24</strong> &mdash; Concue a Berne, hebergee en Suisse.
                Donnees protegees selon la LPD.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginCollaborator;
