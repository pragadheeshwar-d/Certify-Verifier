import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  CheckCircle2,
  HelpCircle,
  Lock,
  QrCode,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { VerifyPortalLayout } from '../components/verify/VerifyPortalLayout';
import { ValidCertificateView } from '../components/verify/ValidCertificateView';
import {
  CertificateNotFoundCard,
  CertificateRevokedCard,
  InvalidFormatCard,
  ServiceUnavailableCard,
  VerificationInProgressCard,
} from '../components/verify/VerifyStates';
import {
  VerifyResult,
  extractQueryCode,
  verifyCertificateCode,
} from '../components/verify/verifyApi';

export function VerifyCertificatePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { code: paramCode } = useParams<{ code?: string }>();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const helpRef = useRef<HTMLElement | null>(null);

  const urlCode = extractQueryCode(location.search, paramCode);

  const [inputCode, setInputCode] = useState(urlCode);
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const runVerification = useCallback(async (codeToVerify: string) => {
    setLoading(true);
    setServiceError(null);
    try {
      const outcome = await verifyCertificateCode(codeToVerify);
      return outcome;
    } catch (err) {
      throw err instanceof Error
        ? err
        : new Error('The verification service is temporarily unavailable.');
    }
  }, []);

  useEffect(() => {
    setInputCode(urlCode);
    if (!urlCode) {
      setResult(null);
      setServiceError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setServiceError(null);

    runVerification(urlCode)
      .then((outcome) => {
        if (!cancelled) {
          setResult(outcome);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult(null);
          setServiceError(
            err instanceof Error
              ? err.message
              : 'The verification service is temporarily unavailable.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [urlCode, retryToken, runVerification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputCode.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    if (trimmed.toUpperCase() === urlCode.toUpperCase()) {
      setRetryToken((prev) => prev + 1);
      return;
    }
    navigate(`/verify?=${encodeURIComponent(trimmed)}`);
  };

  const handleResetVerification = () => {
    setInputCode('');
    setResult(null);
    setServiceError(null);
    navigate('/verify');
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  const handleScrollToHelp = () => {
    helpRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isHomeView = !urlCode && !loading;

  return (
    <VerifyPortalLayout
      onResetVerification={handleResetVerification}
      onScrollToHelp={handleScrollToHelp}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Verification Home Page (when no credential code is active) */}
        {isHomeView ? (
          <section
            aria-labelledby="verify-heading"
            className="max-w-2xl mx-auto text-center"
          >
            {/* Official Credential Verification Label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DADCE0] shadow-[0_1px_2px_rgba(60,64,67,0.06)] text-xs font-semibold tracking-wide uppercase text-[#5F6368]">
              <span className="w-2 h-2 rounded-full bg-[#34A853]" aria-hidden="true" />
              <span>Official Credential Verification</span>
            </div>

            {/* Shield Verification Icon */}
            <div className="mt-6 flex justify-center">
              <div className="w-16 h-16 rounded-2xl bg-[#E8F0FE] border border-[#D2E3FC] text-[#1A73E8] flex items-center justify-center shadow-[0_1px_3px_rgba(26,115,232,0.12)]">
                <ShieldCheck className="w-8 h-8" />
              </div>
            </div>

            {/* Heading & Short Description */}
            <h1
              id="verify-heading"
              className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]"
            >
              Verify your certificate
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#5F6368] max-w-xl mx-auto leading-relaxed">
              Confirm the authenticity of TechXmas 2026 digital credentials issued by GDG on Campus, Karpagam College of Engineering.
            </p>

            {/* Primary Verification Form Card */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 bg-white rounded-3xl border border-[#DADCE0] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.04)] p-4 sm:p-5 text-left"
            >
              <label
                htmlFor="credential-code-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5F6368] mb-2 px-1"
              >
                Certificate Number or Credential ID
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4.5 h-4.5 text-[#5F6368] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={inputRef}
                    id="credential-code-input"
                    type="text"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="e.g. CTQ26-XXXXXXXXXX or CTQ2026-XXXXXX"
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] text-sm sm:text-base text-[#202124] placeholder:text-[#80868B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A73E8] focus:border-[#1A73E8] transition-colors"
                  />
                  {inputCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setInputCode('');
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear input"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-[#E8EAED] flex items-center justify-center text-[#5F6368] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] active:bg-[#1557B0] text-white text-sm sm:text-base font-medium shadow-[0_1px_2px_rgba(26,115,232,0.3)] transition-colors cursor-pointer shrink-0"
                >
                  Verify Certificate
                </button>
              </div>
            </form>

            {/* QR Code Verification Instructions */}
            <div className="mt-5 bg-white rounded-2xl border border-[#E8EAED] p-4 sm:p-5 flex items-start gap-4 text-left">
              <div className="w-10 h-10 rounded-xl bg-[#F1F3F4] text-[#202124] flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#202124]">
                  Have a certificate QR code?
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                  Point your smartphone camera at the QR code printed on any TechXmas 2026 certificate to open its direct verification record automatically—no sign-in required.
                </p>
              </div>
            </div>

            {/* Trust Indicators: Secure, Authentic, Official */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="bg-white rounded-2xl border border-[#E8EAED] p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shrink-0">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#202124]">Secure</div>
                  <div className="text-xs text-[#5F6368]">Tamper-checked registry</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8EAED] p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#202124]">Authentic</div>
                  <div className="text-xs text-[#5F6368]">Verified participant records</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E8EAED] p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FEF7E0] text-[#B06000] flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#202124]">Official</div>
                  <div className="text-xs text-[#5F6368]">GDG on Campus · KCE</div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Active Verification Result / State View */
          <div className="space-y-6">
            {/* Compact Search Bar */}
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-[#DADCE0] shadow-[0_1px_2px_rgba(60,64,67,0.06)] p-3 flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Enter Credential ID or Certificate Number"
                  aria-label="Certificate Number or Credential ID"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-sm text-[#202124] placeholder:text-[#80868B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A73E8] focus:border-[#1A73E8]"
                />
                {inputCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputCode('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear input"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-[#E8EAED] flex items-center justify-center text-[#5F6368] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer shrink-0"
              >
                Verify Certificate
              </button>
            </form>

            {/* Verification Outcome */}
            <div aria-live="polite">
              {loading && <VerificationInProgressCard />}

              {!loading && serviceError && (
                <ServiceUnavailableCard
                  message={serviceError}
                  onRetry={() => setRetryToken((prev) => prev + 1)}
                  onReset={handleResetVerification}
                />
              )}

              {!loading && !serviceError && result?.status === 'valid' && (
                <ValidCertificateView
                  certificate={result.certificate}
                  onVerifyAnother={handleResetVerification}
                />
              )}

              {!loading && !serviceError && result?.status === 'revoked' && (
                <CertificateRevokedCard
                  code={result.code}
                  participantName={result.certificate?.participantName}
                  reason={result.reason}
                  revokedAt={result.revokedAt}
                  onReset={handleResetVerification}
                />
              )}

              {!loading && !serviceError && result?.status === 'not_found' && (
                <CertificateNotFoundCard
                  code={result.code}
                  onReset={handleResetVerification}
                />
              )}

              {!loading && !serviceError && result?.status === 'invalid_format' && (
                <InvalidFormatCard
                  code={result.code}
                  message={result.message}
                  onReset={handleResetVerification}
                />
              )}
            </div>
          </div>
        )}

        {/* Verification Help & Reference Section */}
        <section
          ref={helpRef}
          id="verify-help"
          aria-labelledby="verify-help-heading"
          className="mt-14 pt-10 border-t border-[#E8EAED]"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
            <HelpCircle className="w-4 h-4 text-[#1A73E8]" />
            <span>Verification Help</span>
          </div>
          <h2
            id="verify-help-heading"
            className="mt-1.5 text-xl font-semibold text-[#202124]"
          >
            Frequently asked questions
          </h2>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-[#E8EAED] p-5">
              <h3 className="text-sm font-semibold text-[#202124]">
                Where do I find my ID?
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                Your Credential ID (<span className="font-mono-code text-[#202124]">CTQ26-…</span>) and Certificate Number (<span className="font-mono-code text-[#202124]">CTQ2026-…</span>) are printed at the bottom of your TechXmas 2026 certificate.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8EAED] p-5">
              <h3 className="text-sm font-semibold text-[#202124]">
                Supported certificate types
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                This portal verifies both <span className="font-medium text-[#202124]">Round 1 Quiz</span> and <span className="font-medium text-[#202124]">General Participation</span> credentials issued for TechXmas 2026.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8EAED] p-5">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#EA4335] shrink-0" />
                <h3 className="text-sm font-semibold text-[#202124]">
                  Need assistance?
                </h3>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                If your certificate cannot be found or contains a spelling issue, contact{' '}
                <a
                  href="mailto:gdgoc@kce.ac.in"
                  className="text-[#1A73E8] hover:underline font-medium"
                >
                  gdgoc@kce.ac.in
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </VerifyPortalLayout>
  );
}
