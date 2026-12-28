/**
 * Google Apps Script — Send TechXmas 2026 Final Round Certificates from Google Sheets + Drive
 *
 * Setup:
 * 1. Upload the `final-round-certificates` folder (containing all 54 .png files) to Google Drive.
 * 2. In Google Sheets, import `final-round-certificates/manifest-final-round.csv`
 *    (File -> Import -> Upload -> Replace current sheet).
 * 3. Go to Extensions -> Apps Script, paste this entire script, and click Save.
 * 4. (Optional) Set CERTIFICATES_FOLDER_ID below to the Google Drive folder ID containing the PNGs.
 *    If left empty, the script automatically looks for a Drive folder named "final-round-certificates".
 * 5. Reload the Google Sheet -> use the "TechXmas Final Round" menu at the top.
 */

const EVENT_TITLE = 'TechXmas 2026 · Campus Finale';
const SENDER_NAME = 'GDGoC KCE - TechXmas 2026';
const SUPPORT_EMAIL = 'gdgoc@kce.ac.in';
const TEST_EMAIL_OVERRIDE = 'pragadheesh06112007@gmail.com';

const CERTIFICATES_FOLDER_ID = '';
const CERTIFICATES_FOLDER_NAME = 'final-round-certificates';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('TechXmas Final Round')
    .addItem('Send Test Mail (To ' + TEST_EMAIL_OVERRIDE + ')', 'sendTestCertificateMail')
    .addItem('Send Final Round Certificates to All', 'sendAllCertificates')
    .addToUi();
}

function getAwardLabel_(certType) {
  const t = String(certType || '').toUpperCase();
  if (t === 'FINAL_ROUND_FIRST_PLACE') return 'Certificate of Excellence — First Place';
  if (t === 'FINAL_ROUND_SECOND_PLACE') return 'Certificate of Excellence — Second Place';
  if (t === 'FINAL_ROUND_THIRD_PLACE') return 'Certificate of Excellence — Third Place';
  return 'Certificate of Final Round Participation';
}

function sendTestCertificateMail() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const rows = getCertificateRows_(sheet);
  if (rows.length === 0) {
    throw new Error('No certificate rows found in the active sheet.');
  }

  const recipient = TEST_EMAIL_OVERRIDE || Session.getActiveUser().getEmail();
  const fileMap = getDriveFileMap_();
  const sample = rows[0];
  const attachment = getAttachmentBlob_(fileMap, sample);

  const awardLabel = getAwardLabel_(sample.certType);
  const subject = '[TEST] [' + EVENT_TITLE + '] ' + awardLabel + ' (' + sample.credentialId + ')';
  const htmlBody = buildCertificateEmailHtml_(sample);

  GmailApp.sendEmail(recipient, subject, 'Your email client does not support HTML.', {
    name: SENDER_NAME,
    htmlBody: htmlBody,
    attachments: attachment ? [attachment] : [],
  });

  Logger.log('Test email sent to: ' + recipient);
}

function sendAllCertificates() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    throw new Error('No certificate rows found in the active sheet.');
  }

  const headers = values[0].map((h) => String(h).trim());
  const statusCol = ensureStatusColumn_(sheet, headers);
  const rows = getCertificateRows_(sheet);
  const fileMap = getDriveFileMap_();

  let sentCount = 0;

  for (const r of rows) {
    if (String(r.status || '').trim() === 'SENT') {
      continue;
    }
    if (!r.email) {
      sheet.getRange(r.rowNumber, statusCol).setValue('SKIPPED: Missing Email');
      continue;
    }

    const attachment = getAttachmentBlob_(fileMap, r);
    if (!attachment) {
      sheet.getRange(r.rowNumber, statusCol).setValue('FAILED: Missing file ' + (r.pngFile || r.svgFile));
      continue;
    }

    const awardLabel = getAwardLabel_(r.certType);
    const subject = EVENT_TITLE + ' — ' + awardLabel + ' (' + r.credentialId + ')';
    const htmlBody = buildCertificateEmailHtml_(r);

    try {
      GmailApp.sendEmail(r.email, subject, 'Your email client does not support HTML.', {
        name: SENDER_NAME,
        htmlBody: htmlBody,
        attachments: [attachment],
      });
      sheet.getRange(r.rowNumber, statusCol).setValue('SENT');
      sentCount++;
      Utilities.sleep(350);
    } catch (err) {
      sheet.getRange(r.rowNumber, statusCol).setValue('FAILED: ' + err.message);
    }
  }

  Logger.log('Sent Final Round certificates to ' + sentCount + ' participants.');
}

