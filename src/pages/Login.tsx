import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Shield, ArrowRight, Mail, Lock, Heart, MapPin, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import { useAuthContext } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthContext();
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
        const role = data.user?.role;
        if (['STAFF', 'NURSE', 'EMPLOYEE'].includes(role)) {
          navigate('/dashboard-soignant');
        } else {
          navigate('/dashboard');
        }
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
      const role = data.user?.role;
      if (['STAFF', 'NURSE', 'EMPLOYEE'].includes(role)) {
        navigate('/dashboard-soignant');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Alps silhouette */}
        <div className="login-alps" aria-hidden="true">
          <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="login-alps-svg">
            <path d="M0 60 L40 20 L75 35 L110 8 L160 28 L200 5 L250 22 L310 10 L350 30 L400 15 L400 60 Z" />
          </svg>
        </div>

        <div className="login-card-body">
          {/* Logo + Brand */}
          <div className="login-logo">
            <Logo size="medium" variant="standard" />
          </div>
          <p className="login-brand">SA24 CARE</p>

          {/* Title */}
          <h1 className="login-title">
            {requires2FA ? 'Vérification SMS' : 'Connexion'}
          </h1>
          <p className="login-subtitle">
            {requires2FA
              ? `Code envoyé au ${maskedPhone}`
              : 'Plateforme sécurisée de gestion des soins à domicile'}
          </p>

          {/* Error */}
          {error && (
            <div className="login-error">
              <Shield size={14} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={requires2FA ? handleVerifySMS : handleLogin} className="login-form">
            {!requires2FA ? (
              <>
                <div className="login-input-wrap">
                  <Mail size={16} className="login-input-icon" />
                  <input type="email" placeholder="Adresse email" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="login-input-wrap">
                  <Lock size={16} className="login-input-icon" />
                  <input type={showPassword ? 'text' : 'password'} placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required />
                  <button type="button" className="login-eye" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="login-input-wrap">
                  <Shield size={16} className="login-input-icon" />
                  <input type="text" inputMode="numeric" placeholder="Code à 6 chiffres" value={smsCode} onChange={e => setSmsCode(e.target.value.replace(/\D/g, ''))} maxLength={6} className="login-sms-input" />
                </div>
                <span className="login-hint">Code démo : <strong>123456</strong></span>
              </>
            )}

            <button type="submit" className="login-btn" disabled={isLoading}>
              {isLoading ? 'Connexion...' : requires2FA ? 'Vérifier' : 'Se connecter'}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* SA24 Info — intégré, discret */}
          <div className="login-features">
            <div className="login-feature">
              <Heart size={15} />
              <span>Suivi clinique</span>
            </div>
            <div className="login-feature">
              <MapPin size={15} />
              <span>Planification</span>
            </div>
            <div className="login-feature">
              <Building2 size={15} />
              <span>Administration</span>
            </div>
          </div>

          {/* LPD Footer */}
          <div className="login-footer">
            <div className="lpd-badge">
              <Shield size={11} />
              <span>Conforme LPD</span>
            </div>
            <p>
              SA24 CARE &middot; Conçu à Berne &middot; Hébergé en Suisse &middot;
              Données protégées selon la LPD et l'OPDo.
            </p>
          </div>

          <Link to="/login-soignant" className="login-alt-link">Espace Soignant</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
