import Dashboard from "@/components/Dashboard";
import Navigation from "@/components/Navigation";
import InventoryManagement from "@/components/InventoryManagement";
import SupplierOrders from "@/components/SupplierOrders";
import SalesManagement from "@/components/SalesManagement";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import SettingsManagement from "@/components/SettingsManagement";
import ProfitabilityAnalysis from "@/components/ProfitabilityAnalysis";
import PurchaseVsSalesControl from "@/components/PurchaseVsSalesControl";
import SmartAlerts from "@/components/SmartAlerts";
import FinancialConsolidation from "@/components/FinancialConsolidation";
import CashFlowProjection from "@/components/CashFlowProjection";
import KPIDashboard from "@/components/KPIDashboard";
import { useState } from "react";

const Index = () => {
  const [currentPage, setCurrentPage] = useState("dashboard");

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "kpi-dashboard":
        return <KPIDashboard />;
      case "inventory":
        return <InventoryManagement />;
      case "sales":
        return <SalesManagement />;
      case "profitability":
        return <ProfitabilityAnalysis />;
      case "purchase-control":
        return <PurchaseVsSalesControl />;
      case "financial-consolidation":
        return <FinancialConsolidation />;
      case "cash-flow":
        return <CashFlowProjection />;
      case "suppliers":
        return <SupplierOrders />;
      case "smart-alerts":
        return <SmartAlerts />;
      case "analytics":
        return <AnalyticsDashboard />;
      case "settings":
        return <SettingsManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <div className="lg:ml-64">
        {renderCurrentPage()}
      </div>
    </div>
  );
};

export default Index;
