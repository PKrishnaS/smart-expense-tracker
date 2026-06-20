import { AlertTriangle, AlertCircle } from "lucide-react";
import { formatCurrency } from "../utils/helpers";

const BudgetAlert = ({ budget, currency }) => {
  if (!budget || !budget.monthlyBudget || budget.monthlyBudget <= 0) return null;

  if (budget.isExceeded) {
    const over = budget.totalSpent - budget.monthlyBudget;
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-coral-500/30 bg-coral-500/10 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-coral-500" />
        <div>
          <p className="text-sm font-semibold text-coral-600 dark:text-coral-400">
            You're over budget this month
          </p>
          <p className="mt-0.5 text-sm text-ink-600 dark:text-ink-300">
            You've spent {formatCurrency(budget.totalSpent, currency)} of your{" "}
            {formatCurrency(budget.monthlyBudget, currency)} budget — that's{" "}
            {formatCurrency(over, currency)} over.
          </p>
        </div>
      </div>
    );
  }

  if (budget.isNearLimit) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <div>
          <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
            Approaching your monthly budget
          </p>
          <p className="mt-0.5 text-sm text-ink-600 dark:text-ink-300">
            You've used {budget.percentageUsed}% of your{" "}
            {formatCurrency(budget.monthlyBudget, currency)} budget this month.
          </p>
        </div>
      </div>
    );
  }

  return null;
};

export default BudgetAlert;