function getDriveFileMap_() {
  let folder = null;
  if (CERTIFICATES_FOLDER_ID) {
    folder = DriveApp.getFolderById(CERTIFICATES_FOLDER_ID);
  } else {
    const folders = DriveApp.getFoldersByName(CERTIFICATES_FOLDER_NAME);
    if (folders.hasNext()) {
      folder = folders.next();
    }
  }

  if (!folder) {
    throw new Error(
      'Could not find the Google Drive folder "' + CERTIFICATES_FOLDER_NAME + '". Upload it to Drive or set CERTIFICATES_FOLDER_ID.'
    );
  }

  const map = {};
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    map[f.getName()] = f;
  }
  return map;
}

function getAttachmentBlob_(fileMap, row) {
  const name = row.pngFile || row.svgFile;
  if (name && fileMap[name]) {
    return fileMap[name].getBlob();
  }
  if (row.svgFile && fileMap[row.svgFile]) {
    return fileMap[row.svgFile].getBlob();
  }
  return null;
}

function getCertificateRows_(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  const headers = values[0].map((h) => String(h).trim());
  const idx = (name) => headers.indexOf(name);

  const iCertType = idx('CertificateType');
  const iName = idx('ParticipantName');
  const iEmail = idx('Email');
  const iTeamName = idx('TeamName');
  const iTeamCode = idx('TeamCode');
  const iCertNum = idx('CertificateNumber');
  const iCredId = idx('CredentialId');
  const iVerifyUrl = idx('VerifyUrl');
  const iSvgFile = idx('SvgFile');
  const iPngFile = idx('PngFile');
  const iStatus = idx('Status');

  if (iName === -1 || iEmail === -1 || iCredId === -1) {
    throw new Error('Missing required columns (ParticipantName, Email, CredentialId). Import manifest-final-round.csv.');
  }

  const list = [];
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    list.push({
      rowNumber: r + 1,
      certType: iCertType !== -1 ? String(row[iCertType] || '').trim() : '',
      name: String(row[iName] || '').trim(),
      email: String(row[iEmail] || '').trim(),
      teamName: iTeamName !== -1 ? String(row[iTeamName] || '').trim() : '',
      teamCode: iTeamCode !== -1 ? String(row[iTeamCode] || '').trim() : '',
      certNumber: iCertNum !== -1 ? String(row[iCertNum] || '').trim() : '',
      credentialId: String(row[iCredId] || '').trim(),
      verifyUrl: iVerifyUrl !== -1 ? String(row[iVerifyUrl] || '').trim() : '',
      svgFile: iSvgFile !== -1 ? String(row[iSvgFile] || '').trim() : '',
      pngFile: iPngFile !== -1 ? String(row[iPngFile] || '').trim() : '',
      status: iStatus !== -1 ? String(row[iStatus] || '').trim() : '',
    });
  }
  return list;
}

function ensureStatusColumn_(sheet, headers) {
  const existing = headers.indexOf('Status');
  if (existing !== -1) return existing + 1;
  const newCol = headers.length + 1;
  sheet.getRange(1, newCol).setValue('Status');
  return newCol;
}

