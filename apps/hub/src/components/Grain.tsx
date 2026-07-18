export function Grain() {
  const noise = `<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='128' height='128' filter='url(%23n)' opacity='0.5'/></svg>`;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 opacity-[0.04] mix-blend-multiply dark:mix-blend-screen dark:opacity-[0.05]"
      style={{ backgroundImage: `url("data:image/svg+xml,${noise}")` }}
    />
  );
}
