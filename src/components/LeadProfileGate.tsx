import React, { useState, useEffect } from 'react';
import {
  User,
  Briefcase,
  MapPin,
  Phone,
  Mail,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  CrmClient,
  CrmOpportunity,
  CrmSource,
  LeadProfile,
} from '../types/confia360';
import {
  COMPANY_SIZE_ORDER,
  CompanySizeId,
  RoiConfig,
  RoiSectorId,
  SECTOR_ORDER,
} from '../types/roi';

interface LeadProfileGateProps {
  roiConfig: RoiConfig;
  leadProfile: LeadProfile;
  onLeadProfileChange: (next: LeadProfile) => void;
  entrySource: CrmSource;
  toolTitle: string;
  toolSubtitle: string;
  submitLabel?: string;
  onRegistered: (result: {
    client: CrmClient;
    opportunity: CrmOpportunity;
    profile: LeadProfile;
  }) => void;
}

export const LeadProfileGate: React.FC<LeadProfileGateProps> = ({
  roiConfig,
  leadProfile,
  onLeadProfileChange,
  entrySource,
  toolTitle,
  toolSubtitle,
  submitLabel = 'Activar acceso gratuito',
  onRegistered,
}) => {
  const { isDark } = useTheme();
  const [draft, setDraft] = useState<LeadProfile>(leadProfile);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(leadProfile);
  }, [
    leadProfile.name,
    leadProfile.companyName,
    leadProfile.sectorId,
    leadProfile.companySizeId,
    leadProfile.postalCode,
    leadProfile.phone,
    leadProfile.email,
  ]);

  const handleFieldChange = <K extends keyof LeadProfile>(key: K, value: LeadProfile[K]) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    onLeadProfileChange(next);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const name = draft.name.trim();
    const companyName = draft.companyName.trim();
    const postalCode = draft.postalCode.trim();
    const phone = draft.phone.trim();
    const email = draft.email.trim();

    if (name.length < 2 || companyName.length < 2) {
      setErrorMsg('Introduce tu nombre y el nombre de tu empresa.');
      return;
    }
    if (postalCode.length < 4) {
      setErrorMsg('Introduce un código postal válido (ej. 28901).');
      return;
    }
    if (phone.replace(/\D+/g, '').length < 9) {
      setErrorMsg('Introduce un teléfono de contacto válido (al menos 9 dígitos).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg('Introduce un correo electrónico profesional válido.');
      return;
    }

    setIsSubmitting(true);
    try {
      const sectorName = roiConfig.sectors[draft.sectorId]?.name || 'Empresas y Pymes';
      const res = await fetch('/api/crm/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          companyName,
          sectorId: draft.sectorId,
          sectorLabel: sectorName,
          companySizeId: draft.companySizeId,
          postalCode,
          phone,
          email,
          source: entrySource,
          actionLabel:
            entrySource === 'roi-calculator'
              ? 'Alta previa · Calculadora ROI'
              : 'Alta previa · Diagnóstico ConfIA360',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'No se pudo activar tu ficha en este momento.');
        return;
      }

      const normalizedProfile: LeadProfile = {
        ...draft,
        name,
        companyName,
        postalCode,
        phone,
        email,
      };
      onLeadProfileChange(normalizedProfile);
      onRegistered({
        client: data.client,
        opportunity: data.opportunity,
        profile: normalizedProfile,
      });
    } catch {
      setErrorMsg('Error de conexión con el servidor. Inténtalo de nuevo en unos segundos.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`rounded-3xl border p-4 sm:p-7 overflow-hidden transition-colors ${
        isDark
          ? 'bg-[#001E3D] border-[#0284C7]/40 text-white shadow-xl'
          : 'bg-white border-sky-200 text-slate-900 shadow-lg'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-700/20">
        <div className="space-y-1">
          <div className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
            <Unlock className="w-3.5 h-3.5 shrink-0" />
            <span>Paso previo gratuito · Ficha única ConfIA360</span>
          </div>
          <h3 className={`text-lg sm:text-xl font-black tracking-tight ${isDark ? 'text-white' : 'text-[#001E3D]'}`}>
            {toolTitle}
          </h3>
          <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {toolSubtitle}
          </p>
        </div>

        <div className={`text-[11px] shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Sin contraseña · Acceso inmediato a ROI y Diagnóstico
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Nombre y apellidos <span className="text-emerald-500">*</span>
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="Ej. Dra. Elena Valdés"
                value={draft.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className={`w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border text-base sm:text-xs outline-none transition ${
                  isDark
                    ? 'bg-[#001428] border-[#0284C7]/35 text-white focus:border-emerald-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Empresa o negocio <span className="text-emerald-500">*</span>
            </label>
            <div className="relative">
              <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="Ej. Clínica Dental Valdés"
                value={draft.companyName}
                onChange={(e) => handleFieldChange('companyName', e.target.value)}
                className={`w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border text-base sm:text-xs outline-none transition ${
                  isDark
                    ? 'bg-[#001428] border-[#0284C7]/35 text-white focus:border-emerald-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Sector y tamaño <span className="text-emerald-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative min-w-0">
                <Building2 className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={draft.sectorId}
                  onChange={(e) => handleFieldChange('sectorId', e.target.value as RoiSectorId)}
                  className={`w-full min-h-[44px] pl-8 pr-2 py-2.5 rounded-xl border text-base sm:text-xs outline-none cursor-pointer ${
                    isDark
                      ? 'bg-[#001428] border-[#0284C7]/35 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  {SECTOR_ORDER.map((sid) => (
                    <option key={sid} value={sid}>
                      {roiConfig.sectors[sid].shortName}
                    </option>
                  ))}
                </select>
              </div>
              <select
                value={draft.companySizeId}
                onChange={(e) => handleFieldChange('companySizeId', e.target.value as CompanySizeId)}
                className={`w-full min-w-0 min-h-[44px] px-2.5 py-2.5 rounded-xl border text-base sm:text-xs outline-none cursor-pointer ${
                  isDark
                    ? 'bg-[#001428] border-[#0284C7]/35 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                {COMPANY_SIZE_ORDER.map((sz) => (
                  <option key={sz} value={sz}>
                    {roiConfig.companySizes[sz].shortLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Código postal <span className="text-emerald-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                required
                maxLength={10}
                placeholder="Ej. 28901"
                value={draft.postalCode}
                onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                className={`w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border font-mono tabular-nums text-base sm:text-xs outline-none transition ${
                  isDark
                    ? 'bg-[#001428] border-[#0284C7]/35 text-white focus:border-emerald-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Teléfono / WhatsApp <span className="text-emerald-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="tel"
                required
                placeholder="Ej. 609 735 753"
                value={draft.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                className={`w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border text-base sm:text-xs outline-none transition ${
                  isDark
                    ? 'bg-[#001428] border-[#0284C7]/35 text-white focus:border-emerald-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="block font-bold mb-1">
              Email profesional <span className="text-emerald-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="email"
                required
                placeholder="contacto@tuempresa.es"
                value={draft.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                className={`w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border text-base sm:text-xs outline-none transition ${
                  isDark
                    ? 'bg-[#001428] border-[#0284C7]/35 text-white focus:border-emerald-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-500 font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className={`text-[11px] flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              Al continuar se abre tu ficha única para conservar tu Diagnóstico, ROI y propuestas sin volver a pedirte datos.
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Activando ficha...' : submitLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </form>
    </div>
  );
};
