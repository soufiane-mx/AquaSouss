export default function FarmMapSvg({ farm, sectors = [], selectedSectorId, onSelectSector }) {
  const pumpOn = Boolean(farm?.pump_on);
  const tankVol = farm?.reservoir_volume_m3 ?? 160;
  const tankCap = farm?.reservoir_capacity_m3 ?? 200;
  const tankPct = Math.max(0, Math.min(100, Math.round((tankVol / tankCap) * 100)));

  const ev1 = sectors.find((s) => s.code === 'EV1') || sectors[0];
  const ev2 = sectors.find((s) => s.code === 'EV2') || sectors[1];
  const ev3 = sectors.find((s) => s.code === 'EV3') || sectors[2];

  const pipeColor = (active) => (active ? '#0d7c86' : '#cbd5e1');
  const valveColor = (sec) => {
    if (!sec) return '#94a3b8';
    if (sec.valve_stuck || sec.status === 'FAULT') return '#dc2626';
    if (sec.valve_open) return '#10b981';
    if (sec.status === 'OPENING_VALVE' || sec.status === 'REQUESTED') return '#f59e0b';
    return '#94a3b8';
  };

  const renderSectorBox = (sec, x, w) => {
    if (!sec) return null;
    const isSelected = selectedSectorId === sec.id;
    const isActive = sec.valve_open;
    return (
      <g
        key={sec.id}
        onClick={() => onSelectSector && onSelectSector(sec)}
        className="cursor-pointer"
      >
        <rect
          x={x}
          y={155}
          width={w}
          height={145}
          rx={10}
          fill={isActive ? '#d1fae5' : '#ecfdf5'}
          stroke={isSelected ? '#0d7c86' : isActive ? '#10b981' : '#86efac'}
          strokeWidth={isSelected || isActive ? 3 : 1.5}
          strokeDasharray={isActive ? '6 3' : '0'}
        />
        {/* Badge Horloge */}
        <rect x={x + w - 42} y={145} width={32} height={20} rx={5} fill="#ffffff" stroke="#0d7c86" strokeWidth={1.5} />
        <text x={x + w - 26} y={159} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0d7c86">
          H{sec.code.replace('EV', '')}
        </text>

        {/* Electrovanne */}
        <circle cx={x + w / 2} cy={155} r={10} fill={valveColor(sec)} stroke="#ffffff" strokeWidth={2} />
        <text x={x + w / 2} y={178} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
          {sec.code}
        </text>

        {/* Carte infos secteur */}
        <rect x={x + 18} y={200} width={w - 36} height={54} rx={8} fill="#ffffff" fillOpacity="0.92" />
        <text x={x + w / 2} y={221} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
          {sec.name}
        </text>
        <text x={x + w / 2} y={240} textAnchor="middle" fontSize="11" fill="#475569">
          {sec.crop} • {sec.soil_humidity_pct}%
        </text>
      </g>
    );
  };

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 760 320" className="h-auto w-full min-w-[600px] rounded-xl bg-[#f8faf8]">
        {/* Zone technique haute */}
        <rect x="10" y="10" width="740" height="95" rx="10" fill="#f1efe7" />

        {/* Bassin */}
        <rect x="35" y="25" width="115" height="60" rx="8" fill="#ffffff" stroke="#0d7c86" strokeWidth="2.5" />
        <rect
          x="39"
          y={29 + (52 * (100 - tankPct)) / 100}
          width="107"
          height={(52 * tankPct) / 100}
          rx="4"
          fill="#7dd3fc"
        />
        <text x="92" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
          Bassin {tankVol} m³
        </text>

        {/* Conduite Bassin -> Pompe */}
        <line x1="150" y1="55" x2="215" y2="55" stroke={pipeColor(pumpOn)} strokeWidth="5" />

        {/* Pompe PM */}
        <circle
          cx="240"
          cy="55"
          r="24"
          fill={farm?.pump_fault ? '#fee2e2' : pumpOn ? '#d1fae5' : '#ffffff'}
          stroke={farm?.pump_fault ? '#dc2626' : pumpOn ? '#10b981' : '#64748b'}
          strokeWidth="2.5"
        />
        <text x="240" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
          PM
        </text>
        <text x="240" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          Pompe PM
        </text>

        {/* Conduite Pompe -> Filtre */}
        <line x1="264" y1="55" x2="325" y2="55" stroke={pipeColor(pumpOn)} strokeWidth="5" />

        {/* Filtre */}
        <rect
          x="325"
          y="33"
          width="54"
          height="44"
          rx="8"
          fill={farm?.filter_fault ? '#fee2e2' : '#ffffff'}
          stroke={farm?.filter_fault ? '#dc2626' : '#64748b'}
          strokeWidth="2.5"
        />
        <text x="352" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
          Filtre
        </text>

        {/* Conduite principale */}
        <path d="M 379 55 L 430 55 L 430 125" fill="none" stroke={pipeColor(pumpOn)} strokeWidth="5" />
        <line x1="130" y1="125" x2="630" y2="125" stroke={pipeColor(pumpOn)} strokeWidth="5" />
        <text x="530" y="118" fontSize="10" fontWeight="600" fill="#64748b">
          Conduite principale
        </text>

        {/* Derivations vers EV1, EV2, EV3 */}
        <line x1="130" y1="125" x2="130" y2="155" stroke={pipeColor(ev1?.valve_open)} strokeWidth="4" />
        <line x1="380" y1="125" x2="380" y2="155" stroke={pipeColor(ev2?.valve_open)} strokeWidth="4" />
        <line x1="630" y1="125" x2="630" y2="155" stroke={pipeColor(ev3?.valve_open)} strokeWidth="4" />

        {/* 3 Secteurs */}
        {renderSectorBox(ev1, 25, 210)}
        {renderSectorBox(ev2, 275, 210)}
        {renderSectorBox(ev3, 525, 210)}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Vanne ouverte
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Vanne fermée
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Ouverture en cours
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Défaut / Bloquée
        </span>
      </div>
    </div>
  );
}