function getAwardTheme_(certType) {
  const t = String(certType || '').toUpperCase();
  if (t === 'FINAL_ROUND_FIRST_PLACE') {
    return {
      bannerBg: '#FEF7E0',
      bannerBorder: '#F9AB00',
      bannerText: '#B06000',
      bannerLabel: '&#9733; FIRST PLACE &middot; CHAMPION',
    };
  }
  if (t === 'FINAL_ROUND_SECOND_PLACE') {
    return {
      bannerBg: '#E8F0FE',
      bannerBorder: '#4285F4',
      bannerText: '#1A73E8',
      bannerLabel: '&#9733; SECOND PLACE &middot; RUNNER-UP',
    };
  }
  if (t === 'FINAL_ROUND_THIRD_PLACE') {
    return {
      bannerBg: '#FCE8E6',
      bannerBorder: '#EA4335',
      bannerText: '#C5221F',
      bannerLabel: '&#9733; THIRD PLACE &middot; 2ND RUNNER-UP',
    };
  }
  return {
    bannerBg: '#E6F4EA',
    bannerBorder: '#34A853',
    bannerText: '#137333',
    bannerLabel: '&#10003; CAMPUS FINALE &middot; FINALIST',
  };
}

function buildCertificateEmailHtml_(r) {
  const name = escapeHtml_(r.name);
  const teamName = escapeHtml_(r.teamName);
  const teamCode = escapeHtml_(r.teamCode);
  const certNum = escapeHtml_(r.certNumber);
  const credId = escapeHtml_(r.credentialId);
  const verifyUrl = escapeHtml_(r.verifyUrl);
  const awardLabel = escapeHtml_(getAwardLabel_(r.certType));
  const theme = getAwardTheme_(r.certType);

  const linkedInAddUrl = escapeHtml_(
    'https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME' +
      '&name=' + encodeURIComponent('TechXmas 2026 — ' + getAwardLabel_(r.certType)) +
      '&organizationName=' + encodeURIComponent('GDG on Campus, Karpagam College of Engineering') +
      '&issueYear=2026&issueMonth=12' +
      '&certUrl=' + encodeURIComponent(r.verifyUrl) +
      '&certId=' + encodeURIComponent(r.credentialId)
  );

  return (
    '<!DOCTYPE html>' +
    '<html><body style="margin:0;padding:0;background:#F0F0F0;font-family:Arial,Helvetica,sans-serif;color:#1E1E1E;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F0F0F0;padding:28px 12px;">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1.5px solid #1E1E1E;">' +
    // Top Google 4-Color Bar
    '<tr><td>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>' +
    '<td width="25%" style="height:6px;background:#4285F4;font-size:0;line-height:0;">&nbsp;</td>' +
    '<td width="25%" style="height:6px;background:#EA4335;font-size:0;line-height:0;">&nbsp;</td>' +
    '<td width="25%" style="height:6px;background:#F9AB00;font-size:0;line-height:0;">&nbsp;</td>' +
    '<td width="25%" style="height:6px;background:#34A853;font-size:0;line-height:0;">&nbsp;</td>' +
    '</tr></table>' +
    '</td></tr>' +
    // Header
    '<tr><td style="background:#FFFFFF;padding:24px 28px 18px 28px;border-bottom:1px solid #E5E7EB;">' +
    '<div style="display:inline-block;padding:4px 12px;border-radius:999px;background:#F8F9FA;border:1px solid #DADCE0;font-size:11px;letter-spacing:0.6px;text-transform:uppercase;color:#5F6368;font-weight:700;">' +
    'GDG on Campus &middot; Karpagam College of Engineering' +
    '</div>' +
    '<h1 style="margin:12px 0 4px 0;font-size:22px;line-height:1.3;color:#1E1E1E;font-weight:800;">' +
    'TechXmas <span style="color:#EA4335;">2026</span> &mdash; Campus Finale' +
    '</h1>' +
    '<div style="font-size:14px;color:#5F6368;font-weight:600;">' + awardLabel + '</div>' +
    '</td></tr>' +
    // Rank / Finalist Banner
    '<tr><td style="background:' + theme.bannerBg + ';padding:10px 28px;border-bottom:1px solid ' + theme.bannerBorder + ';font-size:12px;font-weight:700;letter-spacing:0.8px;color:' + theme.bannerText + ';">' +
    theme.bannerLabel +
    '</td></tr>' +
    // Body
    '<tr><td style="padding:24px 28px;font-size:15px;line-height:1.65;color:#1E1E1E;">' +
    '<p style="margin-top:0;">Hi <strong>' + name + '</strong>,</p>' +
    '<p>Congratulations on your performance in the <strong>TechXmas 2026 Campus Finale</strong>' +
    (teamName ? ' with Team <strong>' + teamName + '</strong> (<span style="font-family:monospace;">' + teamCode + '</span>)' : '') +
    ' held on <strong>December 25, 2026</strong> at <strong>KCE Campus</strong>.</p>' +
    '<p>Your official <strong>' + awardLabel + '</strong> is attached to this email as a high-resolution PNG.</p>' +
    // Structured Credential Ledger
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8F9FA;border:1px solid #DADCE0;border-radius:10px;margin:20px 0;">' +
    '<tr><td style="padding:16px 20px;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;line-height:1.8;color:#1E1E1E;">' +
    '<tr><td style="color:#5F6368;width:42%;">Recipient</td><td style="font-weight:700;text-align:right;">' + name + '</td></tr>' +
    '<tr><td style="color:#5F6368;">Certificate Number</td><td style="font-family:monospace;font-weight:700;text-align:right;">' + certNum + '</td></tr>' +
    '<tr><td style="color:#5F6368;">Credential ID</td><td style="font-family:monospace;font-weight:700;text-align:right;">' + credId + '</td></tr>' +
    '<tr><td style="color:#5F6368;">Event Date</td><td style="font-weight:700;text-align:right;">December 25, 2026</td></tr>' +
    '</table>' +
    '<div style="margin-top:16px;padding-top:14px;border-top:1px solid #E5E7EB;">' +
    '<a href="' + verifyUrl + '" style="display:inline-block;padding:10px 18px;background:#4285F4;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;border-radius:8px;border:1.5px solid #1E1E1E;margin-right:8px;">Verify Certificate Online</a>' +
    '<a href="' + linkedInAddUrl + '" style="display:inline-block;padding:10px 16px;background:#FFFFFF;color:#1E1E1E;text-decoration:none;font-size:13px;font-weight:700;border-radius:8px;border:1px solid #DADCE0;">Add to LinkedIn</a>' +
    '</div>' +
    '</td></tr></table>' +
    '<p style="margin-bottom:0;">Warm regards,<br/><strong>Organizers, GDG on Campus &middot; KCE</strong></p>' +
    '</td></tr>' +
    // Footer
    '<tr><td style="background:#F8F9FA;padding:14px 28px;border-top:1px solid #E5E7EB;font-size:12px;color:#5F6368;">' +
    '<span style="color:#137333;font-weight:700;">Season&rsquo;s Greetings</span> &middot; TechXmas 2026 &middot; Support: ' +
    '<a href="mailto:' + SUPPORT_EMAIL + '" style="color:#1A73E8;text-decoration:none;font-weight:600;">' + SUPPORT_EMAIL + '</a>' +
    '</td></tr>' +
    // Bottom Google 4-Color Bar
    '<tr><td>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>' +
    '<td width="25%" style="height:4px;background:#4285F4;font-size:0;line-height:0;">&nbsp;</td>' +
    '<td width="25%" style="height:4px;background:#EA4335;font-size:0;line-height:0;">&nbsp;</td>' +
    '<td width="25%" style="height:4px;background:#F9AB00;font-size:0;line-height:0;">&nbsp;</td>' +
    '<td width="25%" style="height:4px;background:#34A853;font-size:0;line-height:0;">&nbsp;</td>' +
    '</tr></table>' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>'
  );
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
