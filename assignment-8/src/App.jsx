import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import "./App.css";

function App() {
  const [items, setItems] = useState(
    JSON.parse(localStorage.getItem("items")) || []
  );
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  const addExpense = () => {
    if (!name || !amount) return;
    const updated = [...items, {
      name, amount: Number(amount), category
    }];
    setItems(updated);
    localStorage.setItem("items", JSON.stringify(updated));
    setName("");
    setAmount("");
  };

  const deleteExpense = (index) => {
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
    localStorage.setItem("items", JSON.stringify(updated));
  };

  const total = items.reduce((sum, item) => sum + item.amount, 0);

  const chartData = ["Food", "Travel", "Shopping", "Other"].map(c => ({
    name: c,
    value: items.filter(i => i.category === c)
      .reduce((s, i) => s + i.amount, 0)
  }));

  return (
    <div className="app">
      <h1>Expense Tracker</h1>
      <h2>Total Expense: ₹{total}</h2>

      <div className="form">
        <input placeholder="Expense Name" value={name}
          onChange={e => setName(e.target.value)} />

        <input type="number" placeholder="Amount" value={amount}
          onChange={e => setAmount(e.target.value)} />

        <select value={category}
          onChange={e => setCategory(e.target.value)}>
          <option>Food</option>
          <option>Travel</option>
          <option>Shopping</option>
          <option>Other</option>
        </select>

        <button onClick={addExpense}>Add Expense</button>
      </div>

      <h2>Expense List</h2>
      {items.map((item, i) => (
        <div className="item" key={i}>
          {item.name} - ₹{item.amount} ({item.category})
          <button onClick={() => deleteExpense(i)}>Delete</button>
        </div>
      ))}

      <h2>Category Summary</h2>
      <PieChart width={300} height={250}>
        <Pie data={chartData} dataKey="value" nameKey="name"
          outerRadius={90} label>
          {chartData.map((entry, i) =>
            <Cell key={i} />
          )}
        </Pie>
        <Tooltip />
      </PieChart>
    </div>
  );
}

export default App;