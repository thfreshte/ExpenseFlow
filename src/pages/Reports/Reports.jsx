
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import { ChartNoAxesCombined } from "lucide-react";

function Reports() {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <Header />

        <div className="mt-8">
          <div className="flex items-center gap-3 mb-6">
            <ChartNoAxesCombined
              size={28}
              className="text-coral"
            />

            <h1 className="text-2xl font-bold text-cream">
              Reports
            </h1>
          </div>

          <div className="bg-surface p-6 rounded-xl border border-muted-blue/20">
            <p className="text-muted-blue">
              View your income and expense reports here
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Reports;
