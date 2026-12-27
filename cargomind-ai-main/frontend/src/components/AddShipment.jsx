import { useState } from 'react';

const FIELDS = [
  { name: 'tracking_number', label: 'Tracking number (e.g. SHP-4001)' },
  { name: 'content_type', label: 'Cargo type' },
  { name: 'origin', label: 'Origin' },
  { name: 'destination', label: 'Destination' },
];

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.name, '']));

export default function AddShipment({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
      clean.tracking_number = clean.tracking_number.toUpperCase();
      await onAdd(clean);
    } catch (err) {
      setError(err instanceof TypeError ? 'Cannot reach the backend. Check that it is running.' : err.message);
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="w-full mb-4 py-2 rounded-xl border border-primary/30 text-primary text-xs font-bold hover:bg-primary/10">
        + Add shipment
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mb-4 space-y-2">
      {FIELDS.map((field) => (
        <input
          key={field.name}
          required
          aria-label={field.label}
          placeholder={field.label}
          value={values[field.name]}
          onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-primary/50"
        />
      ))}
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="flex-1 py-2 rounded-lg bg-primary text-white text-xs font-bold disabled:opacity-40">
          {busy ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={() => { setOpen(false); setError(''); }} className="px-3 py-2 rounded-lg border border-white/10 text-xs text-textMuted">
          Cancel
        </button>
      </div>
    </form>
  );
}
