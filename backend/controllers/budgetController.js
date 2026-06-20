import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";

// @desc    Get current user's budget + spending status
// @route   GET /api/budget
// @access  Private
export const getBudget = async (req, res, next) => {
  try {
    let budget = await Budget.findOne({ userId: req.user._id });

    if (!budget) {
      budget = await Budget.create({ userId: req.user._id, monthlyBudget: 0 });
    }

    // Calculate current month's spending to determine alert status
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const monthExpenses = await Transaction.find({
      userId: req.user._id,
      type: "expense",
      date: { $gte: start, $lt: end },
    });

    const totalSpent = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
    const percentageUsed =
      budget.monthlyBudget > 0 ? (totalSpent / budget.monthlyBudget) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        _id: budget._id,
        monthlyBudget: budget.monthlyBudget,
        totalSpent,
        remaining: budget.monthlyBudget - totalSpent,
        percentageUsed: Math.round(percentageUsed * 100) / 100,
        isExceeded: budget.monthlyBudget > 0 && totalSpent > budget.monthlyBudget,
        isNearLimit: percentageUsed >= 80 && percentageUsed < 100,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set or update monthly budget
// @route   POST /api/budget
// @access  Private
export const setBudget = async (req, res, next) => {
  try {
    const { monthlyBudget } = req.body;

    if (monthlyBudget === undefined || Number(monthlyBudget) < 0) {
      res.status(400);
      throw new Error("Please provide a valid monthly budget amount");
    }

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id },
      { monthlyBudget },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};
