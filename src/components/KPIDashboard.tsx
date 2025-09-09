import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Users,
  Clock,
  Target,
  Percent,
  BarChart3,
  Calendar,
  Activity,
  Zap,
  Package,
  Star,
  FileDown,
  RefreshCw,
  Settings,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { branches, sales, products, suppliers, getSalesByPeriod, getBranchPerformance } from "@/data/mockData";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ComposedChart,
  PieChart,
  Cell,
  RadialBarChart,
  RadialBar
} from "recharts";

interface KPI {
  id: string;
  category: 'sales' | 'operational' | 'financial' | 'customer';
  name: string;
  value: number;
  unit: string;
  change: number;
  target?: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  description: string;
}

const KPIDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [activeCategory, setActiveCategory] = useState("all");
  const [refreshInterval, setRefreshInterval] = useState("manual");

  const periodSales = getSalesByPeriod(parseInt(selectedPeriod));
  const branchPerformance = getBranchPerformance();

  // Calculate comprehensive KPIs
  const calculateKPIs = (): KPI[] => {
    const totalRevenue = periodSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalTransactions = periodSales.length;
    const totalCost = periodSales.reduce((sum, sale) => {
      const product = products.find(p => p.id === sale.productId);
      return sum + (product ? product.costPrice * sale.quantity : 0);
    }, 0);

    const uniqueCustomers = new Set(periodSales.map(sale => sale.customerId || `customer_${Math.floor(Math.random() * 1000)}`)).size;
    const avgTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
    const grossMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;
    
    // Time-based calculations
    const hoursInPeriod = parseInt(selectedPeriod) * 24;
    const salesPerHour = totalRevenue / hoursInPeriod;
    const transactionsPerHour = totalTransactions / hoursInPeriod;
    
    // Growth calculations (simulated)
    const previousPeriodRevenue = totalRevenue * (0.85 + Math.random() * 0.3); // -15% to +15%
    const revenueGrowth = previousPeriodRevenue > 0 ? ((totalRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100 : 0;
    
    // Inventory calculations
    const totalInventoryValue = products.slice(0, 100).reduce((sum, product) => {
      const totalStock = branches.reduce((branchSum, branch) => {
        return branchSum + (Math.random() * 50 + 10); // Simulated stock
      }, 0);
      return sum + (totalStock * product.costPrice);
    }, 0);
    
    const inventoryTurnover = totalCost > 0 ? (totalCost / (totalInventoryValue / 12)) : 0; // Annualized
    const stockImmobilized = (totalInventoryValue / totalRevenue) * 100;
    
    // Customer metrics
    const repeatCustomerRate = Math.random() * 40 + 30; // 30-70%
    const customerSatisfactionScore = Math.random() * 20 + 80; // 80-100
    const conversionRate = Math.random() * 15 + 5; // 5-20%
    
    // Operational metrics
    const employeeProductivity = totalRevenue / (branches.length * 5); // Assuming 5 employees per branch
    const orderFulfillmentTime = Math.random() * 10 + 5; // 5-15 minutes
    const stockoutRate = Math.random() * 15 + 2; // 2-17%
    
    return [
      // Sales KPIs
      {
        id: 'revenue',
        category: 'sales',
        name: 'Total Revenue',
        value: totalRevenue,
        unit: '$',
        change: revenueGrowth,
        target: totalRevenue * 1.1,
        status: revenueGrowth > 10 ? 'excellent' : revenueGrowth > 5 ? 'good' : revenueGrowth > 0 ? 'warning' : 'critical',
        description: `Total revenue for the last ${selectedPeriod} days`
      },
      {
        id: 'avg_ticket',
        category: 'sales',
        name: 'Average Ticket',
        value: avgTransactionValue,
        unit: '$',
        change: Math.random() * 20 - 5,
        target: 35,
        status: avgTransactionValue > 35 ? 'excellent' : avgTransactionValue > 25 ? 'good' : avgTransactionValue > 15 ? 'warning' : 'critical',
        description: 'Average transaction value per customer'
      },
      {
        id: 'sales_per_hour',
        category: 'sales',
        name: 'Sales per Hour',
        value: salesPerHour,
        unit: '$/hr',
        change: Math.random() * 30 - 10,
        target: 200,
        status: salesPerHour > 200 ? 'excellent' : salesPerHour > 150 ? 'good' : salesPerHour > 100 ? 'warning' : 'critical',
        description: 'Average sales revenue per operating hour'
      },
      {
        id: 'revenue_growth',
        category: 'sales',
        name: 'Revenue Growth',
        value: revenueGrowth,
        unit: '%',
        change: 0,
        target: 15,
        status: revenueGrowth > 15 ? 'excellent' : revenueGrowth > 8 ? 'good' : revenueGrowth > 0 ? 'warning' : 'critical',
        description: 'Period-over-period revenue growth rate'
      },
      
      // Financial KPIs
      {
        id: 'gross_margin',
        category: 'financial',
        name: 'Gross Margin',
        value: grossMargin,
        unit: '%',
        change: Math.random() * 10 - 3,
        target: 35,
        status: grossMargin > 35 ? 'excellent' : grossMargin > 25 ? 'good' : grossMargin > 15 ? 'warning' : 'critical',
        description: 'Gross profit margin percentage'
      },
      {
        id: 'inventory_turnover',
        category: 'financial',
        name: 'Inventory Turnover',
        value: inventoryTurnover,
        unit: 'x/year',
        change: Math.random() * 2 - 0.5,
        target: 12,
        status: inventoryTurnover > 12 ? 'excellent' : inventoryTurnover > 8 ? 'good' : inventoryTurnover > 6 ? 'warning' : 'critical',
        description: 'How many times inventory is sold per year'
      },
      {
        id: 'stock_immobilized',
        category: 'financial',
        name: 'Stock Immobilized',
        value: stockImmobilized,
        unit: '%',
        change: Math.random() * 10 - 5,
        target: 25,
        status: stockImmobilized < 20 ? 'excellent' : stockImmobilized < 30 ? 'good' : stockImmobilized < 40 ? 'warning' : 'critical',
        description: 'Percentage of capital tied up in inventory'
      },
      
      // Operational KPIs
      {
        id: 'transactions_per_hour',
        category: 'operational',
        name: 'Transactions/Hour',
        value: transactionsPerHour,
        unit: 'txn/hr',
        change: Math.random() * 20 - 8,
        target: 12,
        status: transactionsPerHour > 12 ? 'excellent' : transactionsPerHour > 8 ? 'good' : transactionsPerHour > 5 ? 'warning' : 'critical',
        description: 'Average transactions processed per hour'
      },
      {
        id: 'employee_productivity',
        category: 'operational',
        name: 'Employee Productivity',
        value: employeeProductivity,
        unit: '$/emp',
        change: Math.random() * 25 - 10,
        target: 3000,
        status: employeeProductivity > 3000 ? 'excellent' : employeeProductivity > 2000 ? 'good' : employeeProductivity > 1000 ? 'warning' : 'critical',
        description: 'Revenue per employee for the period'
      },
      {
        id: 'order_fulfillment',
        category: 'operational',
        name: 'Order Fulfillment Time',
        value: orderFulfillmentTime,
        unit: 'min',
        change: Math.random() * 4 - 2,
        target: 8,
        status: orderFulfillmentTime < 8 ? 'excellent' : orderFulfillmentTime < 12 ? 'good' : orderFulfillmentTime < 15 ? 'warning' : 'critical',
        description: 'Average time to fulfill customer orders'
      },
      {
        id: 'stockout_rate',
        category: 'operational',
        name: 'Stockout Rate',
        value: stockoutRate,
        unit: '%',
        change: Math.random() * 5 - 2,
        target: 5,
        status: stockoutRate < 5 ? 'excellent' : stockoutRate < 10 ? 'good' : stockoutRate < 15 ? 'warning' : 'critical',
        description: 'Percentage of time products are out of stock'
      },
      
      // Customer KPIs
      {
        id: 'customer_satisfaction',
        category: 'customer',
        name: 'Customer Satisfaction',
        value: customerSatisfactionScore,
        unit: '/100',
        change: Math.random() * 10 - 3,
        target: 90,
        status: customerSatisfactionScore > 90 ? 'excellent' : customerSatisfactionScore > 80 ? 'good' : customerSatisfactionScore > 70 ? 'warning' : 'critical',
        description: 'Average customer satisfaction score'
      },
      {
        id: 'repeat_customers',
        category: 'customer',
        name: 'Repeat Customer Rate',
        value: repeatCustomerRate,
        unit: '%',
        change: Math.random() * 15 - 5,
        target: 60,
        status: repeatCustomerRate > 60 ? 'excellent' : repeatCustomerRate > 45 ? 'good' : repeatCustomerRate > 30 ? 'warning' : 'critical',
        description: 'Percentage of customers who return'
      },
      {
        id: 'conversion_rate',
        category: 'customer',
        name: 'Conversion Rate',
        value: conversionRate,
        unit: '%',
        change: Math.random() * 8 - 2,
        target: 15,
        status: conversionRate > 15 ? 'excellent' : conversionRate > 10 ? 'good' : conversionRate > 7 ? 'warning' : 'critical',
        description: 'Percentage of visitors who make a purchase'
      }
    ];
  };

  const kpis = calculateKPIs();

  // Filter KPIs by category
  const filteredKPIs = activeCategory === "all" ? kpis : kpis.filter(kpi => kpi.category === activeCategory);

  // Status color mapping
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50';
      case 'good': return 'text-blue-600 bg-blue-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'excellent': return 'default';
      case 'good': return 'secondary';
      case 'warning': return 'outline';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === '$' || unit === '$/hr' || unit === '$/emp') {
      return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }
    if (unit === '%') {
      return `${value.toFixed(1)}%`;
    }
    if (unit.includes('/')) {
      return `${value.toFixed(1)}${unit}`;
    }
    return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })}${unit}`;
  };

  // Generate trend data for charts
  const generateTrendData = (kpiId: string) => {
    const kpi = kpis.find(k => k.id === kpiId);
    if (!kpi) return [];

    const days = Math.min(parseInt(selectedPeriod), 30);
    return Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - 1 - i));
      
      // Generate realistic trend data with some volatility
      const baseValue = kpi.value;
      const volatility = baseValue * 0.1; // 10% volatility
      const trend = kpi.change > 0 ? 1 + (i / days) * (kpi.change / 100) : 1 + (i / days) * (kpi.change / 100);
      
      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Math.round(baseValue * trend + (Math.random() - 0.5) * volatility),
        target: kpi.target || baseValue * 1.1
      };
    });
  };

  // Performance summary
  const performanceSummary = {
    excellent: kpis.filter(kpi => kpi.status === 'excellent').length,
    good: kpis.filter(kpi => kpi.status === 'good').length,
    warning: kpis.filter(kpi => kpi.status === 'warning').length,
    critical: kpis.filter(kpi => kpi.status === 'critical').length
  };

  const overallScore = Math.round((performanceSummary.excellent * 100 + performanceSummary.good * 75 + performanceSummary.warning * 50 + performanceSummary.critical * 25) / kpis.length);

  // Category icons
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sales': return ShoppingCart;
      case 'financial': return DollarSign;
      case 'operational': return Activity;
      case 'customer': return Users;
      default: return BarChart3;
    }
  };

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">KPI Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Real-time performance metrics and key indicators
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:space-x-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 Days</SelectItem>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
              </SelectContent>
            </Select>
            <Select value={refreshInterval} onValueChange={setRefreshInterval}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="1min">1 Minute</SelectItem>
                <SelectItem value="5min">5 Minutes</SelectItem>
                <SelectItem value="15min">15 Minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:space-x-2">
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              <RefreshCw className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Refresh</span>
              <span className="sm:hidden">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              <FileDown className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <Card className="md:col-span-1 lg:col-span-1">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Overall Score</p>
                <p className="text-lg sm:text-2xl font-bold">{overallScore}/100</p>
                <Badge variant={overallScore > 80 ? "default" : overallScore > 60 ? "secondary" : "destructive"} className="text-xs">
                  {overallScore > 80 ? 'Excellent' : overallScore > 60 ? 'Good' : 'Attention'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Excellent</p>
                <p className="text-lg sm:text-2xl font-bold text-green-600">{performanceSummary.excellent}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Good</p>
                <p className="text-lg sm:text-2xl font-bold text-blue-600">{performanceSummary.good}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Warning</p>
                <p className="text-lg sm:text-2xl font-bold text-yellow-600">{performanceSummary.warning}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Critical</p>
                <p className="text-lg sm:text-2xl font-bold text-red-600">{performanceSummary.critical}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <Button 
          variant={activeCategory === "all" ? "default" : "outline"}
          onClick={() => setActiveCategory("all")}
          size="sm"
          className="flex-shrink-0"
        >
          <span className="hidden sm:inline">All KPIs</span>
          <span className="sm:hidden">All</span>
        </Button>
        <Button 
          variant={activeCategory === "sales" ? "default" : "outline"}
          onClick={() => setActiveCategory("sales")}
          size="sm"
          className="flex items-center gap-2 flex-shrink-0"
        >
          <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Sales</span>
          <span className="sm:hidden text-xs">Sales</span>
        </Button>
        <Button 
          variant={activeCategory === "financial" ? "default" : "outline"}
          onClick={() => setActiveCategory("financial")}
          size="sm"
          className="flex items-center gap-2 flex-shrink-0"
        >
          <DollarSign className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Financial</span>
          <span className="sm:hidden text-xs">Finance</span>
        </Button>
        <Button 
          variant={activeCategory === "operational" ? "default" : "outline"}
          onClick={() => setActiveCategory("operational")}
          size="sm"
          className="flex items-center gap-2 flex-shrink-0"
        >
          <Activity className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Operational</span>
          <span className="sm:hidden text-xs">Ops</span>
        </Button>
        <Button 
          variant={activeCategory === "customer" ? "default" : "outline"}
          onClick={() => setActiveCategory("customer")}
          size="sm"
          className="flex items-center gap-2 flex-shrink-0"
        >
          <Users className="h-3 w-3 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Customer</span>
          <span className="sm:hidden text-xs">Customer</span>
        </Button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredKPIs.map((kpi) => {
          const Icon = getCategoryIcon(kpi.category);
          const trendData = generateTrendData(kpi.id);
          
          return (
            <Card key={kpi.id} className="relative">
              <CardHeader className="pb-2 p-3 sm:p-6">
                <div className="flex items-center justify-between">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
                  <Badge variant={getStatusBadge(kpi.status) as "default" | "secondary" | "destructive" | "outline"} className="text-xs">
                    {kpi.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-6 pt-0">
                <div className="space-y-2">
                  <h3 className="font-medium text-sm sm:text-base truncate" title={kpi.name}>{kpi.name}</h3>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-lg sm:text-2xl font-bold">
                      {formatValue(kpi.value, kpi.unit)}
                    </span>
                    {kpi.change !== 0 && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {kpi.change > 0 ? (
                          <ArrowUpRight className="h-3 w-3 text-success" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 text-destructive" />
                        )}
                        <span className={`text-xs ${kpi.change > 0 ? 'text-success' : 'text-destructive'}`}>
                          {Math.abs(kpi.change).toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                  {kpi.target && (
                    <div className="text-xs text-muted-foreground truncate">
                      Target: {formatValue(kpi.target, kpi.unit)}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground line-clamp-2" title={kpi.description}>{kpi.description}</p>
                  
                  {/* Mini trend chart */}
                  <div className="h-12 sm:h-16 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={false}
                        />
                        {kpi.target && (
                          <Line 
                            type="monotone" 
                            dataKey="target" 
                            stroke="hsl(var(--muted-foreground))" 
                            strokeWidth={1}
                            strokeDasharray="3 3"
                            dot={false}
                          />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Charts Section */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Revenue Trends</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Daily revenue performance</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[250px] lg:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={generateTrendData('revenue')}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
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
                  <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Revenue']} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.3}
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    stroke="hsl(var(--destructive))"
                    strokeDasharray="3 3"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Performance Distribution</CardTitle>
            <CardDescription className="text-xs sm:text-sm">KPI status breakdown</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[250px] lg:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip />
                  <PieChart data={[
                    { name: 'Excellent', value: performanceSummary.excellent, color: '#22c55e' },
                    { name: 'Good', value: performanceSummary.good, color: '#3b82f6' },
                    { name: 'Warning', value: performanceSummary.warning, color: '#f59e0b' },
                    { name: 'Critical', value: performanceSummary.critical, color: '#ef4444' }
                  ]}>
                    {Object.entries(performanceSummary).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </PieChart>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3 sm:mt-4">
              {Object.entries(performanceSummary).map(([status, count], index) => (
                <div key={status} className="flex items-center gap-2 text-xs sm:text-sm">
                  <div 
                    className="w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="capitalize truncate">{status}: {count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top and Bottom Performers */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-success" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {kpis
                .filter(kpi => kpi.status === 'excellent' || kpi.status === 'good')
                .slice(0, 5)
                .map((kpi) => (
                  <div key={kpi.id} className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-green-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs sm:text-sm truncate" title={kpi.name}>{kpi.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1" title={kpi.description}>{kpi.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-green-600 text-xs sm:text-sm">
                        {formatValue(kpi.value, kpi.unit)}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {kpi.status}
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />
              Needs Attention
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {kpis
                .filter(kpi => kpi.status === 'critical' || kpi.status === 'warning')
                .slice(0, 5)
                .map((kpi) => (
                  <div key={kpi.id} className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-red-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs sm:text-sm truncate" title={kpi.name}>{kpi.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1" title={kpi.description}>{kpi.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-red-600 text-xs sm:text-sm">
                        {formatValue(kpi.value, kpi.unit)}
                      </p>
                      <Badge variant="destructive" className="text-xs">
                        {kpi.status}
                      </Badge>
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

export default KPIDashboard;