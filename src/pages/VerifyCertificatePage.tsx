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
        {/* Crisp GDG On Campus Header Block */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] text-xs font-semibold tracking-wide uppercase mb-4">
            <ShieldCheck className="w-4 h-4 text-[#34A853]" />
            <span>GDG on Campus &middot; KCE Certificate Verification</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E1E1E]">
            TechXmas <span className="text-[#EA4335]">2026</span> Credential Registry
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#5F6368] max-w-xl mx-auto">
            Verify the authenticity of any TechXmas 2026 Certificate of Participation by scanning its QR code or entering the Credential ID.
          </p>
        </div>

        {/* Crisp Framed Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-3 sm:p-4 shadow-[0_4px_0_#1E1E1E] mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                id="credential-code-input"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="Enter Credential ID (e.g. CTQ26-XXXXXXXXXX) or Certificate No."
                aria-label="Credential ID or Certificate Number"
                autoComplete="off"
                spellCheck={false}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-base text-[#1E1E1E] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4]"
              />
              {inputCode && (
                <button
                  type="button"
                  onClick={() => {
                    setInputCode('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear input"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#5F6368] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="gdg-btn-primary px-6 py-2.5 rounded-xl font-semibold text-sm sm:text-base cursor-pointer disabled:opacity-60 shrink-0"
            >
              Verify Certificate
            </button>
          </div>
        </form>

        {/* Home View: QR Instructions + Trust Indicators */}
        {isHomeView ? (
          <div className="space-y-4">
            <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-5 shadow-[0_4px_0_rgba(30,30,30,0.08)] flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#E8F0FE] border border-[#1E1E1E] text-[#4285F4] flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1E1E1E]">
                  Scan a certificate QR code
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                  Point your smartphone camera at the QR code printed on any TechXmas 2026 certificate to open its direct verification record automatically—no sign-in required.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-4 shadow-[0_3px_0_rgba(30,30,30,0.08)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E8F0FE] text-[#4285F4] flex items-center justify-center shrink-0">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1E1E1E]">Secure</div>
                  <div className="text-xs text-[#5F6368]">Tamper-checked registry</div>
                </div>
              </div>

              <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-4 shadow-[0_3px_0_rgba(30,30,30,0.08)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E6F4EA] text-[#34A853] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1E1E1E]">Authentic</div>
                  <div className="text-xs text-[#5F6368]">Verified participant records</div>
                </div>
              </div>

              <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-4 shadow-[0_3px_0_rgba(30,30,30,0.08)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FFE7A5] text-[#B06000] flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1E1E1E]">Official</div>
                  <div className="text-xs text-[#5F6368]">GDG on Campus &middot; KCE</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Active Verification Outcome */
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
        )}

        {/* Verification Help Section */}
        <section
          ref={helpRef}
          id="verify-help"
          aria-labelledby="verify-help-heading"
          className="mt-14 pt-10 border-t border-[#1E1E1E]/15"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5F6368]">
            <HelpCircle className="w-4 h-4 text-[#4285F4]" />
            <span>Verification Help</span>
          </div>
          <h2
            id="verify-help-heading"
            className="mt-1.5 text-xl font-extrabold text-[#1E1E1E]"
          >
            Frequently asked questions
          </h2>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-5 shadow-[0_3px_0_rgba(30,30,30,0.08)]">
              <h3 className="text-sm font-bold text-[#1E1E1E]">
                Where do I find my ID?
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                Your Credential ID (<span className="font-mono-code font-semibold text-[#1E1E1E]">CTQ26-…</span>) and Certificate Number (<span className="font-mono-code font-semibold text-[#1E1E1E]">CTQ2026-…</span>) are printed at the bottom of your TechXmas 2026 certificate.
              </p>
            </div>

            <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-5 shadow-[0_3px_0_rgba(30,30,30,0.08)]">
              <h3 className="text-sm font-bold text-[#1E1E1E]">
                Supported certificate types
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                This portal verifies both <span className="font-semibold text-[#1E1E1E]">Round 1 Quiz</span> and <span className="font-semibold text-[#1E1E1E]">General Participation</span> credentials issued for TechXmas 2026.
              </p>
            </div>

            <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-5 shadow-[0_3px_0_rgba(30,30,30,0.08)]">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#EA4335] shrink-0" />
                <h3 className="text-sm font-bold text-[#1E1E1E]">
                  Need assistance?
                </h3>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                If your certificate cannot be found or contains a spelling issue, contact{' '}
                <a
                  href="mailto:gdgoc@kce.ac.in"
                  className="text-[#4285F4] hover:underline font-semibold"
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
