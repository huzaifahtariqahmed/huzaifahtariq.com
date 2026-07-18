import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  return (
    <main className="p-8 space-y-4">
      <ThemeToggle />
      <h1 className="font-display text-6xl">Huzaifah Tariq</h1>
      <p className="label text-accent">The Index</p>
      <p className="font-body">Body text on paper/night.</p>
    </main>
  );
}
