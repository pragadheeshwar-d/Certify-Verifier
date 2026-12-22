import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, Home, Mail, Menu, ShieldCheck, X } from 'lucide-react';
import { GdgBracketMark } from '../GdgBracketMark';
import { SnowfallCanvas } from '../SnowfallCanvas';

interface VerifyPortalLayoutProps {
  children: React.ReactNode;
  onResetVerification: () => void;
  onScrollToHelp: () => void;
}

function SubtleChristmasFooterAccent() {
  return (
    <svg
      viewBox="0 0 120 32"
      className="w-24 h-6 text-[#34A853] shrink-0 select-none"
      aria-hidden="true"
    >
      <path
        d="M8 16 C18 10, 28 10, 38 16 C28 22, 18 22, 8 16 Z"
        fill="#CCF6C5"
        stroke="#1E1E1E"
        strokeWidth="1.25"
      />
      <path
        d="M16 16 L34 16 M22 12 L26 16 L22 20"
        stroke="#1E1E1E"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="56" cy="14" r="3" fill="#EA4335" stroke="#1E1E1E" strokeWidth="1" />
      <circle cx="64" cy="14" r="3" fill="#EA4335" stroke="#1E1E1E" strokeWidth="1" />
      <circle cx="60" cy="19.5" r="3" fill="#EA4335" stroke="#1E1E1E" strokeWidth="1" />
      <path
        d="M112 16 C102 10, 92 10, 82 16 C92 22, 102 22, 112 16 Z"
        fill="#CCF6C5"
        stroke="#1E1E1E"
        strokeWidth="1.25"
      />
      <path
        d="M104 16 L86 16 M98 12 L94 16 L98 20"
        stroke="#1E1E1E"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function VerifyPortalLayout({
  children,
  onResetVerification,
  onScrollToHelp,
}: VerifyPortalLayoutProps) {
  const [scrolled, setScrolled] = useState(false);
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMobileMenu = () => mobileDialogRef.current?.showModal();
  const closeMobileMenu = () => mobileDialogRef.current?.close();

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F0F0] text-[#1E1E1E] relative overflow-x-hidden antialiased">
      {/* Lightweight Batched Snowfall */}
      <SnowfallCanvas enabled={true} density={48} />

      {/* Crisp GDG On Campus Light Header */}
      <header
        className={`no-print sticky top-0 z-40 bg-white border-b-[1.5px] border-[#1E1E1E] transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_4px_0_rgba(30,30,30,0.08)]' : ''
        }`}
      >
        <div aria-hidden="true" className="google-bar h-1 w-full" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onResetVerification}
            className="flex items-center gap-3 text-left rounded-xl py-1 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] cursor-pointer"
          >
            <GdgBracketMark className="w-9 h-4.5 sm:w-10 sm:h-5" outlined={true} />
            <div className="leading-tight">
              <div className="font-display text-sm sm:text-[15px] font-semibold tracking-tight text-[#1E1E1E]">
                Google Developer Group
              </div>
              <div className="text-[11px] font-semibold text-[#4285F4]">
                on Campus &middot; Karpagam College of Engineering
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Verification portal navigation" className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={onResetVerification}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold text-[#434343] hover:text-[#4285F4] transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={onResetVerification}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold bg-[#E8F0FE] hover:bg-[#C3ECF6] text-[#1E1E1E] border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#4285F4]" />
              <span>Verify Certificate</span>
            </button>

            <button
              type="button"
              onClick={onScrollToHelp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold text-[#434343] hover:text-[#4285F4] transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Help</span>
            </button>
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open navigation menu"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border-[1.5px] border-[#1E1E1E] bg-white text-[#1E1E1E] hover:bg-[#F0F0F0] cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        aria-labelledby="verify-mobile-nav-title"
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) closeMobileMenu();
        }}
        className="m-0 ml-auto h-full max-h-none w-72 max-w-[85vw] bg-white text-[#1E1E1E] p-0 shadow-2xl border-l-[1.5px] border-[#1E1E1E]"
      >
        <div aria-hidden="true" className="google-bar h-1 w-full" />
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#1E1E1E]/15">
          <div id="verify-mobile-nav-title" className="flex items-center gap-2.5">
            <GdgBracketMark className="w-7 h-3.5" outlined={true} />
            <span className="text-sm font-bold text-[#1E1E1E]">Credential Registry</span>
          </div>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded-lg bg-[#F0F0F0] hover:bg-[#C3ECF6] border border-[#1E1E1E] flex items-center justify-center text-[#1E1E1E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onResetVerification();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-[#E8F0FE] border-[1.5px] border-[#1E1E1E] text-[#1E1E1E] text-left cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#4285F4]" />
            <span>Verify Certificate</span>
          </button>
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onResetVerification();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#1E1E1E] hover:bg-[#C3ECF6]/50 transition text-left cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#5F6368]" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onScrollToHelp();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#1E1E1E] hover:bg-[#C3ECF6]/50 transition text-left cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#5F6368]" />
            <span>Help</span>
          </button>
        </nav>
      </dialog>

      {/* Main Content */}
      <main className="flex-1 relative z-10 w-full">{children}</main>

      {/* Crisp Framed Footer with Subtle Christmas Accent */}
      <footer className="no-print relative z-10 bg-white border-t-[1.5px] border-[#1E1E1E] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <GdgBracketMark className="w-8 h-4" outlined={true} />
              <div className="text-xs sm:text-sm text-[#5F6368]">
                <span className="font-bold text-[#1E1E1E]">GDG on Campus</span> &middot; Karpagam College of Engineering
              </div>
            </div>

            <div className="flex items-center gap-3">
              <SubtleChristmasFooterAccent />
              <span className="text-xs font-bold text-[#1E1E1E]">TechXmas 2026</span>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5F6368]">
            <p className="font-medium">
              TechXmas 2026 Credential Registry &middot; Official Certificate Verification
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={onResetVerification}
                className="font-semibold hover:text-[#1E1E1E] transition-colors cursor-pointer"
              >
                Verify Certificate
              </button>
              <button
                type="button"
                onClick={onScrollToHelp}
                className="font-semibold hover:text-[#1E1E1E] transition-colors cursor-pointer"
              >
                Help
              </button>
              <a
                href="mailto:gdgoc@kce.ac.in"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C3ECF6] hover:bg-[#57CAFF] text-[#1E1E1E] font-bold border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>gdgoc@kce.ac.in</span>
              </a>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="google-bar h-1 w-full" />
      </footer>
    </div>
  );
}
