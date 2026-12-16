import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Droplets } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    farmName: '',
    location: 'Souss-Massa, Maroc',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        farm_name: form.farmName.trim(),
        location: form.location.trim(),
      });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Impossible de créer le compte pour l'instant.");
    } finally {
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

        <h1 className="mt-4 text-2xl font-bold text-slate-900">Créer un compte propriétaire</h1>
        <p className="mt-1 text-sm text-slate-500">
          L&apos;inscription publique crée votre espace administrateur et votre exploitation.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Nom complet</label>
            <input name="name" required value={form.name} onChange={handleChange} placeholder="Rachid Benali" className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Adresse e-mail</label>
            <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="rachid@domaine-souss.ma" className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Mot de passe (8 car. min)</label>
            <input name="password" type="password" required value={form.password} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Nom de l&apos;exploitation</label>
            <input name="farmName" required value={form.farmName} onChange={handleChange} placeholder="Domaine Souss Nord" className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Localisation</label>
            <input name="location" required value={form.location} onChange={handleChange} className="input-field" />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Création en cours...' : 'Créer mon exploitation'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
