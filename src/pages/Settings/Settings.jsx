
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import { Settings as SettingsIcon } from "lucide-react";

function Settings() {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <Header />

        <div className="mt-8">
          <div className="flex items-center gap-3 mb-6">
            <SettingsIcon size={28} className="text-coral" />

            <h1 className="text-2xl font-bold text-cream">
              Settings
            </h1>
          </div>

          <div className="bg-surface p-6 rounded-xl border border-muted-blue/20">
            <p className="text-muted-blue">
              Manage your account and application settings here
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Settings;
