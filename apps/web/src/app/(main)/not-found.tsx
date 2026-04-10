import Link from 'next/link';
import { Button } from '@/shared/ui/Button';

export default function NotFound() {
  return (
    <div className="container py-20 text-center">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <p className="text-xl mb-2">Страница не найдена</p>
      <p className="text-secondary mb-8">Возможно, она была удалена или перемещена</p>
      <Link href="/"><Button size="lg">На главную</Button></Link>
    </div>
  );
}
