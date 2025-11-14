import { AsmrScene } from '@/components/AsmrScene';

export default function Page() {
  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(19,31,68,0.9),_transparent_70%)]" />
      <AsmrScene />
    </main>
  );
}
