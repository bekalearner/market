import { Header } from '@/widgets/header/Header';
import { Footer } from '@/widgets/footer/Footer';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}
