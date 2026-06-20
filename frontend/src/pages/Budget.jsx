import { useState, useEffect } from "react";
import { Wallet } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import BudgetAlert from "../components/BudgetAlert";
import api, { getErrorMessage } from "../utils/api";
import { formatCurrency } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const Budget = () => {
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const [budget, setBudget] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchBudget = async () => {
    try {
      const { data } = await api.get("/budget");
      setBudget(data.data);
      setInputValue(data.data.monthlyBudget || "");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudget();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(inputValue) < 0) {
      toast.error("Budget cannot be negative");
      return;
    }

    setSaving(true);
    try {
      await api.post("/budget", { monthlyBudget: Number(inputValue) });
      toast.success("Budget updated");
      fetchBudget();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout pageTitle="Budget">
        <div className="flex h-96 items-center justify-center">
          <Loader size="lg" />
        </div>
      </Layout>
    );
  }

  const progressPercent = Math.min(budget?.percentageUsed || 0, 100);
  const barColor = budget?.isExceeded
    ? "bg-coral-500"
    : budget?.isNearLimit
    ? "bg-amber-400"
    : "bg-ink-600 dark:bg-amber-400";

  return (
    <Layout pageTitle="Budget">
      <div className="mx-auto max-w-xl space-y-6">
        <BudgetAlert budget={budget} currency={currency} />

        <div className="card p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-700 dark:bg-amber-400">
              <Wallet className="h-5 w-5 text-white dark:text-ink-950" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-ink-900 dark:text-ink-50">
                Set Monthly Budget
              </h2>
              <p className="text-xs text-ink-400">
                Get alerted when your spending gets close
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <label className="label-text">Monthly budget amount</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="input-field num"
                placeholder="e.g. 25000"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary self-end">
              {saving ? "Saving..." : "Save Budget"}
            </button>
          </form>
        </div>

        {budget?.monthlyBudget > 0 && (
          <div className="card p-6">
            <h3 className="mb-4 font-display text-sm font-semibold text-ink-900 dark:text-ink-50">
              This Month's Progress
            </h3>

            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-ink-500 dark:text-ink-400">
                Spent: <span className="num font-semibold text-ink-900 dark:text-ink-50">{formatCurrency(budget.totalSpent, currency)}</span>
              </span>
              <span className="text-ink-500 dark:text-ink-400">
                Budget: <span className="num font-semibold text-ink-900 dark:text-ink-50">{formatCurrency(budget.monthlyBudget, currency)}</span>
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-ink-400">{budget.percentageUsed}% used</span>
              <span
                className={`font-semibold ${
                  budget.remaining < 0 ? "text-coral-500" : "text-ink-600 dark:text-ink-300"
                }`}
              >
                {budget.remaining < 0
                  ? `${formatCurrency(Math.abs(budget.remaining), currency)} over`
                  : `${formatCurrency(budget.remaining, currency)} remaining`}
              </span>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Budget;
