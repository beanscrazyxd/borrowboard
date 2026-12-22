import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

const categories = ['Audio', 'Camera', 'Computing', 'Accessories', 'Other'];
export function ActionDialog({ mode, item, onClose, onSubmit }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (mode === 'add') data.total = Number(data.total);
    else data.quantity = Number(data.quantity);
    setBusy(true);
    setError('');
    try { await onSubmit(data); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 7);
  const dateValue = tomorrow.toISOString().slice(0, 10);
  return <dialog ref={dialog} onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }}>
    <form onSubmit={submit}>
      <div className="dialog-head"><div><span className="eyebrow">BORROWBOARD</span><h2>{mode === 'add' ? 'Add equipment' : 'Lend equipment'}</h2></div>
      <button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><Icon name="close"/></button></div>
      {mode === 'add' ? <>
        <label>Equipment name<input name="name" required maxLength="100" placeholder="e.g. Canon EOS R6" autoFocus /></label>
        <label>Category<select name="category">{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Storage location<input name="location" required maxLength="80" placeholder="e.g. Studio A" /></label>
        <label>Total units<input name="total" type="number" min="1" max="1000" defaultValue="1" required /></label>
      </> : <>
        <p className="dialog-sub">{item.name} · {item.available} units available</p>
        <label>Borrower name<input name="borrower" required maxLength="80" placeholder="Enter a name" autoFocus /></label>
        <label>Quantity<input name="quantity" type="number" min="1" max={item.available} defaultValue="1" required /></label>
        <label>Due date<input name="dueAt" type="date" min={new Date().toISOString().slice(0, 10)} defaultValue={dateValue} required /></label>
      </>}
      {error && <p role="alert" className="error-text">{error}</p>}
      <div className="dialog-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : mode === 'add' ? 'Add equipment' : 'Confirm loan'}</button></div>
    </form>
  </dialog>;
}
