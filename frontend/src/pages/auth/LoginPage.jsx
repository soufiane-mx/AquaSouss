import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Droplets, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      navigate(loggedUser.role === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard', { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(detail || 'Adresse e-mail ou mot de passe incorrect. Vérifiez vos identifiants.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="flex flex-col justify-between bg-brand-800 p-8 text-white lg:w-5/12 lg:p-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Droplets className="h-6 w-6 text-brand-100" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">AquaSouss</span>
              <p className="text-[11px] font-medium uppercase tracking-wider text-brand-200">
                Irrigation Automatisée Souss-Massa
              </p>
            </div>
          </div>

          <h1 className="mt-12 text-3xl font-bold leading-tight lg:text-4xl">
            La maîtrise au service de chaque goutte.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-brand-100">
            Pilotez vos secteurs, surveillez vos capteurs et sécurisez votre installation
            hydraulique depuis une seule plateforme.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-brand-50">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              Irrigation séquentielle par secteur
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              Supervision IoT et sécurité en temps réel
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              Accès par rôle : agriculteur ou technicien
            </li>
          </ul>
        </div>

        <p className="mt-10 text-xs text-brand-200/80">
          2026 AquaSouss • Mode simulation : données théoriques de démonstration
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-surface-bg p-6 lg:p-12">
        <div className="w-full max-w-md rounded-2xl border border-surface-border bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">Connexion</h2>
          <p className="mt-1 text-sm text-slate-500">
            Accédez à votre espace. Votre rôle est détecté automatiquement.
          </p>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rachid@domaine-souss.ma"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">Mot de passe</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-brand-600 hover:underline"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
              />
              Se souvenir de moi
            </label>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            Nouvel agriculteur ?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Créer un compte
            </Link>
            <p className="mt-3 text-xs text-slate-400">
              Les employés rejoignent AquaSouss uniquement sur invitation de l&apos;administrateur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
