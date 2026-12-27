// Builds a self-contained HTML report that can be opened offline or printed to PDF
const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const reviewSection = (review) => {
  if (!review) return '';
  return `<h3>AI review (${escape(review.model)}, may be wrong)</h3>
    <p><strong>${escape(review.verdict.replaceAll('_', ' '))}</strong>: ${escape(review.summary)}</p>
    <ul>${review.differences.map((d) => `<li>${escape(d)}</li>`).join('')}</ul>`;
};

const inspectionSection = (inspection, unavailable) => {
  if (unavailable) return '<p>The saved inspection could not be loaded, so it is not included.</p>';
  if (!inspection) return '<p>No seal inspection has been run for this shipment.</p>';
  return `
    <p><strong>${escape(inspection.risk_level)} risk</strong>, ${escape(inspection.similarity_score)}% similarity</p>
    <p>${escape(inspection.ai_explanation)}</p>
    <img alt="Arrival photo with changed areas boxed" src="data:image/jpeg;base64,${escape(inspection.highlighted_image_base64)}">
    <p class="small">Inspection saved (UTC): ${escape(inspection.created_at)}<br>SHA-256: ${escape(inspection.report_hash)}</p>
    ${reviewSection(inspection.ai_review)}`;
};

const sampleSection = (shipment) => {
  if (!shipment.forensicFindings) return '';
  const items = shipment.forensicFindings
    .map((f) => `<li><strong>${escape(f.title)}: ${escape(f.result)}</strong><br>${escape(f.detail)}</li>`)
    .join('');
  return `<h2>Sample findings (demo data, not measured)</h2><p>${escape(shipment.reasoning)}</p><ul>${items}</ul>`;
};

export function downloadDossier(shipment, inspection, unavailable) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Forensic dossier ${escape(shipment.id)}</title>
<style>body{font:14px/1.5 sans-serif;max-width:720px;margin:32px auto;padding:0 16px;color:#111}img{max-width:100%}.small{font-size:11px;word-break:break-all;color:#555}</style>
</head><body>
<h1>Forensic dossier: ${escape(shipment.id)}</h1>
<p>${escape(shipment.type)}, ${escape(shipment.origin)} to ${escape(shipment.destination)}</p>
<p class="small">Exported ${escape(new Date().toISOString())}</p>
<h2>Seal inspection</h2>
${inspectionSection(inspection, unavailable)}
${sampleSection(shipment)}
</body></html>`;

  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `dossier-${shipment.id}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
