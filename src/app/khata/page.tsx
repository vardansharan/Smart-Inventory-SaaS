"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Customer = {
  id: string;
  name: string;
  phone: string;
};

type Transaction = {
  id: string;
  customer_id: string;
  amount: number;
  type: "credit" | "payment";
  note: string;
  created_at: string;
};

export default function KhataPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"credit" | "payment">("credit");
  const [note, setNote] = useState("");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data: customersData } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });

    const { data: transactionsData } = await supabase
      .from("khata_transactions")
      .select("*")
      .order("created_at", { ascending: false });

    setCustomers(customersData || []);
    setTransactions(transactionsData || []);
  }

  async function addCustomer() {
    if (!newCustomerName) return alert("Name required");

    setLoading(true);

    const { error } = await supabase.from("customers").insert([
      {
        name: newCustomerName,
        phone: newCustomerPhone,
      },
    ]);

    if (error) alert(error.message);

    setNewCustomerName("");
    setNewCustomerPhone("");
    setLoading(false);
    fetchData();
  }

  async function addTransaction() {
    if (!selectedCustomer || !amount)
      return alert("Select customer & enter amount");

    setLoading(true);

    const { error } = await supabase.from("khata_transactions").insert([
      {
        customer_id: selectedCustomer,
        amount: Number(amount),
        type,
        note,
      },
    ]);

    if (error) alert(error.message);

    setAmount("");
    setNote("");
    setLoading(false);
    fetchData();
  }

  function calculateBalance(customerId: string) {
    const customerTxns = transactions.filter(
      (t) => t.customer_id === customerId
    );

    return customerTxns.reduce((total, txn) => {
      return txn.type === "credit"
        ? total + txn.amount
        : total - txn.amount;
    }, 0);
  }

  return (
    <div className="p-6 max-w-4xl mx-auto text-white">
      <h1 className="text-2xl font-bold mb-6">Digital Khata</h1>

      {/* Add Customer */}
      <div className="bg-gray-800 p-4 rounded-lg mb-6">
        <h2 className="font-semibold mb-3">Add Customer</h2>
        <input
          className="w-full mb-2 p-2 rounded text-black"
          placeholder="Customer Name"
          value={newCustomerName}
          onChange={(e) => setNewCustomerName(e.target.value)}
        />
        <input
          className="w-full mb-2 p-2 rounded text-black"
          placeholder="Phone"
          value={newCustomerPhone}
          onChange={(e) => setNewCustomerPhone(e.target.value)}
        />
        <button
          onClick={addCustomer}
          className="bg-blue-600 px-4 py-2 rounded"
        >
          {loading ? "Adding..." : "Add Customer"}
        </button>
      </div>

      {/* Add Transaction */}
      <div className="bg-gray-800 p-4 rounded-lg mb-6">
        <h2 className="font-semibold mb-3">Add Transaction</h2>

        <select
          className="w-full mb-2 p-2 rounded text-black"
          value={selectedCustomer}
          onChange={(e) => setSelectedCustomer(e.target.value)}
        >
          <option value="">Select Customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          className="w-full mb-2 p-2 rounded text-black"
          placeholder="Amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select
          className="w-full mb-2 p-2 rounded text-black"
          value={type}
          onChange={(e) => setType(e.target.value as any)}
        >
          <option value="credit">Credit (Customer Owes)</option>
          <option value="payment">Payment (Customer Paid)</option>
        </select>

        <input
          className="w-full mb-2 p-2 rounded text-black"
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button
          onClick={addTransaction}
          className="bg-green-600 px-4 py-2 rounded"
        >
          {loading ? "Saving..." : "Add Transaction"}
        </button>
      </div>

      {/* Customer List */}
      <div className="space-y-4">
        {customers.map((customer) => {
          const balance = calculateBalance(customer.id);

          return (
            <div
              key={customer.id}
              className="bg-gray-900 p-4 rounded-lg"
            >
              <div className="flex justify-between">
                <div>
                  <h3 className="font-bold">{customer.name}</h3>
                  <p className="text-sm text-gray-400">
                    {customer.phone}
                  </p>
                </div>

                <div
                  className={`font-bold ${
                    balance > 0
                      ? "text-red-400"
                      : balance < 0
                      ? "text-blue-400"
                      : "text-green-400"
                  }`}
                >
                  ₹ {balance}
                </div>
              </div>

              <div className="mt-3 text-sm">
                {transactions
                  .filter((t) => t.customer_id === customer.id)
                  .map((txn) => (
                    <div
                      key={txn.id}
                      className="flex justify-between border-b border-gray-700 py-1"
                    >
                      <span>
                        {txn.type === "credit" ? "Credit" : "Payment"}
                      </span>
                      <span>₹ {txn.amount}</span>
                    </div>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}