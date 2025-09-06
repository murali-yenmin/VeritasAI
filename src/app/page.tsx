import { Header } from "@/components/header";
import { ScanForm } from "@/components/scan-form";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-8">
      <Header />
      <div className="flex-grow flex items-start justify-center w-full pt-8">
        <ScanForm />
      </div>
    </main>
  );
}
