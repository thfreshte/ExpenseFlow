
function SummaryCard({ title, amount, icon, color , change }) {
    const Icon = icon;
  return (
    <div className="flex items-center justify-between bg-surface p-5 rounded-xl border border-muted-blue/20 hover:border-coral/50 transition duration-300 ">
      <p className="text-sm text-muted-blue">{title}</p>
      <div style={{ color: color }}>
    {Icon && <Icon size={22} />}
</div>
      <h2 className="text-2xl font-bold text-cream mt-3">
    {amount}
</h2>
<p className="text-xs text-sage mt-2">
    {change}
</p>
    </div>
  );
}

export default SummaryCard;
