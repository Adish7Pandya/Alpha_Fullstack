function Card({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 ${className}`}
    >
      {children}
    </section>
  );
}

export default Card;
