import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  Menu,
  X,
  Phone,
  ChevronDown,
  Utensils,
  Building2,
  Stethoscope,
  ShoppingBag,
  Home,
  ArrowRight,
  ExternalLink,
  Compass,
  Calculator,
  Scale,
  Share2,
  Wrench,
  UserCheck,
  User,
} from 'lucide-react';
import { AsexiaLogo } from './AsexiaLogo';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenComparator: () => void;
  onOpenMyFicha: () => void;
  isProfileUnlocked?: boolean;
  activeCompanyName?: string;
}

const SPY_SECTIONS = [
  'soluciones',
  'sectores',
  'diagnostico-confia360',
  'calculadora-roi',
  'casos',
  'contacto-directo',
] as const;

export const Navbar: React.FC<NavbarProps> = ({
  onOpenBooking,
  onOpenComparator,
  onOpenMyFicha,
  isProfileUnlocked = false,
  activeCompanyName,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sectorsDropdownOpen, setSectorsDropdownOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [mobileSectorsOpen, setMobileSectorsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const sectorsDropdownRef = useRef<HTMLDivElement>(null);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const mobileToolsRef = useRef<HTMLDivElement>(null);
  const { isDark } = useTheme();

  const sectorItems = [
    {
      id: 'restauracion',
      title: 'Restauración y Hostelería',
      focus: 'Escandallos, reservas sin comisiones y 0 no-shows',
      icon: Utensils,
      color: 'text-amber-500',
    },
    {
      id: 'servicios',
      title: 'Servicios Profesionales y Despachos',
      focus: 'Firma digital legal, facturación y orden documental',
      icon: Building2,
      color: 'text-blue-500',
    },
    {
      id: 'clinicas',
      title: 'Clínicas y Consultas de Salud',
      focus: 'Agenda médica 24/7, recordatorios y RGPD sanitario',
      icon: Stethoscope,
      color: 'text-sky-500',
    },
    {
      id: 'comercios',
      title: 'Comercio Local y Proximidad',
      focus: 'Google Maps 5★, catálogo WhatsApp y fidelización',
      icon: ShoppingBag,
      color: 'text-emerald-500',
    },
    {
      id: 'inmobiliarias',
      title: 'Inmobiliarias y Propiedades',
      focus: 'Filtro previo de solvencia y firma digital de arras',
      icon: Home,
      color: 'text-teal-500',
    },
  ];

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (sectorsDropdownRef.current && !sectorsDropdownRef.current.contains(target)) {
        setSectorsDropdownOpen(false);
      }
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(target)) {
        setToolsDropdownOpen(false);
      }
      if (mobileToolsRef.current && !mobileToolsRef.current.contains(target)) {
        setMobileToolsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll-Spy active section tracking for fixed header
  useEffect(() => {
    const updateActiveSection = () => {
      const offset = 150;
      let current = '';
      for (const id of SPY_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) {
          current = id;
          break;
        }
      }
      if (!current) {
        for (const id of SPY_SECTIONS) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= offset) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  const handleSelectSector = (sectorId: string) => {
    setSectorsDropdownOpen(false);
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent('select-sector', { detail: sectorId }));
  };

  const scrollToTool = (sectionId: string) => {
    setToolsDropdownOpen(false);
    setMobileToolsOpen(false);
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.hash = sectionId;
    }
  };

  const isToolsActive =
    activeSection === 'diagnostico-confia360' || activeSection === 'calculadora-roi';

  const navLinkClass = (sectionId: string, forceActive = false) => {
    const isActive = forceActive || activeSection === sectionId;
    if (isActive) {
      return isDark
        ? 'text-emerald-400 border-b-2 border-emerald-400 py-1 whitespace-nowrap shrink-0 transition-colors'
        : 'text-blue-700 border-b-2 border-blue-600 py-1 whitespace-nowrap shrink-0 transition-colors';
    }
    return isDark
      ? 'text-slate-200 hover:text-emerald-400 border-b-2 border-transparent py-1 whitespace-nowrap shrink-0 transition-colors'
      : 'text-slate-700 hover:text-blue-600 border-b-2 border-transparent py-1 whitespace-nowrap shrink-0 transition-colors';
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full backdrop-blur-xl border-b transition-colors duration-300 ${
        isDark
          ? 'bg-[#001428]/95 border-[#0284C7]/25 text-slate-100 shadow-[0_4px_24px_rgba(0,15,35,0.65)]'
          : 'bg-white/95 border-slate-200/90 text-slate-900 shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-2 sm:gap-3">
          {/* Logo Asexia (Compact Top Bar Contract) */}
          <a href="#" className="flex items-center group whitespace-nowrap shrink-0">
            <AsexiaLogo
              size={36}
              showText={true}
              compactHeader={true}
              textColor={isDark ? 'text-white' : 'text-[#001E3D]'}
            />
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold whitespace-nowrap">
            <a href="#soluciones" className={navLinkClass('soluciones')}>
              Soluciones
            </a>

            {/* Herramientas Dropdown (Diagnóstico, ROI, Comparador, CaptaGlobal) */}
            <div className="relative shrink-0" ref={toolsDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setToolsDropdownOpen(!toolsDropdownOpen);
                  setSectorsDropdownOpen(false);
                }}
                onMouseEnter={() => {
                  setToolsDropdownOpen(true);
                  setSectorsDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 cursor-pointer ${navLinkClass(
                  'diagnostico-confia360',
                  isToolsActive
                )}`}
              >
                <span>Herramientas</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    toolsDropdownOpen ? 'rotate-180 text-emerald-500' : ''
                  }`}
                />
              </button>

              {toolsDropdownOpen && (
                <div
                  onMouseLeave={() => setToolsDropdownOpen(false)}
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-80 sm:w-[22rem] rounded-2xl border p-2.5 shadow-2xl backdrop-blur-xl animate-in fade-in-50 zoom-in-95 duration-150 z-50 ${
                    isDark
                      ? 'bg-[#001E3D]/95 border-[#0284C7]/35 text-white shadow-[0_15px_40px_rgba(0,10,30,0.8)]'
                      : 'bg-white/95 border-slate-200 text-slate-900 shadow-xl'
                  }`}
                >
                  <div className="px-3 py-2 border-b border-slate-700/20 flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
                      Suite interactiva ConfIA360
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsDropdownOpen(false);
                        onOpenMyFicha();
                      }}
                      className="text-[11px] text-sky-500 hover:underline font-semibold cursor-pointer"
                    >
                      Mi Ficha
                    </button>
                  </div>

                  <div className="p-1 space-y-1">
                    <button
                      type="button"
                      onClick={() => scrollToTool('diagnostico-confia360')}
                      className={`w-full p-2.5 rounded-xl text-left transition flex items-start gap-3 cursor-pointer ${
                        isDark
                          ? 'hover:bg-[#002855] text-slate-200 hover:text-white'
                          : 'hover:bg-slate-50 text-slate-800 hover:text-blue-600'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isDark ? 'bg-[#001428]' : 'bg-emerald-50'
                        }`}
                      >
                        <Compass className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-snug">Diagnóstico ConfIA360</div>
                        <div className={`text-[11px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          10 áreas, DAFO y hoja de ruta 30/90/180 días
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToTool('calculadora-roi')}
                      className={`w-full p-2.5 rounded-xl text-left transition flex items-start gap-3 cursor-pointer ${
                        isDark
                          ? 'hover:bg-[#002855] text-slate-200 hover:text-white'
                          : 'hover:bg-slate-50 text-slate-800 hover:text-blue-600'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isDark ? 'bg-[#001428]' : 'bg-sky-50'
                        }`}
                      >
                        <Calculator className="w-4 h-4 text-sky-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-snug">Calculadora ROI 3D</div>
                        <div className={`text-[11px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Calcula horas y euros recuperados por sector
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setToolsDropdownOpen(false);
                        onOpenComparator();
                      }}
                      className={`w-full p-2.5 rounded-xl text-left transition flex items-start gap-3 cursor-pointer ${
                        isDark
                          ? 'hover:bg-[#002855] text-slate-200 hover:text-white'
                          : 'hover:bg-slate-50 text-slate-800 hover:text-blue-600'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isDark ? 'bg-[#001428]' : 'bg-blue-50'
                        }`}
                      >
                        <Scale className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-snug">Comparador de Propuestas</div>
                        <div className={`text-[11px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Auditoría confidencial de presupuestos en 24h
                        </div>
                      </div>
                    </button>

                    <a
                      href="https://asexia-confia360-captaglobal.grok.me"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setToolsDropdownOpen(false)}
                      className={`w-full p-2.5 rounded-xl text-left transition flex items-start gap-3 ${
                        isDark
                          ? 'hover:bg-[#002855] text-slate-200 hover:text-white'
                          : 'hover:bg-slate-50 text-slate-800 hover:text-blue-600'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isDark ? 'bg-[#001428]' : 'bg-teal-50'
                        }`}
                      >
                        <Share2 className="w-4 h-4 text-teal-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-snug flex items-center gap-1">
                          <span>ConfIA360 CaptaGlobal</span>
                          <ExternalLink className="w-3 h-3 text-sky-500" />
                        </div>
                        <div className={`text-[11px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Captación conectada con sincronización bidireccional
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Sectores with Dropdown menu */}
            <div className="relative shrink-0" ref={sectorsDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setSectorsDropdownOpen(!sectorsDropdownOpen);
                  setToolsDropdownOpen(false);
                }}
                onMouseEnter={() => {
                  setSectorsDropdownOpen(true);
                  setToolsDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 cursor-pointer ${navLinkClass('sectores')}`}
              >
                <span>Sectores</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    sectorsDropdownOpen ? 'rotate-180 text-emerald-500' : ''
                  }`}
                />
              </button>

              {sectorsDropdownOpen && (
                <div
                  onMouseLeave={() => setSectorsDropdownOpen(false)}
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-80 sm:w-96 rounded-2xl border p-2.5 shadow-2xl backdrop-blur-xl animate-in fade-in-50 zoom-in-95 duration-150 z-50 ${
                    isDark
                      ? 'bg-[#001E3D]/95 border-[#0284C7]/30 text-white shadow-[0_15px_40px_rgba(0,10,30,0.8)]'
                      : 'bg-white/95 border-slate-200 text-slate-900 shadow-xl'
                  }`}
                >
                  <div className="px-3 py-2 border-b border-slate-700/30 flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
                      Puntos de dolor y soluciones por sector
                    </span>
                    <a
                      href="#sectores"
                      onClick={() => setSectorsDropdownOpen(false)}
                      className="text-[11px] text-blue-400 hover:underline font-semibold"
                    >
                      Ver todos
                    </a>
                  </div>

                  <div className="p-1 space-y-1">
                    {sectorItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelectSector(item.id)}
                          className={`w-full p-2.5 rounded-xl text-left transition flex items-start gap-3 cursor-pointer ${
                            isDark
                              ? 'hover:bg-[#002855] text-slate-200 hover:text-white'
                              : 'hover:bg-slate-50 text-slate-800 hover:text-blue-600'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              isDark ? 'bg-[#001428]' : 'bg-slate-100'
                            }`}
                          >
                            <Icon className={`w-4 h-4 ${item.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold leading-snug truncate">
                              {item.title}
                            </div>
                            <div
                              className={`text-[11px] leading-tight line-clamp-1 ${
                                isDark ? 'text-slate-400' : 'text-slate-500'
                              }`}
                            >
                              {item.focus}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <a href="#casos" className={navLinkClass('casos')}>
              Casos y demos
            </a>

            <a href="#contacto-directo" className={navLinkClass('contacto-directo')}>
              Contacto
            </a>
          </nav>

          {/* Right Header CTAs: Mi Ficha, Theme Toggle & Primary Featured CTA */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenMyFicha}
              title={
                isProfileUnlocked && activeCompanyName
                  ? `Ficha activa: ${activeCompanyName}`
                  : 'Activar o recuperar tu Ficha ConfIA360'
              }
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                isProfileUnlocked
                  ? isDark
                    ? 'bg-[#001E3D] border-emerald-500/45 text-emerald-400 hover:bg-[#002855]'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                  : isDark
                  ? 'bg-[#001E3D] border-[#0284C7]/35 text-slate-200 hover:text-white hover:bg-[#002855]'
                  : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
              }`}
            >
              {isProfileUnlocked ? (
                <UserCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              )}
              <span className="max-w-[115px] truncate">
                {isProfileUnlocked && activeCompanyName ? activeCompanyName : 'Mi Ficha'}
              </span>
            </button>

            <ThemeToggle compact />

            <button
              onClick={onOpenBooking}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-extrabold text-sm shadow-md shadow-emerald-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4 text-white shrink-0" />
              <span>Diagnóstico gratuito</span>
            </button>
          </div>

          {/* Mobile & Tablet Bar (< 1024px): Quick Herramientas Menu + Theme + Drawer Toggle */}
          <div className="flex items-center gap-1.5 lg:hidden shrink-0" ref={mobileToolsRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMobileToolsOpen(!mobileToolsOpen)}
                aria-expanded={mobileToolsOpen}
                className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  isToolsActive
                    ? isDark
                      ? 'bg-[#002855] border-emerald-500/45 text-emerald-400'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : isDark
                    ? 'bg-[#001E3D] border-[#0284C7]/30 text-slate-200'
                    : 'bg-slate-100 border-slate-200 text-slate-800'
                }`}
              >
                <Wrench className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Herramientas</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${mobileToolsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {mobileToolsOpen && (
                <div
                  className={`fixed inset-x-3 top-[3.75rem] sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 rounded-2xl border p-2 shadow-2xl z-50 ${
                    isDark
                      ? 'bg-[#001E3D] border-[#0284C7]/35 text-white'
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => scrollToTool('diagnostico-confia360')}
                    className={`w-full min-h-[44px] p-2.5 rounded-xl text-left flex items-center gap-2.5 text-xs font-bold cursor-pointer ${
                      isDark ? 'hover:bg-[#002855]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <Compass className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Diagnóstico ConfIA360 (10 áreas)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToTool('calculadora-roi')}
                    className={`w-full min-h-[44px] p-2.5 rounded-xl text-left flex items-center gap-2.5 text-xs font-bold cursor-pointer ${
                      isDark ? 'hover:bg-[#002855]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <Calculator className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>Calculadora ROI 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileToolsOpen(false);
                      onOpenComparator();
                    }}
                    className={`w-full min-h-[44px] p-2.5 rounded-xl text-left flex items-center gap-2.5 text-xs font-bold cursor-pointer ${
                      isDark ? 'hover:bg-[#002855]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <Scale className="w-4 h-4 text-blue-500 shrink-0" />
                    <span>Comparador de Propuestas</span>
                  </button>
                  <a
                    href="https://asexia-confia360-captaglobal.grok.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileToolsOpen(false)}
                    className={`w-full min-h-[44px] p-2.5 rounded-xl text-left flex items-center justify-between gap-2.5 text-xs font-bold ${
                      isDark ? 'hover:bg-[#002855] text-sky-400' : 'hover:bg-slate-50 text-blue-700'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Share2 className="w-4 h-4 text-teal-500 shrink-0" />
                      <span>ConfIA360 CaptaGlobal</span>
                    </span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <div className="my-1 border-t border-slate-700/20" />
                  <button
                    type="button"
                    onClick={() => {
                      setMobileToolsOpen(false);
                      onOpenMyFicha();
                    }}
                    className={`w-full min-h-[44px] p-2.5 rounded-xl text-left flex items-center justify-between gap-2 text-xs font-bold cursor-pointer ${
                      isDark ? 'bg-[#001428] text-emerald-400' : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <UserCheck className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {isProfileUnlocked && activeCompanyName
                          ? `Mi Ficha · ${activeCompanyName}`
                          : 'Activar / Buscar Mi Ficha'}
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            <ThemeToggle compact />

            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setMobileToolsOpen(false);
              }}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className={`min-h-[40px] min-w-[40px] p-2 rounded-xl border flex items-center justify-center ${
                isDark
                  ? 'bg-[#001E3D] border-[#0284C7]/30 text-slate-300 hover:text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-black'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-b p-4 space-y-3 max-h-[calc(100dvh-3.5rem)] overflow-y-auto animate-in slide-in-from-top duration-200 ${
            isDark ? 'bg-[#001E3D] border-[#0284C7]/30 text-white' : 'bg-white border-slate-200 shadow-xl'
          }`}
        >
          {/* Expanded Herramientas ConfIA360 Block */}
          <div
            className={`p-3 rounded-2xl border space-y-1.5 ${
              isDark ? 'bg-[#001428] border-[#0284C7]/30' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
              Herramientas ConfIA360
            </div>
            <button
              type="button"
              onClick={() => scrollToTool('diagnostico-confia360')}
              className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                isDark ? 'hover:bg-[#002855] text-emerald-400' : 'hover:bg-white text-emerald-700'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>Diagnóstico ConfIA360 (10 áreas)</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToTool('calculadora-roi')}
              className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                isDark ? 'hover:bg-[#002855] text-sky-400' : 'hover:bg-white text-blue-700'
              }`}
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>Calculadora ROI 3D</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenComparator();
              }}
              className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                isDark ? 'hover:bg-[#002855] text-slate-200' : 'hover:bg-white text-slate-800'
              }`}
            >
              <Scale className="w-4 h-4 text-blue-500 shrink-0" />
              <span>Comparador de Propuestas</span>
            </button>
            <a
              href="https://asexia-confia360-captaglobal.grok.me"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 ${
                isDark ? 'hover:bg-[#002855] text-sky-400' : 'hover:bg-white text-blue-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-teal-500 shrink-0" />
                <span>ConfIA360 CaptaGlobal</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>

          {/* Mi Ficha Client Access */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenMyFicha();
            }}
            className={`w-full px-3 py-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer ${
              isProfileUnlocked
                ? isDark
                  ? 'bg-[#002855] border-emerald-500/45 text-emerald-400'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : isDark
                ? 'bg-[#001428] border-[#0284C7]/35 text-slate-200'
                : 'bg-slate-100 border-slate-200 text-slate-800'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="truncate">
                {isProfileUnlocked && activeCompanyName
                  ? `Mi Ficha · ${activeCompanyName}`
                  : 'Mi Ficha ConfIA360 (Crear / Recuperar)'}
              </span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>

          <div className="space-y-1">
            <a
              href="#soluciones"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
                isDark
                  ? 'text-slate-200 hover:bg-[#002855] hover:text-emerald-400'
                  : 'text-slate-800 hover:bg-slate-100 hover:text-blue-600'
              }`}
            >
              Soluciones
            </a>

            {/* Mobile Sectores with Accordion */}
            <div>
              <div className="flex items-center justify-between px-3 py-2 rounded-xl">
                <a
                  href="#sectores"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-semibold transition ${
                    isDark ? 'text-slate-200' : 'text-slate-800'
                  }`}
                >
                  Sectores
                </a>
                <button
                  type="button"
                  onClick={() => setMobileSectorsOpen(!mobileSectorsOpen)}
                  className="p-1 text-slate-400 hover:text-emerald-400"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileSectorsOpen ? 'rotate-180 text-emerald-500' : ''
                    }`}
                  />
                </button>
              </div>

              {mobileSectorsOpen && (
                <div
                  className={`pl-3 pr-2 py-1.5 ml-2 border-l space-y-1 ${
                    isDark ? 'border-[#0284C7]/30 bg-[#001428]/40' : 'border-slate-200 bg-slate-50'
                  } rounded-r-xl`}
                >
                  {sectorItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectSector(item.id)}
                        className={`w-full py-2 px-2.5 rounded-lg text-left text-xs font-semibold flex items-center justify-between gap-2 transition cursor-pointer ${
                          isDark
                            ? 'text-slate-300 hover:text-white hover:bg-[#002855]'
                            : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Icon className={`w-3.5 h-3.5 ${item.color} flex-shrink-0`} />
                          <span className="truncate">{item.title}</span>
                        </span>
                        <ArrowRight className="w-3 h-3 opacity-60 flex-shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <a
              href="#casos"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
                isDark
                  ? 'text-slate-200 hover:bg-[#002855] hover:text-emerald-400'
                  : 'text-slate-800 hover:bg-slate-100 hover:text-blue-600'
              }`}
            >
              Casos y demos
            </a>

            <a
              href="#contacto-directo"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-xl text-sm font-semibold transition ${
                isDark
                  ? 'text-slate-200 hover:bg-[#002855] hover:text-emerald-400'
                  : 'text-slate-800 hover:bg-slate-100 hover:text-blue-600'
              }`}
            >
              Contacto
            </a>
          </div>

          <div
            className={`pt-3 border-t space-y-2.5 ${
              isDark ? 'border-[#0284C7]/20' : 'border-slate-200'
            }`}
          >
            <button
              onClick={() => {
                onOpenBooking();
                setMobileMenuOpen(false);
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Diagnóstico gratuito</span>
            </button>

            <a
              href="tel:609735753"
              className={`w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 border ${
                isDark
                  ? 'bg-[#002855] text-slate-200 border-[#0284C7]/30'
                  : 'bg-slate-100 text-slate-800 border-slate-200'
              }`}
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Llamar al 609 735 753</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
