'use client';

import React, { useMemo, useState } from 'react';
import {
  CAMPUS_INSTITUTIONS,
  CampusInstitutionId,
  ENETCOM_CYCLES,
  ENETCOM_SPECIALTIES,
  ISIMS_CYCLES,
  ISIMS_SPECIALTIES,
  IsimsCycleId,
  detectCycleForSpecialty,
  detectInstitutionForSpecialty,
} from '@/lib/constants/isims-specialties';
import { Building2, Check, GraduationCap, Search } from 'lucide-react';

interface IsimsSpecialtyPickerProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

export default function IsimsSpecialtyPicker({
  value,
  onChange,
  disabled = false,
  compact = false,
}: IsimsSpecialtyPickerProps) {
  const [institution, setInstitution] = useState<CampusInstitutionId>(() =>
    detectInstitutionForSpecialty(value)
  );
  const [selectedCycle, setSelectedCycle] = useState<IsimsCycleId>(() =>
    detectCycleForSpecialty(value)
  );
  const [search, setSearch] = useState('');

  const activeCycles = institution === 'enetcom' ? ENETCOM_CYCLES : ISIMS_CYCLES;
  const activePool = institution === 'enetcom' ? ENETCOM_SPECIALTIES : ISIMS_SPECIALTIES;
  const activeInstObj = CAMPUS_INSTITUTIONS.find((i) => i.id === institution) || CAMPUS_INSTITUTIONS[0];

  const filteredSpecialties = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      return activePool.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.shortLabel.toLowerCase().includes(q)
      );
    }
    return activePool.filter((s) => s.cycleId === selectedCycle);
  }, [activePool, selectedCycle, search]);

  const activeSpecialty = useMemo(
    () =>
      ISIMS_SPECIALTIES.find((s) => s.label === value) ||
      ENETCOM_SPECIALTIES.find((s) => s.label === value),
    [value]
  );

  const handleSwitchInstitution = (nextInst: CampusInstitutionId) => {
    setInstitution(nextInst);
    setSearch('');
    if (nextInst === 'enetcom') {
      setSelectedCycle('ingenieur');
    } else if (nextInst === 'isims') {
      setSelectedCycle('licence');
    }
  };

  if (disabled) {
    const detectedInst = detectInstitutionForSpecialty(value);
    const instBadge =
      detectedInst === 'enetcom'
        ? "ENET'Com Sfax — Official Academic Track"
        : detectedInst === 'isims'
        ? 'ISIMS Sfax — Official Academic Track'
        : 'University of Sfax — Academic Track';
    return (
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
          <GraduationCap className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-slate-400">{instBadge}</div>
          <div className="text-xs font-bold text-slate-900 truncate">
            {value || 'Not selected yet'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Institution / Campus Selector */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <Building2 className="w-3.5 h-3.5 text-emerald-700" />
          <span>Campus / Institution</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {CAMPUS_INSTITUTIONS.map((inst) => {
            const active = institution === inst.id;
            return (
              <button
                key={inst.id}
                type="button"
                onClick={() => handleSwitchInstitution(inst.id)}
                className={`px-2.5 py-2 rounded-xl text-[11px] font-bold transition-all border text-center ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                {inst.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {institution === 'other' ? (
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-semibold text-slate-600">
            Enter your University &amp; Specialty
          </label>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g. ENIS — ING 2 Génie Électrique / FSS — L2 Informatique"
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
          />
        </div>
      ) : (
        <>
          {/* Header + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
              <span>{activeInstObj.name} Programs</span>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-mono text-emerald-700">
                {activeInstObj.domain}
              </span>
            </div>

            <div className="relative sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  institution === 'enetcom'
                    ? 'Search (GT, GEC, GII, IDSD, LTIC...)'
                    : 'Search specialty (ADBD, IGL, DEDI...)'
                }
                className="w-full pl-8 pr-2.5 py-1.5 text-[11px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>
          </div>

          {/* Cycle Pills */}
          {!search.trim() && (
            <div className="flex flex-wrap gap-1.5">
              {activeCycles.map((cycle) => {
                const active = selectedCycle === cycle.id;
                return (
                  <button
                    key={cycle.id}
                    type="button"
                    onClick={() => setSelectedCycle(cycle.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border ${
                      active
                        ? 'bg-[#0b6b4d] text-white border-[#0b6b4d] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                    }`}
                  >
                    <span>{cycle.shortName}</span>
                    <span
                      className={`text-[9.5px] px-1.5 py-0.5 rounded-md font-semibold ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {cycle.duration}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Specialty Cards Grid */}
          <div
            className={`grid grid-cols-1 ${
              compact ? 'sm:grid-cols-1' : 'sm:grid-cols-2'
            } gap-2 max-h-56 overflow-y-auto pr-0.5 no-scrollbar`}
          >
            {filteredSpecialties.map((spec) => {
              const isSelected = value === spec.label;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => onChange(spec.label)}
                  className={`text-left p-2.5 rounded-xl border transition-all flex items-start justify-between gap-2 group ${
                    isSelected
                      ? 'bg-emerald-50/90 border-emerald-600 ring-1 ring-emerald-500/40 shadow-2xs'
                      : 'bg-white border-slate-200/90 hover:border-emerald-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                          isSelected
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-100 text-slate-600 group-hover:bg-emerald-100 group-hover:text-emerald-800'
                        }`}
                      >
                        {spec.code}
                      </span>
                    </div>
                    <div
                      className={`text-xs font-bold mt-1 leading-snug ${
                        isSelected ? 'text-emerald-950' : 'text-slate-800'
                      }`}
                    >
                      {spec.label}
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                      isSelected
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}

            {filteredSpecialties.length === 0 && (
              <div className="col-span-full py-6 text-center text-xs text-slate-400">
                No {activeInstObj.shortName} specialty matches &ldquo;{search}&rdquo;.
              </div>
            )}
          </div>

          {/* Active Selection Summary */}
          {activeSpecialty && (
            <div className="px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-emerald-800 font-semibold truncate">
                Selected: <strong className="text-emerald-950">{activeSpecialty.label}</strong>
              </span>
              <span className="font-mono font-bold text-emerald-700 shrink-0">
                {activeSpecialty.level}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
