import {
  AlertCircle,
  CloudOff,
  RefreshCw,
  RotateCcw,
  SearchX,
  ShieldOff,
} from 'lucide-react';

export function VerificationInProgressCard() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-white rounded-3xl border border-[#E8EAED] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_2px_6px_rgba(60,64,67,0.04)] p-8 sm:p-10"
    >
      <div className="flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-[#E8F0FE] flex items-center justify-center mb-4">
          <div className="w-6 h-6 border-[2.5px] border-[#1A73E8] border-t-transparent rounded-full animate-spin" />
        </div>
        <h2 className="text-lg font-semibold text-[#202124]">
          Verification in progress
        </h2>
        <p className="mt-1.5 text-sm text-[#5F6368] max-w-md">
          Checking the official TechXmas 2026 credential registry…
        </p>

        {/* Subtle MD3 skeleton preview */}
        <div className="w-full max-w-lg mt-8 space-y-3" aria-hidden="true">
          <div className="h-4 bg-[#F1F3F4] rounded-full w-2/3 mx-auto animate-pulse" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-14 bg-[#F8F9FA] border border-[#F1F3F4] rounded-xl animate-pulse" />
            <div className="h-14 bg-[#F8F9FA] border border-[#F1F3F4] rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CertificateRevokedCard({
  code,
  participantName,
  reason,
  revokedAt,
  onReset,
}: {
  code: string;
  participantName?: string;
  reason?: string;
  revokedAt?: string;
  onReset: () => void;
}) {
  return (
    <div
      role="alert"
      className="bg-white rounded-3xl border border-[#F6AEA9] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_2px_6px_rgba(60,64,67,0.04)] overflow-hidden"
    >
      <div className="h-1.5 bg-[#D93025]" />
      <div className="p-8 sm:p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#FCE8E6] text-[#C5221F] flex items-center justify-center mx-auto mb-4">
          <ShieldOff className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8E6] text-[#C5221F] text-xs font-semibold tracking-wide uppercase mb-3">
          Credential Revoked
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[#202124]">
          This certificate has been revoked
        </h2>
        <p className="mt-2 text-sm text-[#5F6368] max-w-lg mx-auto leading-relaxed">
          The credential{' '}
          <span className="font-mono-code font-semibold text-[#202124] bg-[#F1F3F4] px-2 py-0.5 rounded-md">
            {code}
          </span>{' '}
          {participantName ? `formerly issued to ${participantName} ` : ''}is no longer valid and cannot be used as proof of participation.
        </p>

        {(reason || revokedAt) && (
          <div className="mt-5 max-w-md mx-auto rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-4 text-left text-xs text-[#5F6368] space-y-1">
            {revokedAt && (
              <div>
                <span className="font-semibold text-[#202124]">Revoked on:</span> {revokedAt}
              </div>
            )}
            {reason && (
              <div>
                <span className="font-semibold text-[#202124]">Note:</span> {reason}
              </div>
            )}
          </div>
        )}

        <div className="mt-7">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Verify another certificate</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CertificateNotFoundCard({
  code,
  onReset,
}: {
  code: string;
  onReset: () => void;
}) {
  return (
    <div
      role="status"
      className="bg-white rounded-3xl border border-[#E8EAED] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_2px_6px_rgba(60,64,67,0.04)] overflow-hidden"
    >
      <div className="h-1.5 bg-[#D93025]" />
      <div className="p-8 sm:p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#FCE8E6] text-[#C5221F] flex items-center justify-center mx-auto mb-4">
          <SearchX className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8E6] text-[#C5221F] text-xs font-semibold tracking-wide uppercase mb-3">
          Not Found
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[#202124]">
          Certificate not found
        </h2>
        <p className="mt-2 text-sm text-[#5F6368] max-w-lg mx-auto leading-relaxed">
          No official TechXmas 2026 certificate matched{' '}
          <span className="font-mono-code font-semibold text-[#202124] bg-[#F1F3F4] px-2 py-0.5 rounded-md">
            {code}
          </span>
          .
        </p>

        <div className="mt-6 max-w-md mx-auto rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-4 text-left text-xs text-[#5F6368] space-y-1.5">
          <p className="font-semibold text-[#202124]">Troubleshooting tips:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Verify there are no extra spaces or missing hyphens.</li>
            <li>Check similar characters such as <span className="font-mono-code">0</span> vs <span className="font-mono-code">O</span>.</li>
            <li>Use either the Credential ID (<span className="font-mono-code">CTQ26-…</span>) or Certificate Number (<span className="font-mono-code">CTQ2026-…</span>).</li>
          </ul>
        </div>

        <div className="mt-7">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Verify another certificate</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function InvalidFormatCard({
  code,
  message,
  onReset,
}: {
  code: string;
  message: string;
  onReset: () => void;
}) {
  return (
    <div
      role="alert"
      className="bg-white rounded-3xl border border-[#FDE293] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_2px_6px_rgba(60,64,67,0.04)] overflow-hidden"
    >
      <div className="h-1.5 bg-[#F9AB00]" />
      <div className="p-8 sm:p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E0] text-[#B06000] flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF7E0] text-[#B06000] text-xs font-semibold tracking-wide uppercase mb-3">
          Invalid Format
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[#202124]">
          Invalid credential format
        </h2>
        <p className="mt-2 text-sm text-[#5F6368] max-w-lg mx-auto leading-relaxed">
          {code ? (
            <>
              <span className="font-mono-code font-semibold text-[#202124] bg-[#F1F3F4] px-2 py-0.5 rounded-md">
                {code}
              </span>{' '}
              does not match a recognized credential format.{' '}
            </>
          ) : null}
          {message}
        </p>

        <div className="mt-7">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try another ID</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ServiceUnavailableCard({
  message,
  onRetry,
  onReset,
}: {
  message: string;
  onRetry: () => void;
  onReset: () => void;
}) {
  return (
    <div
      role="alert"
      className="bg-white rounded-3xl border border-[#E8EAED] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_2px_6px_rgba(60,64,67,0.04)] overflow-hidden"
    >
      <div className="h-1.5 bg-[#5F6368]" />
      <div className="p-8 sm:p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#F1F3F4] text-[#5F6368] flex items-center justify-center mx-auto mb-4">
          <CloudOff className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F3F4] text-[#3C4043] text-xs font-semibold tracking-wide uppercase mb-3">
          Service Unavailable
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[#202124]">
          Service temporarily unavailable
        </h2>
        <p className="mt-2 text-sm text-[#5F6368] max-w-lg mx-auto leading-relaxed">
          {message}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry verification</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F1F3F4] text-[#202124] border border-[#DADCE0] text-sm font-medium transition-colors cursor-pointer"
          >
            <span>Back to verification home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
