import Transaction from "../models/Transaction.js";

// @desc    Get all transactions for logged-in user (supports filtering)
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res, next) => {
  try {
    const { type, category, month, year, startDate, endDate } = req.query;

    const filter = { userId: req.user._id };

    if (type && ["income", "expense"].includes(type)) {
      filter.type = type;
    }

    if (category) {
      filter.category = category;
    }

    // Filter by specific month/year (e.g., for monthly summary view)
    if (month && year) {
      const start = new Date(Number(year), Number(month) - 1, 1);
      const end = new Date(Number(year), Number(month), 1);
      filter.date = { $gte: start, $lt: end };
    } else if (startDate && endDate) {
      filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const transactions = await Transaction.find(filter).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, date } = req.body;

    if (!type || !amount || !category) {
      res.status(400);
      throw new Error("Type, amount, and category are required");
    }

    if (!["income", "expense"].includes(type)) {
      res.status(400);
      throw new Error("Type must be either 'income' or 'expense'");
    }

    if (Number(amount) <= 0) {
      res.status(400);
      throw new Error("Amount must be greater than 0");
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      type,
      amount,
      category,
      description,
      date: date || Date.now(),
    });

    res.status(201).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found");
    }

    if (transaction.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to update this transaction");
    }

    const { type, amount, category, description, date } = req.body;

    if (type && !["income", "expense"].includes(type)) {
      res.status(400);
      throw new Error("Type must be either 'income' or 'expense'");
    }

    if (amount !== undefined && Number(amount) <= 0) {
      res.status(400);
      throw new Error("Amount must be greater than 0");
    }

    transaction.type = type ?? transaction.type;
    transaction.amount = amount ?? transaction.amount;
    transaction.category = category ?? transaction.category;
    transaction.description = description ?? transaction.description;
    transaction.date = date ?? transaction.date;

    const updatedTransaction = await transaction.save();

    res.status(200).json({
      success: true,
      data: updatedTransaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found");
    }

    if (transaction.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to delete this transaction");
    }

    await transaction.deleteOne();

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
      data: { id: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get summary stats (totals, category breakdown, monthly trend)
// @route   GET /api/transactions/summary
// @access  Private
export const getTransactionSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const allTransactions = await Transaction.find({ userId });

    const totalIncome = allTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = allTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    // Current month transactions
    const monthTransactions = allTransactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const monthlyIncome = monthTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlyExpense = monthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    // Category-wise breakdown (expenses only) for current month - feeds pie chart
    const categoryBreakdown = {};
    monthTransactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
      });

    // Last 6 months trend
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(currentYear, currentMonth - i, 1);
      const tMonth = targetDate.getMonth();
      const tYear = targetDate.getFullYear();

      const txns = allTransactions.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === tMonth && d.getFullYear() === tYear;
      });

      monthlyTrend.push({
        month: targetDate.toLocaleString("default", { month: "short", year: "numeric" }),
        income: txns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expense: txns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
      });
    }

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        monthlyIncome,
        monthlyExpense,
        categoryBreakdown,
        monthlyTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};
