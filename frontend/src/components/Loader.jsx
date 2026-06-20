const Loader = ({ size = "md", fullScreen = false }) => {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-2",
    lg: "h-12 w-12 border-[3px]",
  };

  const spinner = (
    <div
      className={`${sizes[size]} animate-spin rounded-full border-ink-200 border-t-ink-600 dark:border-ink-700 dark:border-t-amber-400`}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-50 dark:bg-ink-950">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;
