
import { useState, useEffect } from "react";
import {
  Wallet, TrendingUp, TrendingDown, Plus, Trash2,
  Search, X, LayoutDashboard, ArrowUpRight, ArrowDownRight,
  ShoppingBag, Car, Home, Heart, Briefcase, Utensils,
  MoreHorizontal
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip
} from "recharts";
import "./App.css";

const categories = [
  "Food", "Shopping", "Transport", "Bills",
  "Health", "Salary", "Other"
];

const categoryColors = {
  Food: "#a78bfa",
  Shopping: "#f472b6",
  Transport: "#38bdf8",
  Bills: "#fbbf24",
  Health: "#34d399",
  Salary: "#818cf8",
  Other: "#94a3b8"
};

const categoryIcons = {
  Food: Utensils,
  Shopping: ShoppingBag,
  Transport: Car,
  Bills: Home,
  Health: Heart,
  Salary: Briefcase,
  Other: MoreHorizontal
};

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("spendwise-transactions") || "[]");
    } catch {
      return [];
    }
  });

  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState("expense");

  useEffect(() => {
    localStorage.setItem("spendwise-transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses;

  const formatMoney = value =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || t.type === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const chartData = categories
    .map(cat => ({
      name: cat,
      value: transactions
        .filter(t => t.category === cat && t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0)
    }))
    .filter(item => item.value > 0);

  const addTransaction = e => {
    e.preventDefault();

    if (!title.trim() || !amount || Number(amount) <= 0) return;

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      category,
      amount: Number(amount),
      type,
      date: new Date().toISOString().split("T")[0]
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setTitle("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setShowModal(false);
  };

  const deleteTransaction = id => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={22} /></div>
          <h2>SpendWise</h2>
        </div>

        <div className="nav-label">MENU</div>
        <div className="nav-item active">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">R</div>
          <div>
            <strong>My Account</strong>
            <p>Personal Wallet</p>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="greeting">Welcome back 👋</p>
            <h1>Dashboard</h1>
          </div>
          <button className="add-btn" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Add Transaction
          </button>
        </header>

        <section className="stats-grid">
          <div className="stat-card balance-card">
            <div className="stat-top">
              <span>Total Balance</span>
              <div className="stat-icon"><Wallet size={20} /></div>
            </div>
            <h2>{formatMoney(balance)}</h2>
            <p>Your available balance</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Income</span>
              <div className="stat-icon income-icon"><TrendingUp size={20} /></div>
            </div>
            <h2>{formatMoney(income)}</h2>
            <p className="positive"><ArrowUpRight size={15} /> Money received</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Expenses</span>
              <div className="stat-icon expense-icon"><TrendingDown size={20} /></div>
            </div>
            <h2>{formatMoney(expenses)}</h2>
            <p className="negative"><ArrowDownRight size={15} /> Money spent</p>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Track your latest activity</p>
              </div>
            </div>

            <div className="transaction-tools">
              <div className="search-box">
                <Search size={17} />
                <input
                  placeholder="Search transactions..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select value={filter} onChange={e => setFilter(e.target.value)}>
                <option>All</option>
                <option>Income</option>
                <option>Expense</option>
              </select>
            </div>

            <div className="transaction-list">
              {filteredTransactions.length === 0 ? (
                <div className="empty-state">
                  <Wallet size={35} />
                  <h3>No transactions yet</h3>
                  <p>Add your first transaction to get started.</p>
                  <button onClick={() => setShowModal(true)}>
                    Add Transaction
                  </button>
                </div>
              ) : (
                filteredTransactions.map(t => {
                  const Icon = categoryIcons[t.category] || MoreHorizontal;

                  return (
                    <div className="transaction-row" key={t.id}>
                      <div
                        className="transaction-icon"
                        style={{ color: categoryColors[t.category] }}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="transaction-info">
                        <strong>{t.title}</strong>
                        <p>{t.category} · {t.date}</p>
                      </div>

                      <div className={`transaction-amount ${t.type}`}>
                        {t.type === "income" ? "+" : "-"}
                        {formatMoney(t.amount)}
                      </div>

                      <button
                        className="delete-btn"
                        onClick={() => deleteTransaction(t.id)}
                        title="Delete transaction"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Expense Breakdown</h3>
                <p>Where your money goes</p>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className="chart-empty">
                <div className="empty-chart-icon">
                  <TrendingDown size={28} />
                </div>
                <h3>No expenses yet</h3>
                <p>Your expense breakdown will appear here.</p>
              </div>
            ) : (
              <>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={4}
                      >
                        {chartData.map(entry => (
                          <Cell
                            key={entry.name}
                            fill={categoryColors[entry.name]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={value => formatMoney(Number(value))}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="legend">
                  {chartData.map(item => (
                    <div className="legend-item" key={item.name}>
                      <span
                        className="legend-dot"
                        style={{ background: categoryColors[item.name] }}
                      />
                      <span>{item.name}</span>
                      <strong>{formatMoney(item.value)}</strong>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <footer className="footer">
          <p>SpendWise © 2026 · Manage your money wisely.</p>
        </footer>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Add Transaction</h2>
                <p>Enter your transaction details</p>
              </div>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addTransaction}>
              <label>Transaction Type</label>

              <div className="type-toggle">
                <button
                  type="button"
                  className={type === "expense" ? "selected expense-selected" : ""}
                  onClick={() => setType("expense")}
                >
                  <TrendingDown size={17} /> Expense
                </button>

                <button
                  type="button"
                  className={type === "income" ? "selected income-selected" : ""}
                  onClick={() => setType("income")}
                >
                  <TrendingUp size={17} /> Income
                </button>
              </div>

              <label>Title</label>
              <input
                required
                placeholder="e.g. Grocery shopping"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />

              <label>Amount (₹)</label>
              <input
                required
                type="number"
                min="1"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />

              <label>Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <button className="submit-btn" type="submit">
                Save Transaction
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
