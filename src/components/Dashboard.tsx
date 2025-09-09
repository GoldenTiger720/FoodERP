import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  Package, 
  AlertTriangle, 
  Users, 
  TrendingUp, 
  ShoppingCart,
  BarChart3,
  Store,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import MetricCard from "./MetricCard";
import { getKPIMetrics, getBranchPerformance, getTopProducts, branches } from "@/data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const Dashboard = () => {
  const kpis = getKPIMetrics();
  const branchPerformance = getBranchPerformance();
  const topProducts = getTopProducts(5);

  // Mock data for charts
  const salesTrendData = [
    { month: "Jan", sales: 45000, target: 40000 },
    { month: "Feb", sales: 52000, target: 45000 },
    { month: "Mar", sales: 47000, target: 50000 },
    { month: "Apr", sales: 61000, target: 55000 },
    { month: "May", sales: 58000, target: 60000 },
    { month: "Jun", sales: 68000, target: 65000 },
  ];

  const categoryData = [
    { name: "Organic Produce", value: 35, color: "hsl(var(--chart-1))" },
    { name: "Supplements", value: 25, color: "hsl(var(--chart-2))" },
    { name: "Grains & Cereals", value: 20, color: "hsl(var(--chart-3))" },
    { name: "Natural Snacks", value: 12, color: "hsl(var(--chart-4))" },
    { name: "Others", value: 8, color: "hsl(var(--chart-5))" },
  ];

  const stockAlerts = [
    { product: "Organic Almonds Premium", branch: "Downtown Store", stock: 2, minimum: 15, status: "critical" },
    { product: "Quinoa Grain 1kg", branch: "Westside Market", stock: 5, minimum: 20, status: "low" },
    { product: "Chia Seeds Organic", branch: "Northgate Branch", stock: 8, minimum: 25, status: "low" },
    { product: "Spirulina Powder", branch: "Downtown Store", stock: 0, minimum: 10, status: "critical" },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Natural Foods ERP Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Multi-branch inventory and sales management system
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0">
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <BarChart3 className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Export Report</span>
            <span className="sm:hidden">Export</span>
          </Button>
          <Button size="sm" className="w-full sm:w-auto">
            <TrendingUp className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">View Analytics</span>
            <span className="sm:hidden">Analytics</span>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={`$${kpis.totalRevenue.toLocaleString()}`}
          change={12.5}
          icon={DollarSign}
          variant="success"
        />
        <MetricCard
          title="Products in Catalog"
          value={kpis.totalProducts.toLocaleString()}
          change={2.3}
          icon={Package}
        />
        <MetricCard
          title="Low Stock Alerts"
          value={kpis.lowStockProducts}
          change={-15.2}
          icon={AlertTriangle}
          variant="warning"
        />
        <MetricCard
          title="Active Suppliers"
          value={kpis.totalSuppliers}
          change={5.1}
          icon={Users}
        />
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Sales Trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Sales Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Monthly sales vs targets across all branches</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="chart-container h-[200px] sm:h-[300px] lg:h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesTrendData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <Tooltip 
                    formatter={(value, name) => [`$${value.toLocaleString()}`, name === 'sales' ? 'Actual Sales' : 'Target']}
                  />
                  <Bar dataKey="target" fill="hsl(var(--muted))" name="target" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="sales" fill="hsl(var(--primary))" name="sales" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="lg:row-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <PieChart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Sales by Category
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue distribution by product category</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="chart-container h-[180px] sm:h-[200px] lg:h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 sm:mt-4 space-y-2">
              {categoryData.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span className="font-medium flex-shrink-0">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Branch Performance */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Store className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Branch Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue and orders by location</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {branchPerformance.map((branch) => (
              <div key={branch.branch.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm sm:text-base truncate">{branch.branch.name}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">{branch.totalOrders} orders</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm sm:text-base">${branch.totalRevenue.toLocaleString()}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Avg: ${branch.averageTicket}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Top Selling Products
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Best performers by revenue</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {topProducts.map((item, index) => (
              <div key={item.product.id} className="flex items-center gap-3">
                <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-primary/10 text-xs sm:text-sm font-medium flex-shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-xs sm:text-sm truncate">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">{item.quantity} units sold</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-xs sm:text-sm">${Math.round(item.totalSales)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Stock Alerts */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-warning" />
              Stock Alerts
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Products requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {stockAlerts.map((alert, index) => (
              <div key={index} className="flex items-center justify-between p-2 sm:p-3 rounded-lg border">
                <div className="flex-1 min-w-0 pr-2">
                  <p className="font-medium text-xs sm:text-sm truncate">{alert.product}</p>
                  <p className="text-xs text-muted-foreground truncate">{alert.branch}</p>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  <Badge variant={alert.status === "critical" ? "destructive" : "secondary"} className="text-xs">
                    {alert.stock}/{alert.minimum}
                  </Badge>
                  {alert.status === "critical" ? (
                    <ArrowDownRight className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 text-warning" />
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;