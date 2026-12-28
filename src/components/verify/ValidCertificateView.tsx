import { useRef, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Hash,
  Linkedin,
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

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildLinkedInFeedPostUrl(
  certificate: VerifiedCertificate,
  certificateTypeLabel: string,
  eventName: string,
  verificationUrl: string
): string {
  const text = [
    `Thrilled to share my ${certificateTypeLabel} for ${eventName} organized by GDG on Campus · Karpagam College of Engineering!`,
    '',
    `Credential ID: ${certificate.credentialId}`,
    `Verify here: ${verificationUrl}`,
    '',
    '#GDGOnCampus #TechXmas2026 #KCE',
  ].join('\n');
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
}

function buildLinkedInAddCredentialUrl(
  certificate: VerifiedCertificate,
  certificateTypeLabel: string,
  eventName: string,
  verificationUrl: string
): string {
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: `${eventName} — ${certificateTypeLabel}`,
    organizationName: 'GDG on Campus, Karpagam College of Engineering',
    issueYear: '2026',
    issueMonth: '12',
    certUrl: verificationUrl,
    certId: certificate.credentialId,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function triggerFileDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function ValidCertificateView({
  certificate,
  onVerifyAnother,
}: ValidCertificateViewProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [sharedLink, setSharedLink] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [linkedInHint, setLinkedInHint] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);

  const verificationUrl = `${window.location.origin}/verify?=${encodeURIComponent(
    certificate.credentialId
  )}`;

  const certificateTypeLabel = formatCertificateType(certificate);
  const eventName = certificate.eventName || 'TechXmas 2026';
  const eventDate = certificate.eventDate || 'December 20, 2026';
  const eventVenue = certificate.eventVenue || 'KCE Campus';
  const issueDate = formatIssueDate(certificate.issuedAt);
  const issuingOrganization =
    certificate.issuer || 'GDG on Campus · Karpagam College of Engineering';

  const linkedInPostUrl = buildLinkedInFeedPostUrl(
    certificate,
    certificateTypeLabel,
    eventName,
    verificationUrl
  );
  const linkedInAddUrl = buildLinkedInAddCredentialUrl(
    certificate,
    certificateTypeLabel,
    eventName,
    verificationUrl
  );

  const handleCopyCredentialId = async () => {
    try {
      await navigator.clipboard.writeText(certificate.credentialId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard errors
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
        // Fallback to clipboard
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

  const downloadCertificateFile = async () => {
    const res = await fetch('/certificate-template.svg');
    if (!res.ok) {
      throw new Error('Certificate template unavailable.');
    }
    const templateSvg = await res.text();

    const fullName = certificate.participantName.trim();
    const nameEsc = escapeXml(fullName);
    let nameFontSize = 40;
    if (fullName.length > 24) nameFontSize = 28;
    else if (fullName.length > 18) nameFontSize = 33;

    let certSvg = templateSvg.replace(
      '<text id="name" x="42" y="292" font-size="40" font-weight="700">{{RECIPIENT_NAME}}</text>',
      `<text id="name" x="42" y="292" font-size="${nameFontSize}" font-weight="700">${nameEsc}</text>`
    );

    const certTypeUpper = (certificate.certificateType || '').toUpperCase();
    if (certTypeUpper === 'FINAL_ROUND_FIRST_PLACE') {
      certSvg = certSvg
        .replace('CERTIFICATE OF PARTICIPATION', 'CERTIFICATE OF EXCELLENCE')
        .replace(
          'for participating in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,',
          'for securing <tspan font-weight="700" fill="#1e1e1e">First Place</tspan> in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,'
        );
    } else if (certTypeUpper === 'FINAL_ROUND_SECOND_PLACE') {
      certSvg = certSvg
        .replace('CERTIFICATE OF PARTICIPATION', 'CERTIFICATE OF EXCELLENCE')
        .replace(
          'for participating in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,',
          'for securing <tspan font-weight="700" fill="#1e1e1e">Second Place</tspan> in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,'
        );
    } else if (certTypeUpper === 'FINAL_ROUND_THIRD_PLACE') {
      certSvg = certSvg
        .replace('CERTIFICATE OF PARTICIPATION', 'CERTIFICATE OF EXCELLENCE')
        .replace(
          'for participating in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,',
          'for securing <tspan font-weight="700" fill="#1e1e1e">Third Place</tspan> in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,'
        );
    } else if (certTypeUpper === 'FINAL_ROUND_PARTICIPATION') {
      certSvg = certSvg
        .replace('CERTIFICATE OF PARTICIPATION', 'CERTIFICATE OF FINAL ROUND PARTICIPATION')
        .replace(
          'for participating in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,',
          'for competing as a finalist in <tspan font-weight="700" fill="#1e1e1e">TechXmas 2026</tspan>,'
        );
    }

    certSvg = certSvg.replace('{{EVENT_DATE}}', escapeXml(eventDate));
    certSvg = certSvg.replace('{{EVENT_VENUE}}', escapeXml(eventVenue));
    certSvg = certSvg.replace(
      '{{CERTIFICATE_ID}}',
      escapeXml(`Credential ID: ${certificate.credentialId}`)
    );

    const qrSvgEl = qrContainerRef.current?.querySelector('svg');
    if (qrSvgEl) {
      const vb = qrSvgEl.getAttribute('viewBox') || '0 0 29 29';
      const vbParts = vb.trim().split(/\s+/).map(Number);
      const vbSize = vbParts[2] || 29;
      const scale = (100 / vbSize).toFixed(4);
      const innerMarkup = Array.from(qrSvgEl.querySelectorAll('path'))
        .map((p) => p.outerHTML)
        .join('');

      const qrGroup = `
  <!-- Verification QR Code (${escapeXml(verificationUrl)}) -->
  <g id="qr-code" transform="translate(366 490)">
    <rect x="-8" y="-8" width="116" height="116" rx="8" fill="#ffffff" stroke="#dadce0" stroke-width="1"/>
    <g transform="scale(${scale})">
      ${innerMarkup}
    </g>
  </g>
`;
      certSvg = certSvg.replace('<metadata>', `${qrGroup}<metadata>`);
    }

    const safeName = fullName
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
    const fileBase = `${safeName || 'Certificate'}_${certificate.certificateNumber}`;

    const svgBlob = new Blob([certSvg], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to render certificate image.'));
        img.src = svgUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = 1860;
      canvas.height = 1426;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const pngUrl = canvas.toDataURL('image/png');
      triggerFileDownload(pngUrl, `${fileBase}.png`);
    } catch {
      triggerFileDownload(svgUrl, `${fileBase}.svg`);
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  };

  const handleDownloadCertificate = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadCertificateFile();
    } catch {
      // Ignore unexpected download errors
    } finally {
      setDownloading(false);
    }
  };

  const handlePostOnLinkedIn = async () => {
    window.open(linkedInPostUrl, '_blank', 'noopener,noreferrer');
    setLinkedInHint(true);
    window.setTimeout(() => setLinkedInHint(false), 8000);
    try {
      await downloadCertificateFile();
    } catch {
      // Ignore download errors
    }
  };

  return (
    <section
      aria-label="Verified Certificate Details"
      className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl overflow-hidden shadow-[0_6px_0_#1E1E1E]"
    >
      {/* Top Google 4-color stripe */}
      <div aria-hidden="true" className="h-2 grid grid-cols-4">
        <div className="bg-[#4285F4]" />
        <div className="bg-[#EA4335]" />
        <div className="bg-[#FBBC05]" />
        <div className="bg-[#34A853]" />
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Top Recipient Header + Primary Download Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-xs font-bold uppercase tracking-wider mb-2.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verified Official Certificate</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E1E1E]">
              {certificate.participantName}
            </h2>
            <p className="text-sm text-[#5F6368] mt-1">
              {certificateTypeLabel} &middot;{' '}
              <span className="font-semibold text-[#1E1E1E]">{eventName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadCertificate}
              disabled={downloading}
              className="gdg-btn-primary inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{downloading ? 'Preparing…' : 'Download Certificate'}</span>
            </button>

            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-slate-300 text-xs sm:text-sm font-semibold text-[#1E1E1E] transition-colors cursor-pointer"
            >
              {sharedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#34A853] shrink-0" />
                  <span className="text-[#137333]">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#5F6368] shrink-0" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Highlighted Credential Identifiers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-slate-200 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5F6368] uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#34A853] shrink-0" />
                <span>Credential ID</span>
              </div>
              <div className="mt-1 font-mono-code text-sm sm:text-base font-bold text-[#1E1E1E] truncate">
                {certificate.credentialId}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyCredentialId}
              title="Copy Credential ID"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-[#1E1E1E] transition-colors cursor-pointer shrink-0"
            >
              {copiedId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#34A853]" />
                  <span className="text-[#137333]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#5F6368]" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-slate-200">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5F6368] uppercase tracking-wider">
              <Hash className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
              <span>Certificate Number</span>
            </div>
            <div className="mt-1 font-mono-code text-sm sm:text-base font-bold text-[#1E1E1E]">
              {certificate.certificateNumber}
            </div>
          </div>
        </div>

        {/* Clean Structured Ledger for Remaining Metadata */}
        <dl className="rounded-xl border border-slate-200 divide-y divide-slate-200 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="px-4 py-3.5 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#5F6368]">
                <Award className="w-4 h-4 text-[#EA4335] shrink-0" />
                <span>Certificate Type</span>
              </dt>
              <dd className="text-xs sm:text-sm font-semibold text-[#1E1E1E] text-right">
                {certificateTypeLabel}
              </dd>
            </div>

            <div className="px-4 py-3.5 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#5F6368]">
                <CheckCircle2 className="w-4 h-4 text-[#34A853] shrink-0" />
                <span>Validity Status</span>
              </dt>
              <dd className="text-xs sm:text-sm font-bold text-[#137333] text-right">
                Active &amp; Verified
              </dd>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="px-4 py-3.5 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#5F6368]">
                <Calendar className="w-4 h-4 text-[#4285F4] shrink-0" />
                <span>Event Date</span>
              </dt>
              <dd className="text-xs sm:text-sm font-semibold text-[#1E1E1E] text-right">
                {eventDate}
              </dd>
            </div>

            <div className="px-4 py-3.5 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#5F6368]">
                <CalendarCheck className="w-4 h-4 text-[#34A853] shrink-0" />
                <span>Issue Date</span>
              </dt>
              <dd className="text-xs sm:text-sm font-semibold text-[#1E1E1E] text-right">
                {issueDate}
              </dd>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              certificate.teamName
                ? 'sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200'
                : ''
            }`}
          >
            <div className="px-4 py-3.5 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#5F6368] shrink-0">
                <Building2 className="w-4 h-4 text-[#5F6368] shrink-0" />
                <span>Issuer</span>
              </dt>
              <dd className="text-xs sm:text-sm font-semibold text-[#1E1E1E] text-right">
                {issuingOrganization}
              </dd>
            </div>

            {certificate.teamName && (
              <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-xs font-semibold text-[#5F6368] shrink-0">
                  <Users className="w-4 h-4 text-[#F9AB00] shrink-0" />
                  <span>Team</span>
                </dt>
                <dd className="text-xs sm:text-sm font-semibold text-[#1E1E1E] text-right">
                  {certificate.teamName}{' '}
                  {certificate.teamCode && (
                    <span className="font-mono-code text-xs text-[#5F6368]">
                      ({certificate.teamCode})
                    </span>
                  )}
                </dd>
              </div>
            )}
          </div>
        </dl>

        {/* Hidden QR source used when generating downloadable certificate */}
        <div ref={qrContainerRef} className="sr-only" aria-hidden="true">
          <QRCodeSVG
            value={verificationUrl}
            size={132}
            fgColor="#202124"
            bgColor="#FFFFFF"
          />
        </div>

        {certificate.previewUrl && (
          <div className="rounded-xl border border-slate-200 bg-[#F8F9FA] p-3">
            <p className="text-xs font-semibold text-[#5F6368] mb-2">
              Authorized Certificate Preview
            </p>
            <img
              src={certificate.previewUrl}
              alt={`Certificate preview for ${certificate.participantName}`}
              className="w-full rounded-lg border border-slate-200 bg-white"
              loading="lazy"
            />
          </div>
        )}

        {/* Bottom LinkedIn & Verify Another Bar */}
        <div className="pt-2 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePostOnLinkedIn}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] active:translate-y-[1px] active:shadow-none text-xs font-bold transition-all cursor-pointer"
              >
                <Linkedin className="w-3.5 h-3.5 shrink-0" />
                <span>Post on LinkedIn</span>
                <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
              </button>

              <a
                href={linkedInAddUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-white hover:bg-[#F8F9FA] text-[#1E1E1E] border border-slate-300 text-xs font-semibold transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#0A66C2] shrink-0" />
                <span>Add to LinkedIn Profile</span>
                <ExternalLink className="w-3 h-3 text-[#5F6368] shrink-0" />
              </a>
            </div>

            <button
              type="button"
              onClick={onVerifyAnother}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#4285F4] hover:text-[#1A73E8] hover:underline cursor-pointer self-start sm:self-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Verify another certificate</span>
            </button>
          </div>

          {linkedInHint && (
            <p className="text-xs font-semibold text-[#137333]">
              Your certificate PNG has been downloaded — click the Photo icon in the LinkedIn post window to attach it.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
