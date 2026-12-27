import { useEffect, useState } from 'react';
import { aiService } from '../services/api';

const RISK_STYLES = {
  HIGH: 'bg-danger/10 border-danger/30 text-danger',
  MEDIUM: 'bg-warning/10 border-warning/30 text-warning',
  LOW: 'bg-success/10 border-success/30 text-success',
};

const UNREACHABLE = 'Cannot reach the backend. Check that it is running.';

const VERDICTS = {
  no_change: 'No change seen',
  possible_tampering: 'Possible tampering',
  cannot_tell: 'Cannot tell from these photos',
};

const messageFor = (error) => (error instanceof TypeError ? UNREACHABLE : error.message);

function PhotoInput({ label, onChange }) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-bold uppercase tracking-widest text-textMuted">{label}</span>
      <input
        type="file"
        accept="image/jpeg,image/png"
        onChange={(e) => onChange(e.target.files[0] || null)}
        className="block w-full text-xs text-textMuted rounded-xl border border-white/10 bg-black/40 p-2 file:mr-3 file:rounded-lg file:border-0 file:bg-primary/20 file:px-3 file:py-1.5 file:text-primary"
      />
    </label>
  );
}

export default function SealInspection({ trackingNumber, canEdit }) {
  const [original, setOriginal] = useState(null);
  const [current, setCurrent] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiReview, setAiReview] = useState(false);

  useEffect(() => {
    let cancelled = false;
    aiService.getSealInspection(trackingNumber)
      // Never replace a newer result with the saved one if this load is slow
      .then((saved) => { if (!cancelled && saved) setResult((now) => now ?? saved); })
      .catch((e) => { if (!cancelled) setError(messageFor(e)); });
    return () => { cancelled = true; };
  }, [trackingNumber]);

  const compare = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      setResult(await aiService.createSealInspection(trackingNumber, original, current, aiReview));
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="glass-panel p-4 sm:p-8 rounded-3xl space-y-6">
      <div>
        <h3 className="text-xl font-bold">Seal Inspection: {trackingNumber}</h3>
        <p className="text-xs text-textMuted mt-1">
          {canEdit
            ? 'Upload two photos of the same seal, taken from about the same angle and in similar light.'
            : 'The latest saved inspection is shown below. Your role cannot run new ones.'}
        </p>
      </div>

      {canEdit && <form onSubmit={compare} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_auto] gap-4 items-end">
        <PhotoInput label="At origin" onChange={setOriginal} />
        <PhotoInput label="On arrival" onChange={setCurrent} />
        <button
          type="submit"
          disabled={!original || !current || busy}
          className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/80 disabled:opacity-40 text-white font-bold text-sm"
        >
          {busy ? 'Comparing...' : 'Compare'}
        </button>
        <label className="lg:col-span-3 flex items-center gap-2 text-xs text-textMuted">
          <input type="checkbox" checked={aiReview} onChange={(e) => setAiReview(e.target.checked)} />
          Also get an AI review (sends both photos to Anthropic and costs money)
        </label>
      </form>}

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 border-t border-white/5">
          <img
            src={`data:image/jpeg;base64,${result.highlighted_image_base64}`}
            alt="Arrival photo with changed areas boxed in red"
            className="w-full rounded-xl border border-white/10"
          />
          <div className="space-y-4">
            <span className={`inline-block px-4 py-1.5 rounded-full border text-xs font-bold ${RISK_STYLES[result.risk_level]}`}>
              {result.risk_level} RISK
            </span>
            <p className="text-3xl font-black">{result.similarity_score}% <span className="text-xs text-textMuted uppercase">similarity</span></p>
            <p className="text-sm text-textMuted leading-relaxed">{result.ai_explanation}</p>
            <p className="text-[10px] text-textMuted">Saved {new Date(/(Z|[+-]\d\d:\d\d)$/.test(result.created_at) ? result.created_at : `${result.created_at}Z`).toLocaleString()}</p>
            <p className="font-mono text-[10px] text-primary break-all">SHA-256: {result.report_hash}</p>
            {result.ai_review_error && <p role="alert" className="text-sm text-warning">No AI review: {result.ai_review_error}</p>}
            {result.ai_review && (
              <div className="pt-4 border-t border-white/5 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-widest text-textMuted">AI review (may be wrong, check in person)</h4>
                <p className="font-bold">{VERDICTS[result.ai_review.verdict]}</p>
                <p className="text-sm text-textMuted">{result.ai_review.summary}</p>
                <ul className="list-disc pl-5 text-sm text-textMuted">
                  {result.ai_review.differences.map((d, i) => <li key={i}>{d}</li>)}
                </ul>
                <p className="text-[10px] text-textMuted">Model: {result.ai_review.model}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
