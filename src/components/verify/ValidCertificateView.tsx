import { useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  Copy,
  Hash,
  RotateCcw,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  VerifiedCertificate,
  formatCertificateType,
  formatIssueDate,
} from './verifyApi';

interface ValidCertificateViewProps {
  certificate: VerifiedCertificate;
  onVerifyAnother: () => void;
}

export function ValidCertificateView({
  certificate,
  onVerifyAnother,
}: ValidCertificateViewProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [sharedLink, setSharedLink] = useState(false);

  const verificationUrl =
    certificate.verifyUrl ||
    `${window.location.origin}/verify?=${encodeURIComponent(certificate.credentialId)}`;

  const certificateTypeLabel = formatCertificateType(certificate);
  const eventName = certificate.eventName || 'TechXmas 2026';
  const eventDate = certificate.eventDate || 'December 20, 2026';
  const issueDate = formatIssueDate(certificate.issuedAt);
  const issuingOrganization =
    certificate.issuer || 'GDG on Campus · Karpagam College of Engineering';

  const handleCopyCredentialId = async () => {
    try {
      await navigator.clipboard.writeText(certificate.credentialId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const handleShareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${certificate.participantName} — ${eventName} Certificate`,
          text: `Verify ${certificate.participantName}'s official ${eventName} credential (${certificate.credentialId}).`,
          url: verificationUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(verificationUrl);
      setSharedLink(true);
      window.setTimeout(() => setSharedLink(false), 2200);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <section
      aria-label="Verified Certificate Details"
      className="bg-white rounded-3xl border border-[#DADCE0] shadow-[0_1px_2px_rgba(60,64,67,0.08),0_4px_12px_rgba(60,64,67,0.05)] overflow-hidden"
    >
      {/* Google 4-color top accent */}
      <div aria-hidden="true" className="google-bar h-1.5 w-full" />

      {/* Verified Status Header Banner */}
      <div className="bg-[#E6F4EA]/70 border-b border-[#CEEAD6] px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#137333] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#137333]">
              Certificate Verified
            </div>
            <div className="text-xs text-[#1E8E3E]">
              Authentic digital credential confirmed in official registry
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#A8DAB5] text-xs font-semibold text-[#137333]">
          <span className="w-2 h-2 rounded-full bg-[#34A853]" aria-hidden="true" />
          Valid &middot; Active
        </span>
      </div>

      {/* Main Certificate Record Body */}
      <div className="p-6 sm:p-8">
        {/* Recipient & Certificate Type */}
        <div className="pb-6 border-b border-[#E8EAED] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
              Awarded To
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#202124]">
              {certificate.participantName}
            </h2>
            <p className="mt-1.5 text-sm text-[#5F6368]">
              <span className="font-medium text-[#1A73E8]">{certificateTypeLabel}</span>
              {' · '}
              <span className="font-medium text-[#202124]">{eventName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCredentialId}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#DADCE0] text-xs font-medium text-[#202124] transition-colors cursor-pointer"
            >
              {copiedId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#137333]" />
                  <span className="text-[#137333]">Credential ID copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#5F6368]" />
                  <span>Copy credential ID</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E8F0FE] hover:bg-[#D2E3FC] text-xs font-medium text-[#1A73E8] transition-colors cursor-pointer"
            >
              {sharedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Verification link copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share verification link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Structured Credential Metadata + Scannable QR */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 items-start">
          <dl className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#137333]" />
                Credential ID
              </dt>
              <dd className="mt-1.5 font-mono-code text-sm font-semibold text-[#202124] break-all">
                {certificate.credentialId}
              </dd>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <Hash className="w-3.5 h-3.5 text-[#1A73E8]" />
                Certificate Number
              </dt>
              <dd className="mt-1.5 font-mono-code text-sm font-semibold text-[#202124] break-all">
                {certificate.certificateNumber}
              </dd>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <Award className="w-3.5 h-3.5 text-[#EA4335]" />
                Certificate Type
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#202124]">
                {certificateTypeLabel}
              </dd>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#137333]" />
                Validity Status
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#137333]">
                Active &amp; Verified
              </dd>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <Calendar className="w-3.5 h-3.5 text-[#1A73E8]" />
                Event Date
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#202124]">
                {eventDate}
              </dd>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <CalendarCheck className="w-3.5 h-3.5 text-[#34A853]" />
                Issue Date
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#202124]">
                {issueDate}
              </dd>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                <Building2 className="w-3.5 h-3.5 text-[#5F6368]" />
                Issuing Organization
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#202124]">
                {issuingOrganization}
              </dd>
            </div>

            {certificate.teamName && (
              <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-[#5F6368]">
                  <Users className="w-3.5 h-3.5 text-[#F9AB00]" />
                  Team
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[#202124]">
                  {certificate.teamName}{' '}
                  {certificate.teamCode && (
                    <span className="font-mono-code text-xs text-[#5F6368]">
                      ({certificate.teamCode})
                    </span>
                  )}
                </dd>
              </div>
            )}
          </dl>

          {/* QR Code & Optional Authorized Public Preview */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] text-center">
              <div className="p-3 bg-white rounded-xl border border-[#E8EAED]">
                <QRCodeSVG
                  value={verificationUrl}
                  size={132}
                  fgColor="#202124"
                  bgColor="#FFFFFF"
                />
              </div>
              <p className="mt-3 text-xs font-medium text-[#202124]">
                Direct QR Verification
              </p>
              <p className="mt-0.5 text-[11px] text-[#5F6368]">
                Scan to open this verified record
              </p>
            </div>

            {certificate.previewUrl && (
              <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3">
                <p className="text-xs font-medium text-[#5F6368] mb-2">
                  Authorized Certificate Preview
                </p>
                <img
                  src={certificate.previewUrl}
                  alt={`Certificate preview for ${certificate.participantName}`}
                  className="w-full rounded-xl border border-[#E8EAED] bg-white"
                  loading="lazy"
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer Action Row */}
        <div className="mt-8 pt-6 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#5F6368]">
            Event: <span className="font-medium text-[#202124]">{eventName}</span>
            {certificate.eventVenue ? ` · ${certificate.eventVenue}` : ''}
          </p>
          <button
            type="button"
            onClick={onVerifyAnother}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1765CC] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Verify another certificate</span>
          </button>
        </div>
      </div>
    </section>
  );
}
