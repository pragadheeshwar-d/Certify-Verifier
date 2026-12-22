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
      className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-10 text-center shadow-[0_4px_0_#1E1E1E]"
    >
      <div className="inline-block w-8 h-8 border-4 border-[#4285F4] border-t-transparent rounded-full animate-spin mb-3" />
      <h2 className="text-base font-bold text-[#1E1E1E]">Verification in progress</h2>
      <p className="mt-1 text-sm font-medium text-[#5F6368]">
        Verifying credential in official TechXmas 2026 registry…
      </p>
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
      className="bg-white border-[1.5px] border-[#EA4335] rounded-2xl p-8 text-center shadow-[0_4px_0_#EA4335]"
    >
      <div className="w-12 h-12 rounded-full bg-[#FDE8E8] flex items-center justify-center mx-auto mb-3">
        <ShieldOff className="w-6 h-6 text-[#EA4335]" />
      </div>
      <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#FDE8E8] text-[#B3261E] text-xs font-bold uppercase tracking-wider mb-2">
        Credential Revoked
      </div>
      <h2 className="text-xl font-extrabold text-[#1E1E1E]">
        This certificate has been revoked
      </h2>
      <p className="text-sm text-[#5F6368] mt-1.5 max-w-lg mx-auto">
        The credential{' '}
        <span className="font-mono-code font-bold text-[#1E1E1E]">{code}</span>{' '}
        {participantName ? `formerly issued to ${participantName} ` : ''}is no longer valid.
      </p>

      {(reason || revokedAt) && (
        <div className="mt-4 max-w-md mx-auto rounded-xl bg-[#F8F9FA] border border-slate-200 p-3.5 text-left text-xs text-[#5F6368] space-y-1">
          {revokedAt && (
            <div>
              <span className="font-bold text-[#1E1E1E]">Revoked on:</span> {revokedAt}
            </div>
          )}
          {reason && (
            <div>
              <span className="font-bold text-[#1E1E1E]">Note:</span> {reason}
            </div>
          )}
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={onReset}
          className="gdg-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Verify another certificate</span>
        </button>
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
      className="bg-white border-[1.5px] border-[#EA4335] rounded-2xl p-8 text-center shadow-[0_4px_0_#EA4335]"
    >
      <div className="w-12 h-12 rounded-full bg-[#FDE8E8] flex items-center justify-center mx-auto mb-3">
        <SearchX className="w-6 h-6 text-[#EA4335]" />
      </div>
      <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#FDE8E8] text-[#B3261E] text-xs font-bold uppercase tracking-wider mb-2">
        Not Found
      </div>
      <h2 className="text-xl font-extrabold text-[#1E1E1E]">Certificate Not Found</h2>
      <p className="text-sm text-[#5F6368] mt-1.5 max-w-md mx-auto">
        No official TechXmas 2026 certificate matched{' '}
        <span className="font-mono-code font-bold text-[#1E1E1E]">{code}</span>. Please double-check the Credential ID or Certificate Number and try again.
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={onReset}
          className="gdg-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Verify another certificate</span>
        </button>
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
      className="bg-white border-[1.5px] border-[#F9AB00] rounded-2xl p-8 text-center shadow-[0_4px_0_#F9AB00]"
    >
      <div className="w-12 h-12 rounded-full bg-[#FFE7A5] flex items-center justify-center mx-auto mb-3">
        <AlertCircle className="w-6 h-6 text-[#B06000]" />
      </div>
      <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFE7A5] text-[#7C4A00] text-xs font-bold uppercase tracking-wider mb-2">
        Invalid Format
      </div>
      <h2 className="text-xl font-extrabold text-[#1E1E1E]">Invalid Credential Format</h2>
      <p className="text-sm text-[#5F6368] mt-1.5 max-w-lg mx-auto">
        {code ? (
          <>
            <span className="font-mono-code font-bold text-[#1E1E1E]">{code}</span> does not match a recognized credential format.{' '}
          </>
        ) : null}
        {message}
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={onReset}
          className="gdg-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try another ID</span>
        </button>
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
      className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-8 text-center shadow-[0_4px_0_#1E1E1E]"
    >
      <div className="w-12 h-12 rounded-full bg-[#F0F0F0] border border-[#1E1E1E] flex items-center justify-center mx-auto mb-3">
        <CloudOff className="w-6 h-6 text-[#1E1E1E]" />
      </div>
      <h2 className="text-xl font-extrabold text-[#1E1E1E]">Service Temporarily Unavailable</h2>
      <p className="text-sm text-[#5F6368] mt-1.5 max-w-md mx-auto">{message}</p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="gdg-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Verification</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F0F0F0] text-[#1E1E1E] border-[1.5px] border-[#1E1E1E] text-sm font-semibold cursor-pointer"
        >
          <span>Back to home</span>
        </button>
      </div>
    </div>
  );
}
