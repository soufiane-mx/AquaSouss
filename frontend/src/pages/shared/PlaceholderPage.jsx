export default function PlaceholderPage({ title, description }) {
  return (
    <div className="card">
      <h1 className="text-xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </div>
  );
}
