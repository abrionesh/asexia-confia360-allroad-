import React, { useState, useEffect } from 'react';
import {
  X,
  UserCheck,
  Compass,
  Calculator,
  Scale,
  CheckCircle2,
  Clock,
  LogOut,
  Save,
  AlertTriangle,
  ArrowRight,
  Search,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  CrmClient,
  CrmOpportunity,
  LeadProfile,
  SOURCE_LABELS,
  STAGE_LABELS,
} from '../types/confia360';
import {
  COMPANY_SIZE_ORDER,
  CompanySizeId,
  RoiConfig,
  RoiSectorId,
  SECTOR_ORDER,
} from '../types/roi';

interface MyFichaModalProps {
  isOpen: boolean;
  onClose: () => void;
  roiConfig: RoiConfig;
  leadProfile: LeadProfile;
  isUnlocked: boolean;
  crmClient: CrmClient | null;
  crmOpportunity: CrmOpportunity | null;
  onProfileRegistered: (result: {
    client: CrmClient;
    opportunity: CrmOpportunity;
    profile: LeadProfile;
  }) => void;
  onClearSession: () => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenComparator: () => void;
}

export const MyFichaModal: React.FC<MyFichaModalProps> = ({
  isOpen,
  onClose,
  roiConfig,
  leadProfile,
  isUnlocked,
  crmClient,
  crmOpportunity,
  onProfileRegistered,
  onClearSession,
  onJumpToSection,
  onOpenComparator,
}) => {
  const { isDark } = useTheme();
  const [mode, setMode] = useState<'create' | 'lookup'>('create');
  const [draft, setDraft] = useState<LeadProfile>(leadProfile);
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(leadProfile);
      setFeedback(null);
      setErrorMsg(null);
    }
  }, [isOpen, leadProfile]);

  if (!isOpen) return null;

  const handleSaveOrRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);

    if (
      !draft.name.trim() ||
      !draft.companyName.trim() ||
      !draft.postalCode.trim() ||
      !draft.phone.trim() ||
      !draft.email.trim()
    ) {
      setErrorMsg('Completa los 6 datos básicos para guardar tu ficha.');
      return;
    }

    setIsSaving(true);
    try {
      const sectorName = roiConfig.sectors[draft.sectorId]?.name || 'Pymes';
      const res = await fetch('/api/crm/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...draft,
          sectorLabel: sectorName,
          source: 'registro-web',
          actionLabel: isUnlocked ? 'Actualización desde Mi Ficha' : 'Alta desde Acceso Mi Ficha',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'No se pudo guardar la ficha.');
        return;
      }
      onProfileRegistered({
        client: data.client,
        opportunity: data.opportunity,
        profile: draft,
      });
      setFeedback(
        isUnlocked
          ? 'Datos actualizados correctamente en tu ficha ConfIA360.'
          : 'Ficha activada. Ya tienes acceso directo a Diagnóstico ConfIA360 y Calculadora ROI.'
      );
    } catch {
      setErrorMsg('Error de conexión al guardar en el CRM.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    if (!lookupEmail.trim() || !lookupPhone.trim()) {
      setErrorMsg('Introduce el email y teléfono con los que te registraste.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/crm/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: lookupEmail.trim(), phone: lookupPhone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'No encontramos una ficha con ese email y teléfono.');
        return;
      }
      const cli: CrmClient = data.client;
      const hydrated: LeadProfile = {
        name: cli.name,
        companyName: cli.companyName,
        sectorId: cli.sectorId,
        companySizeId: cli.companySizeId,
        postalCode: cli.postalCode,
        phone: cli.phone,
        email: cli.email,
      };
      onProfileRegistered({
        client: cli,
        opportunity: data.opportunity,
        profile: hydrated,
      });
      setFeedback(`Ficha recuperada para ${cli.companyName}. Todas tus herramientas están desbloqueadas.`);
    } catch {
      setErrorMsg('Error de conexión al consultar tu ficha.');
    } finally {
      setIsSaving(false);
    }
  };

  const entrySource =
    crmOpportunity?.entryChannel || crmClient?.entryChannel || crmClient?.primarySource || crmOpportunity?.source;
  const touchpoints = crmOpportunity?.touchpoints || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-md">
      <div
        className={`relative w-full max-w-2xl rounded-3xl border p-4 sm:p-7 shadow-2xl max-h-[90dvh] overflow-y-auto space-y-5 ${
          isDark
            ? 'bg-[#001428] border-[#0284C7]/35 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar Mi Ficha"
          className={`min-h-[40px] min-w-[40px] flex items-center justify-center absolute top-4 right-4 sm:top-5 sm:right-5 p-1.5 rounded-full transition cursor-pointer ${
            isDark ? 'text-slate-400 hover:text-white hover:bg-[#002855]' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-500">
              {isUnlocked ? 'Sesión de Cliente Activa' : 'Acceso Ligero · Sin Contraseña'}
            </div>
            <h3 className={`text-xl font-black tracking-tight ${isDark ? 'text-white' : 'text-[#001E3D]'}`}>
              {isUnlocked
                ? `Mi Ficha ConfIA360 · ${leadProfile.companyName || leadProfile.name}`
                : 'Activa o recupera tu Ficha de Empresa'}
            </h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {isUnlocked
                ? 'Tus herramientas Diagnóstico, ROI y reservas comparten esta ficha automáticamente.'
                : 'Con una sola ficha desbloqueas el Diagnóstico de 10 áreas y la Calculadora ROI sin repetir datos.'}
            </p>
          </div>
        </div>

        {/* Status Summary when Unlocked */}
        {isUnlocked && crmOpportunity && (
          <div
            className={`p-4 rounded-2xl border space-y-3 text-xs ${
              isDark ? 'bg-[#001E3D] border-[#0284C7]/30' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Referencia: <strong className="font-mono text-sky-500">#{crmOpportunity.id}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Estado: <strong className="text-emerald-500">{STAGE_LABELS[crmOpportunity.stage]}</strong>
                </span>
                {entrySource && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Canal inicial: <strong>{SOURCE_LABELS[entrySource]}</strong>
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onClearSession}
                className={`text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  isDark ? 'text-slate-400 hover:text-rose-400' : 'text-slate-500 hover:text-rose-600'
                }`}
              >
                <LogOut className="w-3 h-3" />
                <span>Cambiar empresa</span>
              </button>
            </div>

            {touchpoints.length > 0 && (
              <div className={`pt-2.5 border-t space-y-1.5 ${isDark ? 'border-[#0284C7]/20' : 'border-slate-200'}`}>
                <div className="text-[11px] font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-sky-500" />
                  <span>Actividad registrada en tu ficha ({touchpoints.length})</span>
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                  {touchpoints.map((tp) => (
                    <div
                      key={tp.id}
                      className={`flex items-center justify-between gap-2 text-[11px] ${
                        isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      <span className="truncate">
                        <strong className="text-emerald-500">{tp.actionLabel}</strong>
                        {tp.detail ? ` — ${tp.detail}` : ''}
                      </span>
                      <span className="font-mono tabular-nums text-[10px] text-slate-400 shrink-0">
                        {new Date(tp.createdAt).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Tool Shortcuts */}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToSection('diagnostico-confia360');
                }}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Ir a Diagnóstico</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToSection('calculadora-roi');
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isDark ? 'border-[#0284C7]/35 text-sky-400 hover:bg-[#002855]' : 'border-slate-300 text-slate-800 bg-white'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Ir a Calculadora ROI</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenComparator();
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isDark ? 'border-[#0284C7]/35 text-slate-200 hover:bg-[#002855]' : 'border-slate-300 text-slate-800 bg-white'
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-emerald-500" />
                <span>Comparador</span>
              </button>
            </div>
          </div>
        )}

        {/* Tabs when not unlocked yet */}
        {!isUnlocked && (
          <div
            className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border text-xs ${
              isDark ? 'bg-[#001E3D] border-[#0284C7]/25' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setErrorMsg(null);
              }}
              className={`min-h-[44px] py-2 rounded-lg font-bold transition cursor-pointer ${
                mode === 'create'
                  ? 'bg-gradient-to-r from-blue-600 to-emerald-500 text-white'
                  : isDark
                  ? 'text-slate-300'
                  : 'text-slate-700'
              }`}
            >
              Crear ficha nueva
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('lookup');
                setErrorMsg(null);
              }}
              className={`min-h-[44px] py-2 rounded-lg font-bold transition cursor-pointer ${
                mode === 'lookup'
                  ? 'bg-gradient-to-r from-blue-600 to-emerald-500 text-white'
                  : isDark
                  ? 'text-slate-300'
                  : 'text-slate-700'
              }`}
            >
              Ya tengo ficha creada
            </button>
          </div>
        )}

        {feedback && (
          <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-500 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!isUnlocked && mode === 'lookup' ? (
          <form onSubmit={handleLookup} className="space-y-3 text-xs">
            <p className={isDark ? 'text-slate-300' : 'text-slate-600'}>
              Introduce el email y teléfono de tu empresa para recuperar tu ficha e historial guardado:
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Email registrado *</label>
                <input
                  type="email"
                  required
                  placeholder="contacto@tuempresa.es"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Teléfono registrado *</label>
                <input
                  type="tel"
                  required
                  placeholder="609 735 753"
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{isSaving ? 'Buscando ficha...' : 'Recuperar mi ficha y continuar'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSaveOrRegister} className="space-y-3 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Nombre *</label>
                <input
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Empresa *</label>
                <input
                  type="text"
                  required
                  value={draft.companyName}
                  onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Sector *</label>
                <select
                  value={draft.sectorId}
                  onChange={(e) => setDraft({ ...draft, sectorId: e.target.value as RoiSectorId })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  {SECTOR_ORDER.map((sid) => (
                    <option key={sid} value={sid}>
                      {roiConfig.sectors[sid].name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Tamaño *</label>
                <select
                  value={draft.companySizeId}
                  onChange={(e) => setDraft({ ...draft, companySizeId: e.target.value as CompanySizeId })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  {COMPANY_SIZE_ORDER.map((sz) => (
                    <option key={sz} value={sz}>
                      {roiConfig.companySizes[sz].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Código postal *</label>
                <input
                  type="text"
                  required
                  value={draft.postalCode}
                  onChange={(e) => setDraft({ ...draft, postalCode: e.target.value })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border font-mono text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Teléfono *</label>
                <input
                  type="tel"
                  required
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">Email profesional *</label>
                <input
                  type="email"
                  required
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-base sm:text-xs outline-none ${
                    isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isUnlocked ? <Save className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                <span>
                  {isSaving
                    ? 'Guardando...'
                    : isUnlocked
                    ? 'Actualizar mis datos'
                    : 'Activar mi ficha y acceder'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
