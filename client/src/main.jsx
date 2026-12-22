import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, post } from './api';
import { Icon, HeroArtwork, categoryIcon } from './components/Icons';
import { ActionDialog } from './components/ActionDialog';
import './styles.css';

const categories = ['Audio', 'Camera', 'Computing', 'Accessories', 'Other'];
const formatDate = value => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));

function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('inventory');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');
  const [returning, setReturning] = useState('');
  async function load() {
    setLoading(true);
    setError('');
    try { setItems(await api('/items')); }
    catch (err) { setError(err.message || 'Unable to load inventory.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const loans = useMemo(() => items.flatMap(item => item.loans.map(loan => ({ ...loan, item })))
    .sort((a, b) => new Date(b.borrowedAt) - new Date(a.borrowedAt)), [items]);
  const activeLoans = loans.filter(loan => !loan.returnedAt);
  const total = items.reduce((sum, item) => sum + item.total, 0);
  const available = items.reduce((sum, item) => sum + item.available, 0);
  const filteredItems = items.filter(item =>
    (category === 'All categories' || item.category === category) &&
    `${item.name} ${item.location} ${item.category}`.toLowerCase().includes(search.toLowerCase().trim()));
  const filteredLoans = loans.filter(loan => `${loan.item.name} ${loan.borrower}`.toLowerCase().includes(search.toLowerCase().trim()));

  function navigate(next) {
    setView(next); setSearch(''); setCategory('All categories'); setError('');
  }
  async function save(data) {
    const result = dialog.mode === 'add' ? await post('/items', data) : await post(`/items/${dialog.item._id}/loans`, data);
    setItems(current => current.some(item => item._id === result._id)
      ? current.map(item => item._id === result._id ? result : item) : [result, ...current]);
    setNotice(dialog.mode === 'add' ? 'Equipment added to inventory.' : 'Loan recorded successfully.');
    setDialog(null);
  }
  async function returnItem(loan) {
    setReturning(loan._id); setError('');
    try {
      const result = await post(`/items/${loan.item._id}/loans/${loan._id}/return`);
      setItems(current => current.map(item => item._id === result._id ? result : item));
      setNotice('Return recorded. Stock is available again.');
    } catch (err) { setError(err.message); }
    finally { setReturning(''); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="box" size={25}/></span><span>BorrowBoard</span></div>
      <div className="side-label">WORKSPACE</div>
      <nav aria-label="Workspace navigation">
        <button className={view === 'inventory' ? 'nav-link selected' : 'nav-link'} onClick={() => navigate('inventory')}><Icon name="grid"/>Inventory</button>
        <button className={view === 'loans' ? 'nav-link selected' : 'nav-link'} onClick={() => navigate('loans')}><Icon name="activity"/>Loan activity <span className="nav-count">{activeLoans.length}</span></button>
      </nav>
      <div className="side-bottom"><span className="workspace-icon"><Icon name="layers" size={21}/></span><div><strong>Studio workspace</strong><small>Shared equipment</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="crumb-sep">/</span><strong>{view === 'inventory' ? 'Inventory' : 'Loan activity'}</strong></div>
        <span className="workspace-pill"><span className="live-dot"/> Studio workspace</span></header>
      <div className="content">
        {view === 'inventory' ? <>
          <section className="hero">
            <div className="hero-copy"><div className="hero-label"><span/> EQUIPMENT LEDGER</div>
              <h1>Equipment workspace</h1>
              <p>Track shared gear, manage loans, and keep your team in sync.</p>
            </div><HeroArtwork/>
          </section>
          <section className="metrics" aria-label="Inventory summary">
            <Metric icon="layers" tone="teal" label="Total units" value={total} detail="Across all equipment"/>
            <Metric icon="check" tone="green" label="Available" value={available} detail="Ready to borrow"/>
            <Metric icon="loan" tone="amber" label="On loan" value={total - available} detail="Currently checked out"/>
          </section>
        </> : <section className="page-intro"><div className="eyebrow">WORKSPACE LEDGER</div><h1>Loan activity</h1><p>Review checkouts and record returned equipment.</p></section>}
        <section className="panel">
          <div className="panel-heading"><div><div className="eyebrow">{view === 'inventory' ? 'EQUIPMENT REGISTER' : 'CHECKOUT HISTORY'}</div>
            <h2>{view === 'inventory' ? 'Inventory' : 'Loans' } <span className="count-badge">{view === 'inventory' ? items.length : loans.length}</span></h2></div>
            {view === 'inventory' && <button className="primary" onClick={() => setDialog({ mode: 'add' })}><Icon name="plus" size={18}/> Add equipment</button>}
          </div>
          <div className="filters">
            <div className="search"><Icon name="search" size={19}/><input aria-label={view === 'inventory' ? 'Search equipment' : 'Search loans'} placeholder={view === 'inventory' ? 'Search equipment or location…' : 'Search equipment or borrower…'} value={search} onChange={e => setSearch(e.target.value)}/></div>
            {view === 'inventory' && <div className="select-wrap"><select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}><option>All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select><Icon name="down" size={16}/></div>}
          </div>
          {error && <div className="error-banner" role="alert">{error} <button onClick={load}>Reload</button></div>}
          {loading ? <div className="empty">Loading workspace…</div> : view === 'inventory' ?
            <div className="table-scroll"><table><thead><tr><th>Equipment</th><th>Location</th><th>Availability</th><th><span className="sr-only">Action</span></th></tr></thead>
              <tbody>{filteredItems.map(item => <tr key={item._id}>
                <td><div className="item-cell"><span className={`item-icon ${item.category.toLowerCase()}`}><Icon name={categoryIcon[item.category]} size={23}/></span><div><strong>{item.name}</strong><small>{item.category}</small></div></div></td>
                <td><span className="location">{item.location}</span></td>
                <td><span className={`stock ${item.available ? '' : 'out'}`}><i/>{item.available} of {item.total} available</span></td>
                <td className="action-cell"><button className="secondary compact" disabled={!item.available} onClick={() => setDialog({ mode: 'borrow', item })}>Lend</button></td>
              </tr>)}</tbody></table>{!filteredItems.length && <div className="empty">No equipment found. Add equipment or change your filters.</div>}</div> :
            <div className="table-scroll"><table><thead><tr><th>Equipment / borrower</th><th>Due date</th><th>Status</th><th><span className="sr-only">Action</span></th></tr></thead>
              <tbody>{filteredLoans.map(loan => <tr key={loan._id}><td><div className="item-cell"><span className="item-icon"><Icon name="loan" size={22}/></span><div><strong>{loan.item.name}</strong><small>{loan.borrower} · {loan.quantity} unit{loan.quantity !== 1 ? 's' : ''}</small></div></div></td>
                <td>{formatDate(loan.dueAt)}</td><td><span className={`stock ${loan.returnedAt ? 'returned' : ''}`}><i/>{loan.returnedAt ? 'Returned' : 'On loan'}</span></td>
                <td className="action-cell">{!loan.returnedAt && <button className="secondary compact" disabled={returning === loan._id} onClick={() => returnItem(loan)}><Icon name="return" size={15}/> Return</button>}</td>
              </tr>)}</tbody></table>{!filteredLoans.length && <div className="empty">No loans found. Loans appear here after equipment is lent.</div>}</div>}
        </section>
        <footer>BorrowBoard <span>·</span> Shared equipment ledger</footer>
      </div>
    </main>
    {dialog && <ActionDialog mode={dialog.mode} item={dialog.item} onClose={() => setDialog(null)} onSubmit={save}/>}
    {notice && <div className="toast" role="status"><Icon name="check" size={19}/>{notice}</div>}
  </div>;
}
function Metric({ icon, tone, label, value, detail }) {
  return <div className="metric"><span className={`metric-icon ${tone}`}><Icon name={icon} size={23}/></span>
    <div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></div></div>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
