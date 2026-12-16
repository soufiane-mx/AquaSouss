import { BellRing, Check, X } from 'lucide-react';
import api from '../services/api';
import { useFarm } from '../context/FarmContext';

export default function PendingRequestsBanner() {
  const { snapshot, refresh } = useFarm();
  const requests = snapshot?.pending_requests || [];

  if (requests.length === 0) return null;

  const handleAction = async (runId, action) => {
    try {
      await api.post(`/irrigation/requests/${runId}/${action}`);
      refresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Action impossible.');
    }
  };

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
        <BellRing className="h-4 w-4 text-amber-600" />
        Demandes d&apos;irrigation en attente de votre approbation ({requests.length})
      </div>
      <div className="mt-3 space-y-2">
        {requests.map((req) => (
          <div
            key={req.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-white px-4 py-2.5 text-sm"
          >
            <div>
              <span className="font-bold text-slate-900">{req.requested_by}</span> demande l&apos;irrigation de{' '}
              <span className="font-semibold text-brand-700">
                {req.sector_code} ({req.sector_name})
              </span>{' '}
              pendant <strong>{req.planned_duration_min} min</strong>.
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleAction(req.id, 'approve')}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" /> Approuver
              </button>
              <button
                onClick={() => handleAction(req.id, 'reject')}
                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <X className="h-3.5 w-3.5" /> Refuser
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
