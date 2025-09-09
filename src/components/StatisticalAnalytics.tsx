import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  Activity,
  Target,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  DollarSign,
  Package,
  Users,
  Zap,
  RefreshCw
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Area, AreaChart, ComposedChart } from "recharts";
import { products, sales, branches, getSalesByPeriod } from "@/data/mockData";

const StatisticalAnalytics = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");

  // Advanced statistical calculations
  const getStatisticalAnalysis = () => {
    const periodDays = parseInt(selectedPeriod);
    const periodSales = getSalesByPeriod(periodDays);
    const previousPeriodSales = getSalesByPeriod(periodDays * 2).slice(0, periodSales.length);
    
    const currentRevenue = periodSales.reduce((sum, sale) => sum + sale.total, 0);
    const previousRevenue = previousPeriodSales.reduce((sum, sale) => sum + sale.total, 0);
    const revenueGrowth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;
    
    const currentUnits = periodSales.reduce((sum, sale) => sum + sale.quantity, 0);
    const previousUnits = previousPeriodSales.reduce((sum, sale) => sum + sale.quantity, 0);
    const unitsGrowth = previousUnits > 0 ? ((currentUnits - previousUnits) / previousUnits) * 100 : 0;
    
    const avgOrderValue = currentRevenue / periodSales.length;
    const prevAvgOrderValue = previousRevenue / previousPeriodSales.length;
    const aovGrowth = prevAvgOrderValue > 0 ? ((avgOrderValue - prevAvgOrderValue) / prevAvgOrderValue) * 100 : 0;
    
    return {
      revenue: {
        current: currentRevenue,
        previous: previousRevenue,
        growth: revenueGrowth,
        trend: revenueGrowth >= 0 ? 'up' : 'down'
      },
      units: {
        current: currentUnits,
        previous: previousUnits,
        growth: unitsGrowth,
        trend: unitsGrowth >= 0 ? 'up' : 'down'
      },
      avgOrderValue: {
        current: avgOrderValue,
        previous: prevAvgOrderValue,
        growth: aovGrowth,
        trend: aovGrowth >= 0 ? 'up' : 'down'
      }
    };
  };

  // Sales velocity and trends
  const getSalesVelocityData = () => {
    const periodDays = parseInt(selectedPeriod);
    const dailyData = [];
    
    for (let i = periodDays - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const daySales = sales.filter(sale => 
        sale.date.startsWith(dateStr)
      );
      
      const dayRevenue = daySales.reduce((sum, sale) => sum + sale.total, 0);
      const dayUnits = daySales.reduce((sum, sale) => sum + sale.quantity, 0);
      const dayTransactions = daySales.length;
      
      dailyData.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.round(dayRevenue),
        units: dayUnits,
        transactions: dayTransactions,
        avgOrderValue: dayTransactions > 0 ? dayRevenue / dayTransactions : 0
      });
    }
    
    return dailyData;
  };

  // Product performance analysis
  const getProductPerformanceAnalysis = () => {
    const productStats = new Map();
    const periodSales = getSalesByPeriod(parseInt(selectedPeriod));
    
    products.forEach(product => {
      const productSales = periodSales.filter(sale => sale.productId === product.id);
      const revenue = productSales.reduce((sum, sale) => sum + sale.total, 0);
      const units = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
      const transactions = productSales.length;
      
      const currentStock = branches.reduce((sum, branch) => {
        const stockItem = product.currentStock || 0;
        return sum + stockItem;
      }, 0);
      
      const turnoverRate = currentStock > 0 ? units / currentStock : 0;
      const avgSellingPrice = units > 0 ? revenue / units : 0;
      const profitMargin = avgSellingPrice > 0 ? ((avgSellingPrice - product.costPrice) / avgSellingPrice) * 100 : 0;
      
      productStats.set(product.id, {
        product,
        revenue,
        units,
        transactions,
        currentStock,
        turnoverRate,
        avgSellingPrice,
        profitMargin,
        velocity: units / parseInt(selectedPeriod), // units per day
        stockDays: units > 0 ? currentStock / (units / parseInt(selectedPeriod)) : 0
      });
    });
    
    return Array.from(productStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 20);
  };

  // Branch performance comparison
  const getBranchComparison = () => {
    const branchStats = branches.map(branch => {
      const branchSales = getSalesByPeriod(parseInt(selectedPeriod)).filter(sale => 
        Math.random() > 0.5 // Mock branch assignment
      );
      
      const revenue = branchSales.reduce((sum, sale) => sum + sale.total, 0);
      const units = branchSales.reduce((sum, sale) => sum + sale.quantity, 0);
      const transactions = branchSales.length;
      
      return {
        branch,
        revenue,
        units,
        transactions,
        avgOrderValue: transactions > 0 ? revenue / transactions : 0,
        revenuePerSqFt: revenue / 1000 // Mock square footage
      };
    });
    
    return branchStats.sort((a, b) => b.revenue - a.revenue);
  };

  // Forecasting data
  const getForecastData = () => {
    const historical = getSalesVelocityData();
    const lastWeekAvg = historical.slice(-7).reduce((sum, day) => sum + day.revenue, 0) / 7;
    const growthRate = 0.05; // 5% growth assumption
    
    const forecast = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      forecast.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.round(lastWeekAvg * (1 + growthRate * i / 7)),
        type: 'forecast'
      });
    }
    
    return [...historical.slice(-14).map(d => ({...d, type: 'actual'})), ...forecast];
  };

  const stats = getStatisticalAnalysis();
  const velocityData = getSalesVelocityData();
  const productPerformance = getProductPerformanceAnalysis();
  const branchComparison = getBranchComparison();
  const forecastData = getForecastData();

  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  const formatPercentage = (percent: number) => `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}%`;

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Statistical Analytics</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Comprehensive sales analysis and performance indicators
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
          <Select value={selectedBranch} onValueChange={setSelectedBranch}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {branches.map(branch => (
                <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Revenue</p>
                <p className="text-lg sm:text-2xl font-bold">{formatCurrency(stats.revenue.current)}</p>
                <div className="flex items-center mt-1">
                  {stats.revenue.trend === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 text-success" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                  )}
                  <span className={`text-xs sm:text-sm ml-1 ${stats.revenue.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                    {formatPercentage(stats.revenue.growth)}
                  </span>
                </div>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Units Sold</p>
                <p className="text-lg sm:text-2xl font-bold">{stats.units.current.toLocaleString()}</p>
                <div className="flex items-center mt-1">
                  {stats.units.trend === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 text-success" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                  )}
                  <span className={`text-xs sm:text-sm ml-1 ${stats.units.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                    {formatPercentage(stats.units.growth)}
                  </span>
                </div>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <Package className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Avg Order Value</p>
                <p className="text-lg sm:text-2xl font-bold">{formatCurrency(stats.avgOrderValue.current)}</p>
                <div className="flex items-center mt-1">
                  {stats.avgOrderValue.trend === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 text-success" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                  )}
                  <span className={`text-xs sm:text-sm ml-1 ${stats.avgOrderValue.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                    {formatPercentage(stats.avgOrderValue.growth)}
                  </span>
                </div>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <Target className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Sales Velocity</p>
                <p className="text-lg sm:text-2xl font-bold">{(stats.units.current / parseInt(selectedPeriod)).toFixed(1)}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">units/day</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
          <TabsTrigger value="products" className="text-xs sm:text-sm">Products</TabsTrigger>
          <TabsTrigger value="branches" className="text-xs sm:text-sm">Branches</TabsTrigger>
          <TabsTrigger value="forecast" className="text-xs sm:text-sm">Forecast</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Sales Velocity Chart */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg sm:text-xl">Sales Velocity Trend</CardTitle>
                <CardDescription className="text-sm">Daily revenue and units sold over time</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                <div className="h-64 sm:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={velocityData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="date" fontSize={12} />
                      <YAxis yAxisId="revenue" orientation="left" fontSize={12} />
                      <YAxis yAxisId="units" orientation="right" fontSize={12} />
                      <Tooltip />
                      <Area
                        yAxisId="revenue"
                        type="monotone"
                        dataKey="revenue"
                        stroke="hsl(var(--primary))"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.3}
                        name="Revenue ($)"
                      />
                      <Line
                        yAxisId="units"
                        type="monotone"
                        dataKey="units"
                        stroke="hsl(var(--destructive))"
                        strokeWidth={2}
                        name="Units Sold"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg sm:text-xl">Performance Metrics</CardTitle>
                <CardDescription className="text-sm">Key business indicators and trends</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Revenue Growth</span>
                    <span className={`text-sm font-bold ${stats.revenue.growth >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {formatPercentage(stats.revenue.growth)}
                    </span>
                  </div>
                  <Progress value={Math.abs(stats.revenue.growth)} className="h-2" />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Unit Sales Growth</span>
                    <span className={`text-sm font-bold ${stats.units.growth >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {formatPercentage(stats.units.growth)}
                    </span>
                  </div>
                  <Progress value={Math.abs(stats.units.growth)} className="h-2" />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">AOV Growth</span>
                    <span className={`text-sm font-bold ${stats.avgOrderValue.growth >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {formatPercentage(stats.avgOrderValue.growth)}
                    </span>
                  </div>
                  <Progress value={Math.abs(stats.avgOrderValue.growth)} className="h-2" />
                </div>

                <div className="pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Daily Avg Revenue</span>
                    <span className="font-medium">{formatCurrency(stats.revenue.current / parseInt(selectedPeriod))}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Daily Avg Units</span>
                    <span className="font-medium">{(stats.units.current / parseInt(selectedPeriod)).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Transaction Count</span>
                    <span className="font-medium">{velocityData.reduce((sum, day) => sum + day.transactions, 0)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg sm:text-xl">Product Performance Analysis</CardTitle>
              <CardDescription className="text-sm">Detailed metrics for top-performing products</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0">
              <div className="space-y-3">
                {productPerformance.slice(0, 10).map((item, index) => (
                  <div key={item.product.id} className="p-3 sm:p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold">{index + 1}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-medium text-sm sm:text-base truncate">{item.product.name}</h4>
                          <p className="text-xs text-muted-foreground">{item.product.category}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                        <div>
                          <p className="text-xs text-muted-foreground">Revenue</p>
                          <p className="text-sm font-bold">{formatCurrency(item.revenue)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Units</p>
                          <p className="text-sm font-bold">{item.units}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Velocity</p>
                          <p className="text-sm font-bold">{item.velocity.toFixed(1)}/day</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Stock Days</p>
                          <p className={`text-sm font-bold ${item.stockDays < 7 ? 'text-destructive' : item.stockDays < 14 ? 'text-warning' : 'text-success'}`}>
                            {item.stockDays.toFixed(0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branches" className="space-y-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg sm:text-xl">Branch Performance Comparison</CardTitle>
              <CardDescription className="text-sm">Revenue and efficiency metrics by location</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0">
              <div className="space-y-4">
                {branchComparison.map((branch, index) => (
                  <div key={branch.branch.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{branch.branch.name}</h4>
                        <p className="text-sm text-muted-foreground">{branch.branch.location}</p>
                      </div>
                      <Badge variant={index === 0 ? "default" : "secondary"}>
                        #{index + 1}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Revenue</p>
                        <p className="text-lg font-bold">{formatCurrency(branch.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Units</p>
                        <p className="text-lg font-bold">{branch.units}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Avg Order</p>
                        <p className="text-lg font-bold">{formatCurrency(branch.avgOrderValue)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Rev/SqFt</p>
                        <p className="text-lg font-bold">${branch.revenuePerSqFt.toFixed(0)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecast" className="space-y-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg sm:text-xl">Sales Forecast</CardTitle>
              <CardDescription className="text-sm">7-day revenue prediction based on historical trends</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0">
              <div className="h-64 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      strokeDasharray={(entry: any) => entry?.payload?.type === 'forecast' ? '5 5' : '0'}
                      name="Revenue ($)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                <h4 className="font-medium mb-2">Forecast Summary</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Next 7 Days</span>
                    <p className="font-bold">{formatCurrency(forecastData.filter(d => d.type === 'forecast').reduce((sum, d) => sum + d.revenue, 0))}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Daily Average</span>
                    <p className="font-bold">{formatCurrency(forecastData.filter(d => d.type === 'forecast').reduce((sum, d) => sum + d.revenue, 0) / 7)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Growth Rate</span>
                    <p className="font-bold text-success">+5.0%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StatisticalAnalytics;