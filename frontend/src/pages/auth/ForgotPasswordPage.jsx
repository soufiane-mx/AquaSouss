import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Droplets, Mail } from 'lucide-react';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
    } catch {
      // Réponse neutre pour ne pas divulguer l'existence d'un compte
    } finally {
      setSent(true);
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-bg p-6">
      <div className="w-full max-w-md rounded-2xl border border-surface-border bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2.5 text-brand-700">
          <Droplets className="h-6 w-6" />
          <span className="text-lg font-bold">AquaSouss</span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">Mot de passe oublié</h1>
        <p className="mt-1 text-sm text-slate-500">
          Entrez votre adresse e-mail pour recevoir un lien de réinitialisation.
        </p>

        {sent ? (
          <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              Demande enregistrée
            </div>
            <p className="mt-1">
              Si un compte existe pour <strong>{email}</strong>, un lien de réinitialisation a été généré.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Adresse e-mail</label>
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
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Envoi en cours...' : 'Envoyer le lien'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
