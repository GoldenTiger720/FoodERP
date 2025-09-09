import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign, 
  Package, 
  Users,
  AlertTriangle,
  Target,
  PieChart,
  BarChart3,
  Activity,
  Clock,
  Zap
} from "lucide-react";
import MetricCard from "./MetricCard";
import { products, suppliers, sales, branches, getKPIMetrics, getBranchPerformance } from "@/data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RechartsPieChart, Pie, Cell, Area, AreaChart, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";

const AnalyticsDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedMetric, setSelectedMetric] = useState("revenue");

  const kpis = getKPIMetrics();
  const branchPerformance = getBranchPerformance();

  // Advanced analytics calculations
  const getProfitabilityAnalysis = () => {
    const productProfits = new Map();
    
    sales.forEach(sale => {
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        const profit = (sale.unitPrice - product.costPrice) * sale.quantity;
        const current = productProfits.get(sale.productId) || {
          product,
          totalRevenue: 0,
          totalProfit: 0,
          unitsSold: 0
        };
        current.totalRevenue += sale.total;
        current.totalProfit += profit;
        current.unitsSold += sale.quantity;
        productProfits.set(sale.productId, current);
      }
    });
    
    return Array.from(productProfits.values())
      .map(item => ({
        ...item,
        profitMargin: item.totalRevenue > 0 ? (item.totalProfit / item.totalRevenue) * 100 : 0,
        avgProfit: item.unitsSold > 0 ? item.totalProfit / item.unitsSold : 0
      }))
      .sort((a, b) => b.totalProfit - a.totalProfit)
      .slice(0, 10);
  };

  const getSupplierAnalysis = () => {
    const supplierData = new Map();
    
    sales.forEach(sale => {
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        const supplier = suppliers.find(s => s.id === product.supplier);
        if (supplier) {
          const current = supplierData.get(supplier.id) || {
            supplier,
            totalRevenue: 0,
            totalProfit: 0,
            productCount: 0,
            unitsSold: 0
          };
          current.totalRevenue += sale.total;
          current.totalProfit += (sale.unitPrice - product.costPrice) * sale.quantity;
          current.unitsSold += sale.quantity;
          supplierData.set(supplier.id, current);
        }
      }
    });
    
    return Array.from(supplierData.values())
      .map(item => ({
        ...item,
        profitMargin: item.totalRevenue > 0 ? (item.totalProfit / item.totalRevenue) * 100 : 0,
        avgOrderValue: item.unitsSold > 0 ? item.totalRevenue / item.unitsSold : 0
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 8);
  };

  const getInventoryAnalysis = () => {
    const totalInventoryValue = products.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0);
    const lowStockItems = products.filter(p => p.currentStock < p.minimumStock).length;
    const overStockItems = products.filter(p => p.currentStock > p.optimalStock * 1.5).length;
    const deadStock = products.filter(p => {
      const productSales = sales.filter(s => s.productId === p.id);
      const lastSaleDate = productSales.length > 0 ? 
        Math.max(...productSales.map(s => new Date(s.date).getTime())) : 0;
      const daysSinceLastSale = lastSaleDate > 0 ? 
        (Date.now() - lastSaleDate) / (1000 * 60 * 60 * 24) : 999;
      return daysSinceLastSale > 30 && p.currentStock > 0;
    }).length;

    return {
      totalValue: totalInventoryValue,
      lowStockItems,
      overStockItems,
      deadStock,
      turnoverRate: 12.5, // Mock calculation
      avgDaysToSell: 28 // Mock calculation
    };
  };

  const getPerformanceMetrics = () => {
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const uniqueCustomers = new Set(sales.map(s => s.id.slice(0, 5))).size; // Mock customer extraction
    
    return {
      salesVelocity: totalSales / 90, // Sales per day
      customerAcquisition: 15.2, // Mock growth rate
      repeatCustomerRate: 68, // Mock percentage
      averageOrderValue: totalRevenue / totalSales,
      conversionRate: 3.2, // Mock percentage
      customerLifetimeValue: 485 // Mock value
    };
  };

  const profitabilityData = getProfitabilityAnalysis();
  const supplierData = getSupplierAnalysis();
  const inventoryAnalysis = getInventoryAnalysis();
  const performanceMetrics = getPerformanceMetrics();

  // Chart data
  const profitTrendData = [
    { month: "Jan", revenue: 45000, profit: 15750, margin: 35 },
    { month: "Feb", revenue: 52000, profit: 18200, margin: 35 },
    { month: "Mar", revenue: 47000, profit: 16450, margin: 35 },
    { month: "Apr", revenue: 61000, profit: 21350, margin: 35 },
    { month: "May", revenue: 58000, profit: 20300, margin: 35 },
    { month: "Jun", revenue: 68000, profit: 23800, margin: 35 },
  ];

  const categoryPerformanceData = [
    { category: "Organic Produce", revenue: 125000, profit: 43750, margin: 35, growth: 12 },
    { category: "Supplements", revenue: 89000, profit: 31150, margin: 35, growth: 8 },
    { category: "Grains & Cereals", revenue: 67000, profit: 23450, margin: 35, growth: 15 },
    { category: "Natural Snacks", revenue: 45000, profit: 15750, margin: 35, growth: 22 },
    { category: "Superfoods", revenue: 38000, profit: 13300, margin: 35, growth: 18 },
  ];

  const kpiData = [
    { metric: "Revenue Growth", value: 15.2, target: 12, status: "above" },
    { metric: "Profit Margin", value: 35.4, target: 32, status: "above" },
    { metric: "Inventory Turnover", value: 8.7, target: 10, status: "below" },
    { metric: "Customer Satisfaction", value: 4.6, target: 4.5, status: "above" },
    { metric: "Operating Efficiency", value: 87, target: 85, status: "above" },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Advanced Analytics</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Business intelligence and performance insights
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
              <Activity className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Live</span>
              <span className="sm:hidden">Live</span>
            </Button>
            <Button size="sm" className="flex-1 sm:flex-none">
              <Target className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">AI Insights</span>
              <span className="sm:hidden">Insights</span>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <MetricCard
          title="Revenue Growth"
          value="15.2%"
          change={2.1}
          icon={TrendingUp}
          variant="success"
        />
        <MetricCard
          title="Profit Margin"
          value="35.4%"
          change={1.8}
          icon={DollarSign}
          variant="success"
        />
        <MetricCard
          title="Inventory Turnover"
          value="8.7x"
          change={-5.2}
          icon={Package}
          variant="warning"
        />
        <MetricCard
          title="Customer Retention"
          value="68%"
          change={3.2}
          icon={Users}
        />
        <MetricCard
          title="Efficiency Score"
          value="87%"
          change={4.1}
          icon={Zap}
          variant="success"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Profitability Trend */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <TrendingUp className="h-4 sm:h-5 w-4 sm:w-5 text-primary" />
              Profitability Analysis
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue vs profit trends with margin analysis</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={profitTrendData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="amount" orientation="left" />
                  <YAxis yAxisId="margin" orientation="right" />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'margin' ? `${value}%` : `$${value.toLocaleString()}`,
                      name === 'revenue' ? 'Revenue' : 
                      name === 'profit' ? 'Profit' : 'Margin'
                    ]}
                  />
                  <Area
                    yAxisId="amount"
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.3}
                    name="revenue"
                  />
                  <Area
                    yAxisId="amount"
                    type="monotone"
                    dataKey="profit"
                    stroke="hsl(var(--success))"
                    fill="hsl(var(--success))"
                    fillOpacity={0.3}
                    name="profit"
                  />
                  <Line
                    yAxisId="margin"
                    type="monotone"
                    dataKey="margin"
                    stroke="hsl(var(--warning))"
                    strokeWidth={2}
                    name="margin"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* KPI Performance Radar */}
        <Card className="overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Target className="h-4 sm:h-5 w-4 sm:w-5 text-primary" />
              KPI Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Performance vs targets across key metrics</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="space-y-4">
              {kpiData.map((kpi, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="truncate mr-2">{kpi.metric}</span>
                    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                      <span className="font-medium text-xs sm:text-sm">{kpi.value}{kpi.metric.includes('Growth') || kpi.metric.includes('Margin') || kpi.metric.includes('Efficiency') ? '%' : kpi.metric.includes('Satisfaction') ? '/5' : 'x'}</span>
                      {kpi.status === "above" ? (
                        <TrendingUp className="h-4 w-4 text-success" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-warning" />
                      )}
                    </div>
                  </div>
                  <Progress 
                    value={(kpi.value / kpi.target) * 100} 
                    className="h-2" 
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Target: {kpi.target}{kpi.metric.includes('Growth') || kpi.metric.includes('Margin') || kpi.metric.includes('Efficiency') ? '%' : kpi.metric.includes('Satisfaction') ? '/5' : 'x'}</span>
                    <span className={kpi.status === "above" ? "text-success" : "text-warning"}>
                      {kpi.status === "above" ? "Above target" : "Below target"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Inventory Health */}
        <Card className="lg:col-span-1 overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Package className="h-4 sm:h-5 w-4 sm:w-5 text-primary" />
              Inventory Health
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Stock analysis and optimization insights</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-success/10">
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base truncate">Total Inventory Value</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Current investment</p>
              </div>
              <p className="text-lg sm:text-xl font-bold text-success flex-shrink-0">
                ${Math.round(inventoryAnalysis.totalValue).toLocaleString()}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className="p-2 sm:p-3 rounded-lg bg-warning/10">
                <p className="text-xs sm:text-sm font-medium">Low Stock</p>
                <p className="text-base sm:text-lg font-bold text-warning">{inventoryAnalysis.lowStockItems}</p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-destructive/10">
                <p className="text-xs sm:text-sm font-medium">Overstock</p>
                <p className="text-base sm:text-lg font-bold text-destructive">{inventoryAnalysis.overStockItems}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="truncate mr-2">Turnover Rate</span>
                <span className="font-medium flex-shrink-0">{inventoryAnalysis.turnoverRate}x/year</span>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="truncate mr-2">Avg Days to Sell</span>
                <span className="font-medium flex-shrink-0">{inventoryAnalysis.avgDaysToSell} days</span>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="truncate mr-2">Dead Stock Items</span>
                <span className="font-medium text-destructive flex-shrink-0">{inventoryAnalysis.deadStock}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Performance */}
        <Card className="col-span-full lg:col-span-2 overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <BarChart3 className="h-4 sm:h-5 w-4 sm:w-5 text-primary" />
              Category Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue, profit, and growth by product category</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="category" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      `$${value.toLocaleString()}`,
                      name === 'revenue' ? 'Revenue' : 'Profit'
                    ]}
                  />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" name="revenue" />
                  <Bar dataKey="profit" fill="hsl(var(--success))" name="profit" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Profitable Products */}
        <Card className="col-span-full lg:col-span-1 overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <DollarSign className="h-4 sm:h-5 w-4 sm:w-5 text-success" />
              Most Profitable Products
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Top profit generators</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 space-y-2 sm:space-y-3">
            {profitabilityData.slice(0, 6).map((item, index) => (
              <div key={item.product.id} className="flex items-center justify-between p-2 sm:p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-success/10 text-xs sm:text-sm font-medium flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-xs sm:text-sm truncate">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.unitsSold} units sold
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-success text-xs sm:text-sm">
                    ${Math.round(item.totalProfit).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.profitMargin.toFixed(1)}% margin
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Supplier Performance */}
        <Card className="col-span-full overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Users className="h-4 sm:h-5 w-4 sm:w-5 text-primary" />
              Supplier Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue and profitability by supplier</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {supplierData.map((supplier, index) => (
                <div key={supplier.supplier.id} className="p-3 sm:p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2 sm:mb-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-sm sm:text-base truncate">{supplier.supplier.name}</h4>
                      <p className="text-xs sm:text-sm text-muted-foreground truncate">{supplier.supplier.category}</p>
                    </div>
                    <Badge variant={supplier.profitMargin > 30 ? "default" : "secondary"} className="text-xs flex-shrink-0">
                      #{index + 1}
                    </Badge>
                  </div>
                  <div className="space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-muted-foreground">Revenue</span>
                      <span className="font-medium">${Math.round(supplier.totalRevenue).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-muted-foreground">Profit</span>
                      <span className="font-medium text-success">${Math.round(supplier.totalProfit).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-muted-foreground">Margin</span>
                      <span className={`font-medium ${supplier.profitMargin > 30 ? 'text-success' : 'text-warning'}`}>
                        {supplier.profitMargin.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-muted-foreground">Units</span>
                      <span className="font-medium">{supplier.unitsSold.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;