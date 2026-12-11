import React, { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis,
  Tooltip, PieChart, Pie, Cell
} from "recharts";
import "./App.css";

function App() {
  const [status, setStatus] = useState("All");

  const sales = [
    { month: "Jan", revenue: 4000 },
    { month: "Feb", revenue: 6000 },
    { month: "Mar", revenue: 5000 },
    { month: "Apr", revenue: 8000 },
    { month: "May", revenue: 7000 }
  ];

  const orders = [
    { id: 101, customer: "Rahul", amount: 2500, status: "Completed" },
    { id: 102, customer: "Amit", amount: 1500, status: "Pending" },
    { id: 103, customer: "Priya", amount: 3000, status: "Processing" },
    { id: 104, customer: "Riya", amount: 2000, status: "Cancelled" }
  ];

  const pieData = [
    { name: "Completed", value: 40 },
    { name: "Processing", value: 25 },
    { name: "Pending", value: 20 },
    { name: "Cancelled", value: 15 }
  ];

  const filtered = orders.filter(o =>
    status === "All" || o.status === status
  );

  return (
    <div className="dashboard">
      <h1>Order Management Dashboard</h1>

      <div className="cards">
        <div className="card">
          <h3>Revenue</h3>
          <h2>₹25,000</h2>
        </div>
        <div className="card">
          <h3>Sales</h3>
          <h2>500</h2>
        </div>
        <div className="card">
          <h3>Orders</h3>
          <h2>120</h2>
        </div>
        <div className="card">
          <h3>Customers</h3>
          <h2>85</h2>
        </div>
      </div>

      <div className="charts">
        <div className="chart">
          <h2>Revenue Trend</h2>
          <LineChart width={350} height={250} data={sales}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="revenue"
              stroke="#2563eb" />
          </LineChart>
        </div>

        <div className="chart">
          <h2>Order Status</h2>
          <PieChart width={300} height={250}>
            <Pie data={pieData} dataKey="value"
              nameKey="name" outerRadius={90} label>
              {pieData.map((item, i) =>
                <Cell key={i} />
              )}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>
      </div>

      <h2>Recent Orders</h2>

      <select value={status}
        onChange={e => setStatus(e.target.value)}>
        <option>All</option>
        <option>Completed</option>
        <option>Processing</option>
        <option>Pending</option>
        <option>Cancelled</option>
      </select>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(order => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{order.customer}</td>
              <td>₹{order.amount}</td>
              <td>{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;