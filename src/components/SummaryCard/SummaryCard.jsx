
function SummaryCard({ title, amount, icon, color, change }) {
  const Icon = icon;

  return (
    <div className="flex items-center justify-between gap-3 min-w-0 w-full bg-surface p-4 sm:p-5 rounded-xl border border-muted-blue/20 hover:border-coral/50 transition duration-300">

      {/* Card Information */}
      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm text-muted-blue mb-3">
          {title}
        </p>

        <h2 className="text-xl sm:text-2xl font-bold text-cream mt-1 break-words">
          {amount}
        </h2>

        <p className="text-xs text-sage mt-2">
          {change}
        </p>
      </div>

      {/* Card Icon */}
      <div
        style={{ color }}
        className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-background/50 flex items-center justify-center"
      >
        {Icon && <Icon size={24} />}
      </div>

    </div>
  );
}

export default SummaryCard;
