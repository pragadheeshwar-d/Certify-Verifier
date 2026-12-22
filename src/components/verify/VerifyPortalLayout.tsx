import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, Home, Mail, Menu, ShieldCheck, X } from 'lucide-react';
import { GdgBracketMark } from '../GdgBracketMark';

interface VerifyPortalLayoutProps {
  children: React.ReactNode;
  onResetVerification: () => void;
  onScrollToHelp: () => void;
}

/**
 * Subtle evergreen & holly botanical accent placed near the footer
 * to provide understated TechXmas 2026 seasonal character.
 */
function SubtleChristmasFooterAccent() {
  return (
    <svg
      viewBox="0 0 120 32"
      className="w-24 h-6 text-[#1E8E3E] shrink-0 select-none"
      aria-hidden="true"
    >
      <path
        d="M8 16 C18 10, 28 10, 38 16 C28 22, 18 22, 8 16 Z"
        fill="#E6F4EA"
        stroke="#1E8E3E"
        strokeWidth="1.25"
      />
      <path
        d="M16 16 L34 16 M22 12 L26 16 L22 20"
        stroke="#1E8E3E"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="56" cy="14" r="3" fill="#D93025" />
      <circle cx="64" cy="14" r="3" fill="#D93025" />
      <circle cx="60" cy="19.5" r="3" fill="#D93025" />
      <path
        d="M112 16 C102 10, 92 10, 82 16 C92 22, 102 22, 112 16 Z"
        fill="#E6F4EA"
        stroke="#1E8E3E"
        strokeWidth="1.25"
      />
      <path
        d="M104 16 L86 16 M98 12 L94 16 L98 20"
        stroke="#1E8E3E"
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
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#202124] antialiased">
      {/* Material Design 3 Official Portal Header */}
      <header
        className={`no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E8EAED] transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_2px_8px_rgba(60,64,67,0.08)]' : ''
        }`}
      >
        <div aria-hidden="true" className="google-bar h-[3px] w-full" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onResetVerification}
            className="flex items-center gap-3 text-left rounded-xl py-1 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] cursor-pointer"
          >
            <GdgBracketMark className="w-8 h-4 sm:w-9 sm:h-[18px]" outlined={false} />
            <div className="leading-tight">
              <div className="text-sm sm:text-[15px] font-semibold tracking-tight text-[#202124]">
                GDG on Campus
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#5F6368]">
                Karpagam College of Engineering
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Verification portal navigation" className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={onResetVerification}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={onResetVerification}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verify Certificate</span>
            </button>
            <button
              type="button"
              onClick={onScrollToHelp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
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
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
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
        className="m-0 ml-auto h-full max-h-none w-72 max-w-[85vw] bg-white text-[#202124] p-0 shadow-xl border-l border-[#E8EAED]"
      >
        <div aria-hidden="true" className="google-bar h-[3px] w-full" />
        <div className="px-5 py-4 flex items-center justify-between border-b border-[#E8EAED]">
          <div id="verify-mobile-nav-title" className="flex items-center gap-2.5">
            <GdgBracketMark className="w-7 h-3.5" outlined={false} />
            <span className="text-sm font-semibold text-[#202124]">Credential Portal</span>
          </div>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="w-9 h-9 rounded-full hover:bg-[#F1F3F4] flex items-center justify-center text-[#5F6368] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onResetVerification();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#202124] hover:bg-[#F1F3F4] transition-colors text-left cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#5F6368]" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onResetVerification();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#1A73E8] bg-[#E8F0FE] text-left cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify Certificate</span>
          </button>
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onScrollToHelp();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#202124] hover:bg-[#F1F3F4] transition-colors text-left cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#5F6368]" />
            <span>Help</span>
          </button>
        </nav>
      </dialog>

      {/* Main Content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Subtle Christmas-accented Official Footer */}
      <footer className="no-print bg-white border-t border-[#E8EAED] mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-[#F1F3F4]">
            <div className="flex items-center gap-3">
              <GdgBracketMark className="w-7 h-3.5" outlined={false} />
              <div className="text-xs sm:text-sm text-[#5F6368]">
                <span className="font-semibold text-[#202124]">GDG on Campus</span> &middot; Karpagam College of Engineering
              </div>
            </div>

            <div className="flex items-center gap-3">
              <SubtleChristmasFooterAccent />
              <span className="text-xs font-medium text-[#5F6368]">TechXmas 2026</span>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5F6368]">
            <p>
              Official Digital Credential Verification Portal &middot; TechXmas 2026
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={onResetVerification}
                className="hover:text-[#202124] transition-colors cursor-pointer"
              >
                Verify Certificate
              </button>
              <button
                type="button"
                onClick={onScrollToHelp}
                className="hover:text-[#202124] transition-colors cursor-pointer"
              >
                Help
              </button>
              <a
                href="mailto:gdgoc@kce.ac.in"
                className="inline-flex items-center gap-1.5 text-[#1A73E8] hover:underline font-medium"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>gdgoc@kce.ac.in</span>
              </a>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="google-bar h-[3px] w-full" />
      </footer>
    </div>
  );
}
