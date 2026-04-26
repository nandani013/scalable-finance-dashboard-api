import React, { useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { TrendingUp, TrendingDown, DollarSign, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTx, setNewTx] = useState({ type: 'income', amount: '', category: '', description: '' });

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryRes, txRes] = await Promise.all([
        api.get('/finance/summary'),
        api.get('/finance')
      ]);
      setSummary({
        totalIncome: summaryRes.data.data.totalIncome || 0,
        totalExpense: summaryRes.data.data.totalExpense || 0,
        balance: (summaryRes.data.data.totalIncome || 0) - (summaryRes.data.data.totalExpense || 0)
      });
      setTransactions(txRes.data.data || []);
      setErrorMsg(null);
    } catch (error) {
      console.error("Failed to fetch data", error);
      setErrorMsg(error.message || "Failed to fetch data from server");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    try {
      await api.post('/finance', {
        userId: user.id,
        type: newTx.type,
        amount: Number(newTx.amount),
        category: newTx.category,
        description: newTx.description
      });
      setShowAddModal(false);
      setNewTx({ type: 'income', amount: '', category: '', description: '' });
      fetchData(); // refresh data
    } catch (error) {
      console.error("Failed to add transaction", error);
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div>
      <Navbar />
      
      <main className="container" style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
        <div className="flex-between" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Financial Overview</h1>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Add Record
          </button>
        </div>

        {errorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid var(--danger)', textAlign: 'center' }}>
            <strong>Connection Error:</strong> {errorMsg}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading data...</div>
        ) : (
          <>
            <div className="grid-cols-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', marginBottom: '3rem' }}>
              <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '1rem', borderRadius: '12px' }}>
                  <DollarSign className="w-8 h-8" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>Total Balance</p>
                  <h3 style={{ fontSize: '2rem', fontWeight: 'bold' }}>${summary.balance.toFixed(2)}</h3>
                </div>
              </div>

              <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: '12px' }}>
                  <TrendingUp className="w-8 h-8" style={{ color: 'var(--success)' }} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>Total Income</p>
                  <h3 style={{ fontSize: '2rem', fontWeight: 'bold' }}>${summary.totalIncome.toFixed(2)}</h3>
                </div>
              </div>

              <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '12px' }}>
                  <TrendingDown className="w-8 h-8" style={{ color: 'var(--danger)' }} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>Total Expense</p>
                  <h3 style={{ fontSize: '2rem', fontWeight: 'bold' }}>${summary.totalExpense.toFixed(2)}</h3>
                </div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Recent Transactions</h2>
              
              {transactions.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No transactions found. Add one above!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {transactions.map((tx) => (
                    <div key={tx._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '8px', border: '1px solid var(--surface-border)' }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ background: tx.type === 'income' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                          {tx.type === 'income' ? <TrendingUp className="w-5 h-5" style={{ color: 'var(--success)' }} /> : <TrendingDown className="w-5 h-5" style={{ color: 'var(--danger)' }} />}
                        </div>
                        <div>
                          <p style={{ fontWeight: '600' }}>{tx.category}</p>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{tx.description}</p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 'bold', color: tx.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                          {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {new Date(tx.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', margin: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Add Record</h2>
            <form onSubmit={handleAddTransaction}>
              <div className="grid-cols-2" style={{ marginBottom: '1.5rem' }}>
                <button type="button" onClick={() => setNewTx({...newTx, type: 'income'})} className={`btn ${newTx.type === 'income' ? 'btn-primary' : ''}`} style={{ background: newTx.type !== 'income' ? 'var(--surface-color)' : '', border: newTx.type !== 'income' ? '1px solid var(--surface-border)' : '' }}>Income</button>
                <button type="button" onClick={() => setNewTx({...newTx, type: 'expense'})} className={`btn ${newTx.type === 'expense' ? 'btn-danger' : ''}`} style={{ background: newTx.type !== 'expense' ? 'var(--surface-color)' : '', border: newTx.type !== 'expense' ? '1px solid var(--surface-border)' : '', color: newTx.type !== 'expense' ? 'var(--text-primary)' : 'white' }}>Expense</button>
              </div>

              <div className="input-group">
                <label className="input-label">Amount</label>
                <input type="number" step="0.01" className="input-field" value={newTx.amount} onChange={(e) => setNewTx({...newTx, amount: e.target.value})} required />
              </div>
              <div className="input-group">
                <label className="input-label">Category</label>
                <input type="text" className="input-field" placeholder="e.g. Salary, Groceries" value={newTx.category} onChange={(e) => setNewTx({...newTx, category: e.target.value})} required />
              </div>
              <div className="input-group">
                <label className="input-label">Description (Optional)</label>
                <input type="text" className="input-field" value={newTx.description} onChange={(e) => setNewTx({...newTx, description: e.target.value})} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }} onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
