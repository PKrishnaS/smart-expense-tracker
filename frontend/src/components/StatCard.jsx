const StatCard = ({ label, value, icon: Icon, tone = "default" }) => {
  const tones = {
    default: "bg-ink-700 dark:bg-ink-800 text-white",
    income: "bg-ink-600 text-white",
    expense: "bg-coral-500 text-white",
    accent: "bg-amber-400 text-ink-950",
  };

  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-500 dark:text-ink-400">{label}</p>
        <p className="num truncate text-xl font-semibold text-ink-900 dark:text-ink-50">
          {value}
        </p>
      </div>
    </div>
  );
};

export default StatCard;
