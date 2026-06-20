import { useState, useEffect } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../utils/api";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../utils/helpers";

const emptyForm = {
  type: "expense",
  amount: "",
  category: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
};

const TransactionModal = ({ isOpen, onClose, onSaved, editingTransaction }) => {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        type: editingTransaction.type,
        amount: editingTransaction.amount,
        category: editingTransaction.category,
        description: editingTransaction.description || "",
        date: new Date(editingTransaction.date).toISOString().slice(0, 10),
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [editingTransaction, isOpen]);

  if (!isOpen) return null;

  const categories = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const validate = () => {
    const errs = {};
    if (!form.amount || Number(form.amount) <= 0) {
      errs.amount = "Enter an amount greater than 0";
    }
    if (!form.category) {
      errs.category = "Select a category";
    }
    if (!form.date) {
      errs.date = "Select a date";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };

      if (editingTransaction) {
        await api.put(`/transactions/${editingTransaction._id}`, payload);
        toast.success("Transaction updated");
      } else {
        await api.post("/transactions", payload);
        toast.success("Transaction added");
      }
      onSaved();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/50 backdrop-blur-sm sm:items-center">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 dark:bg-ink-900 sm:rounded-3xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">
            {editingTransaction ? "Edit transaction" : "Add transaction"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink-100 p-1 dark:bg-ink-800">
            {["expense", "income"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: t, category: "" }))}
                className={`rounded-lg py-2 text-sm font-semibold capitalize transition-colors ${
                  form.type === t
                    ? t === "income"
                      ? "bg-ink-700 text-white dark:bg-amber-400 dark:text-ink-950"
                      : "bg-coral-500 text-white"
                    : "text-ink-500 dark:text-ink-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="label-text">Amount</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="input-field num"
              placeholder="0.00"
            />
            {errors.amount && <p className="mt-1 text-xs text-coral-500">{errors.amount}</p>}
          </div>

          <div>
            <label className="label-text">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="input-field"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-coral-500">{errors.category}</p>}
          </div>

          <div>
            <label className="label-text">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="input-field"
            />
            {errors.date && <p className="mt-1 text-xs text-coral-500">{errors.date}</p>}
          </div>

          <div>
            <label className="label-text">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="input-field resize-none"
              rows={2}
              placeholder="Add a note..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? "Saving..." : editingTransaction ? "Save changes" : "Add transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
