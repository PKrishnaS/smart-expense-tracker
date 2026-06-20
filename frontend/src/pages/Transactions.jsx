import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import TransactionModal from "../components/TransactionModal";
import ConfirmDialog from "../components/ConfirmDialog";
import api, { getErrorMessage } from "../utils/api";
import { formatCurrency, formatDate } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const Transactions = () => {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterType !== "all" ? { type: filterType } : {};
      const { data } = await api.get("/transactions", { params });
      setTransactions(data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleEdit = (txn) => {
    setEditingTransaction(txn);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingTransaction(null);
    setModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/transactions/${deleteTarget._id}`);
      toast.success("Transaction deleted");
      setTransactions((prev) => prev.filter((t) => t._id !== deleteTarget._id));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <Layout pageTitle="Transactions">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 rounded-xl bg-ink-100 p-1 dark:bg-ink-800">
            {["all", "income", "expense"].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
                  filterType === t
                    ? "bg-white text-ink-900 shadow-soft dark:bg-ink-700 dark:text-ink-50"
                    : "text-ink-500 dark:text-ink-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button onClick={handleAddNew} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader size="lg" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <p className="text-sm font-medium text-ink-600 dark:text-ink-300">
                No transactions yet
              </p>
              <p className="mt-1 text-sm text-ink-400">
                Add your first income or expense to get started
              </p>
            </div>
          ) : (
            <div className="divide-y divide-ink-100 dark:divide-ink-800">
              {transactions.map((txn) => (
                <div
                  key={txn._id}
                  className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-ink-50 dark:hover:bg-ink-800/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {txn.type === "income" ? (
                      <ArrowUpCircle className="h-9 w-9 shrink-0 text-ink-600 dark:text-amber-400" />
                    ) : (
                      <ArrowDownCircle className="h-9 w-9 shrink-0 text-coral-500" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-900 dark:text-ink-50">
                        {txn.category}
                      </p>
                      <p className="truncate text-xs text-ink-400">
                        {txn.description || "No description"} · {formatDate(txn.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`num text-sm font-semibold ${
                        txn.type === "income"
                          ? "text-ink-700 dark:text-amber-400"
                          : "text-coral-500"
                      }`}
                    >
                      {txn.type === "income" ? "+" : "-"}
                      {formatCurrency(txn.amount, currency)}
                    </span>
                    <button
                      onClick={() => handleEdit(txn)}
                      className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-700 dark:hover:text-ink-100"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(txn)}
                      className="rounded-lg p-1.5 text-ink-400 hover:bg-coral-500/10 hover:text-coral-500"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchTransactions}
        editingTransaction={editingTransaction}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete transaction?"
        message={`This will permanently remove this ${deleteTarget?.type} of ${formatCurrency(
          deleteTarget?.amount,
          currency
        )}.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
};

export default Transactions;
