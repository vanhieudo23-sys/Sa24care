import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Shield, ArrowRight, Mail, Lock, Heart, Stethoscope } from 'lucide-react';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import { useAuthContext } from '../context/AuthContext';
import './LoginSoignant.css';

const LoginSoignant = () => {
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
      navigate('/dashboard-soignant');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="ls-page">
      <motion.div
        className="ls-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="ls-header">
          <div className="ls-logo-row">
            <Logo size={36} />
            <div className="ls-brand">
              <span className="ls-brand-main">SA24 CARE</span>
              <span className="ls-brand-sub">Espace Soignant</span>
            </div>
          </div>
          <Stethoscope size={48} className="ls-hero-icon" />
          <h1>{requires2FA ? 'Vérification' : 'Connexion Soignant'}</h1>
          <p>
            {requires2FA
              ? `Code envoyé au ${maskedPhone}`
              : 'Accédez à votre planning, vos tournées et vos patients'}
          </p>
        </div>

        {error && (
          <div className="ls-error">
            <Shield size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={requires2FA ? handleVerifySMS : handleLogin} className="ls-form">
          {!requires2FA ? (
            <>
              <div className="ls-field">
                <Mail size={18} />
                <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
              </div>
              <div className="ls-field">
                <Lock size={18} />
                <input type={showPassword ? 'text' : 'password'} placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="button" className="ls-eye" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="ls-field">
                <Shield size={18} />
                <input type="text" inputMode="numeric" placeholder="Code SMS à 6 chiffres" value={smsCode} onChange={e => setSmsCode(e.target.value.replace(/\D/g, ''))} maxLength={6} className="ls-sms-input" autoFocus />
              </div>
              <span className="ls-hint">Code démo : <strong>123456</strong></span>
            </>
          )}

          <button type="submit" className="ls-btn" disabled={isLoading}>
            {isLoading ? 'Connexion...' : requires2FA ? 'Vérifier le code' : 'Se connecter'}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="ls-footer">
          <Heart size={14} />
          <span>SA24 CARE — Soins & Accompagnement 24</span>
        </div>

        <Link to="/login" className="ls-admin-link">Espace Administration</Link>
      </motion.div>
    </div>
  );
};

export default LoginSoignant;
