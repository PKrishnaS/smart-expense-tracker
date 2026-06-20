import { useState, useEffect } from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import BudgetAlert from "../components/BudgetAlert";
import Loader from "../components/Loader";
import api, { getErrorMessage } from "../utils/api";
import { formatCurrency, CATEGORY_COLORS } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Dashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, budgetRes] = await Promise.all([
          api.get("/transactions/summary"),
          api.get("/budget"),
        ]);
        setSummary(summaryRes.data.data);
        setBudget(budgetRes.data.data);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout pageTitle="Dashboard">
        <div className="flex h-96 items-center justify-center">
          <Loader size="lg" />
        </div>
      </Layout>
    );
  }

  const currency = user?.currency || "INR";
  const categoryEntries = Object.entries(summary?.categoryBreakdown || {});
  const tickColor = isDark ? "#94b8af" : "#65938a";
  const gridColor = isDark ? "rgba(255,255,255,0.05)" : "rgba(20,37,35,0.06)";

  const pieData = {
    labels: categoryEntries.map(([cat]) => cat),
    datasets: [
      {
        data: categoryEntries.map(([, amt]) => amt),
        backgroundColor: CATEGORY_COLORS,
        borderWidth: 0,
      },
    ],
  };

  const barData = {
    labels: summary?.monthlyTrend.map((m) => m.month) || [],
    datasets: [
      {
        label: "Income",
        data: summary?.monthlyTrend.map((m) => m.income) || [],
        backgroundColor: "#46766d",
        borderRadius: 6,
      },
      {
        label: "Expense",
        data: summary?.monthlyTrend.map((m) => m.expense) || [],
        backgroundColor: "#e8493e",
        borderRadius: 6,
      },
    ],
  };

  return (
    <Layout pageTitle="Dashboard">
      <div className="space-y-6">
        <BudgetAlert budget={budget} currency={currency} />

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Balance"
            value={formatCurrency(summary?.balance, currency)}
            icon={Wallet}
            tone="default"
          />
          <StatCard
            label="Monthly Income"
            value={formatCurrency(summary?.monthlyIncome, currency)}
            icon={TrendingUp}
            tone="income"
          />
          <StatCard
            label="Monthly Expense"
            value={formatCurrency(summary?.monthlyExpense, currency)}
            icon={TrendingDown}
            tone="expense"
          />
          <StatCard
            label="Monthly Budget"
            value={
              budget?.monthlyBudget
                ? formatCurrency(budget.monthlyBudget, currency)
                : "Not set"
            }
            icon={PiggyBank}
            tone="accent"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Category pie chart */}
          <div className="card p-5">
            <h3 className="mb-4 font-display text-sm font-semibold text-ink-900 dark:text-ink-50">
              Spending by Category (This Month)
            </h3>
            {categoryEntries.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-sm text-ink-400">
                No expenses recorded yet this month
              </div>
            ) : (
              <div className="h-64">
                <Pie
                  data={pieData}
                  options={{
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: "right",
                        labels: { color: tickColor, boxWidth: 12, padding: 12 },
                      },
                    },
                  }}
                />
              </div>
            )}
          </div>

          {/* Monthly trend bar chart */}
          <div className="card p-5">
            <h3 className="mb-4 font-display text-sm font-semibold text-ink-900 dark:text-ink-50">
              6-Month Income vs Expense
            </h3>
            <div className="h-64">
              <Bar
                data={barData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { labels: { color: tickColor } },
                  },
                  scales: {
                    x: { ticks: { color: tickColor }, grid: { color: gridColor } },
                    y: { ticks: { color: tickColor }, grid: { color: gridColor } },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
