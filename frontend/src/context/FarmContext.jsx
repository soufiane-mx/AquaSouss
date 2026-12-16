import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const FarmContext = createContext(null);

export function FarmProvider({ children }) {
  const { user, token } = useAuth();
  const [snapshot, setSnapshot] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [history, setHistory] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const wsRef = useRef(null);

  const fetchAll = useCallback(async () => {
    if (!token || !user) return;
    setLoading(true);
    try {
      const [dashRes, schRes, histRes] = await Promise.all([
        api.get('/farms/current/dashboard'),
        api.get('/schedules').catch(() => ({ data: [] })),
        api.get('/history').catch(() => ({ data: [] })),
      ]);
      setSnapshot(dashRes.data);
      setSchedules(schRes.data);
      setHistory(histRes.data);
    } catch (err) {
      console.error('Erreur chargement exploitation:', err);
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    if (!token || !user?.farm_id) {
      setSnapshot(null);
      return;
    }
    fetchAll();

    const wsBase = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000/ws';
    const ws = new WebSocket(`${wsBase}/farm/${user.farm_id}?token=${encodeURIComponent(token)}`);
    wsRef.current = ws;

    ws.onopen = () => setWsConnected(true);
    ws.onclose = () => setWsConnected(false);
    ws.onerror = () => setWsConnected(false);
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'FARM_STATE') {
          setSnapshot((prev) => ({
            ...prev,
            ...msg,
            sectors: msg.sectors.map((s) => {
              const old = prev?.sectors?.find((p) => p.id === s.id);
              return { ...s, permissions: old?.permissions || { can_view: true, can_start_manual: true, can_stop: true } };
            }),
            alerts: msg.alerts || prev?.alerts || [],
          }));
        }
      } catch {
        // Ignorer les trames non JSON
      }
    };

    return () => {
      ws.close();
    };
  }, [token, user?.farm_id, fetchAll]);

  return (
    <FarmContext.Provider
      value={{
        snapshot,
        schedules,
        history,
        wsConnected,
        loading,
        refresh: fetchAll,
      }}
    >
      {children}
    </FarmContext.Provider>
  );
}

export function useFarm() {
  const ctx = useContext(FarmContext);
  if (!ctx) throw new Error('useFarm doit être utilisé dans un FarmProvider');
  return ctx;
}

