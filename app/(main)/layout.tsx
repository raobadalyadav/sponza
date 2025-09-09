import Navbar from '../../components/layouts/Navbar';
import Footer from "@/components/layouts/Footer"

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 relative overflow-hidden">
        {children}
      </main>
      <Footer />
    </div>
  );
}
