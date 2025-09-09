import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  FileDown,
  Calendar,
  Building,
  Target,
  Percent,
  Calculator
} from "lucide-react";
import { branches, sales, products, suppliers, getSalesByPeriod, getBranchPerformance } from "@/data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart, Area, AreaChart, PieChart as RechartsPieChart, Cell } from "recharts";

const FinancialConsolidation = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedComparison, setSelectedComparison] = useState("previous-period");
  const [activeTab, setActiveTab] = useState("overview");

  const periodSales = getSalesByPeriod(parseInt(selectedPeriod));
  const branchPerformance = getBranchPerformance();

  // Calculate comprehensive financial metrics for each branch
  const getBranchFinancials = () => {
    return branches.map(branch => {
      const branchSales = periodSales.filter(sale => sale.branchId === branch.id);
      
      // Revenue calculations
      const totalRevenue = branchSales.reduce((sum, sale) => sum + sale.total, 0);
      const totalTransactions = branchSales.length;
      const avgTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
      
      // Cost calculations
      const totalCost = branchSales.reduce((sum, sale) => {
        const product = products.find(p => p.id === sale.productId);
        return sum + (product ? product.costPrice * sale.quantity : 0);
      }, 0);
      
      const grossProfit = totalRevenue - totalCost;
      const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
      
      // Operational costs (simulated)
      const monthlyCosts = {
        rent: 5000 + Math.random() * 3000,
        utilities: 800 + Math.random() * 400,
        salaries: 12000 + Math.random() * 5000,
        maintenance: 500 + Math.random() * 300,
        insurance: 600 + Math.random() * 200,
        other: 1000 + Math.random() * 500
      };
      
      const totalOperatingCosts = Object.values(monthlyCosts).reduce((sum, cost) => sum + cost, 0);
      const netProfit = grossProfit - (totalOperatingCosts * (parseInt(selectedPeriod) / 30));
      const netMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
      
      // Performance metrics
      const revenuePerSqFt = totalRevenue / (1500 + Math.random() * 1000); // Simulated square footage
      const salesGrowth = -10 + Math.random() * 30; // -10% to +20% growth
      
      return {
        branch,
        totalRevenue,
        totalCost,
        grossProfit,
        grossMargin,
        totalOperatingCosts: totalOperatingCosts * (parseInt(selectedPeriod) / 30),
        netProfit,
        netMargin,
        totalTransactions,
        avgTransactionValue,
        revenuePerSqFt,
        salesGrowth,
        operatingCosts: Object.fromEntries(
          Object.entries(monthlyCosts).map(([key, value]) => [key, value * (parseInt(selectedPeriod) / 30)])
        )
      };
    });
  };

  const branchFinancials = getBranchFinancials();

  // Consolidated totals
  const consolidated = {
    totalRevenue: branchFinancials.reduce((sum, branch) => sum + branch.totalRevenue, 0),
    totalCost: branchFinancials.reduce((sum, branch) => sum + branch.totalCost, 0),
    totalGrossProfit: branchFinancials.reduce((sum, branch) => sum + branch.grossProfit, 0),
    totalNetProfit: branchFinancials.reduce((sum, branch) => sum + branch.netProfit, 0),
    totalOperatingCosts: branchFinancials.reduce((sum, branch) => sum + branch.totalOperatingCosts, 0),
    totalTransactions: branchFinancials.reduce((sum, branch) => sum + branch.totalTransactions, 0)
  };

  consolidated.grossMargin = consolidated.totalRevenue > 0 ? 
    (consolidated.totalGrossProfit / consolidated.totalRevenue) * 100 : 0;
  consolidated.netMargin = consolidated.totalRevenue > 0 ? 
    (consolidated.totalNetProfit / consolidated.totalRevenue) * 100 : 0;

  // Revenue trend data (simulated)
  const getRevenueTrend = () => {
    const days = parseInt(selectedPeriod);
    const trendData = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const dailyRevenue = branchFinancials.map(branch => ({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        [branch.branch.name]: Math.round((branch.totalRevenue / days) * (0.8 + Math.random() * 0.4))
      }));
      
      if (trendData.length === 0) {
        trendData.push({ 
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          ...Object.fromEntries(branchFinancials.map(branch => [
            branch.branch.name,
            Math.round((branch.totalRevenue / days) * (0.8 + Math.random() * 0.4))
          ]))
        });
      } else {
        trendData.push(dailyRevenue[0]);
      }
    }
    
    return trendData;
  };

  const revenueTrend = getRevenueTrend();
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const formatCurrency = (amount: number) => `$${Math.round(amount).toLocaleString()}`;
  const formatPercent = (percent: number) => `${percent.toFixed(1)}%`;

  // Cost breakdown data
  const getCostBreakdown = () => {
    const costCategories = {
      'Cost of Goods': consolidated.totalCost,
      'Rent': branchFinancials.reduce((sum, b) => sum + b.operatingCosts.rent, 0),
      'Salaries': branchFinancials.reduce((sum, b) => sum + b.operatingCosts.salaries, 0),
      'Utilities': branchFinancials.reduce((sum, b) => sum + b.operatingCosts.utilities, 0),
      'Other': branchFinancials.reduce((sum, b) => sum + 
        b.operatingCosts.maintenance + b.operatingCosts.insurance + b.operatingCosts.other, 0)
    };
    
    return Object.entries(costCategories).map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      percentage: Math.round((amount / (consolidated.totalCost + consolidated.totalOperatingCosts)) * 100)
    }));
  };

  const costBreakdown = getCostBreakdown();

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Financial Consolidation</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Comprehensive financial analysis across all branches
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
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
          <Select value={selectedComparison} onValueChange={setSelectedComparison}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="previous-period">vs Previous Period</SelectItem>
              <SelectItem value="same-period-ly">vs Same Period LY</SelectItem>
              <SelectItem value="budget">vs Budget</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="w-full sm:w-auto">
            <FileDown className="mr-2 h-4 w-4" />
            <span className="sm:inline">Export Report</span>
          </Button>
        </div>
      </div>

      {/* Consolidated Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-start gap-3 sm:items-center sm:gap-2">
              <DollarSign className="h-5 w-5 text-success mt-1 sm:mt-0 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-lg sm:text-2xl font-bold truncate">{formatCurrency(consolidated.totalRevenue)}</p>
                <p className="text-xs sm:text-sm text-success">+8.2% vs previous</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-start gap-3 sm:items-center sm:gap-2">
              <TrendingUp className="h-5 w-5 text-primary mt-1 sm:mt-0 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Gross Profit</p>
                <p className="text-lg sm:text-2xl font-bold truncate">{formatCurrency(consolidated.totalGrossProfit)}</p>
                <p className="text-xs sm:text-sm text-primary">{formatPercent(consolidated.grossMargin)} margin</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-start gap-3 sm:items-center sm:gap-2">
              <Calculator className="h-5 w-5 text-secondary mt-1 sm:mt-0 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Net Profit</p>
                <p className="text-lg sm:text-2xl font-bold truncate">{formatCurrency(consolidated.totalNetProfit)}</p>
                <p className="text-xs sm:text-sm text-secondary">{formatPercent(consolidated.netMargin)} margin</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-start gap-3 sm:items-center sm:gap-2">
              <Target className="h-5 w-5 text-primary mt-1 sm:mt-0 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Avg Transaction</p>
                <p className="text-lg sm:text-2xl font-bold truncate">
                  {formatCurrency(consolidated.totalRevenue / consolidated.totalTransactions)}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">{consolidated.totalTransactions.toLocaleString()} orders</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Revenue Trend Chart */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
              Revenue Trend by Branch
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Daily revenue comparison across all locations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={250}>
                <ComposedChart data={revenueTrend.slice(-14)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    formatter={(value) => formatCurrency(Number(value))} 
                    contentStyle={{ fontSize: '12px' }}
                  />
                  {branchFinancials.map((branch, index) => (
                    <Bar
                      key={branch.branch.id}
                      dataKey={branch.branch.name}
                      stackId="revenue"
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Cost Breakdown */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <PieChart className="h-4 w-4 sm:h-5 sm:w-5" />
              Cost Structure Analysis
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Breakdown of total costs across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={250}>
                <RechartsPieChart>
                  <Tooltip 
                    formatter={(value) => formatCurrency(Number(value))} 
                    contentStyle={{ fontSize: '12px' }}
                  />
                  <RechartsPieChart data={costBreakdown}>
                    {costBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </RechartsPieChart>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 sm:mt-4 space-y-2">
              {costBreakdown.map((item, index) => (
                <div key={item.category} className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="truncate">{item.category}</span>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <span className="font-medium block sm:inline">{formatCurrency(item.amount)}</span>
                    <span className="text-muted-foreground block sm:inline sm:ml-2">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis Tabs */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-lg sm:text-xl">Detailed Financial Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
              <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 py-2 sm:px-3">
                <span className="hidden sm:inline">Branch </span>Overview
              </TabsTrigger>
              <TabsTrigger value="profitability" className="text-xs sm:text-sm px-2 py-2 sm:px-3">
                Profitability
              </TabsTrigger>
              <TabsTrigger value="costs" className="text-xs sm:text-sm px-2 py-2 sm:px-3">
                <span className="hidden sm:inline">Cost </span>Analysis
              </TabsTrigger>
              <TabsTrigger value="performance" className="text-xs sm:text-sm px-2 py-2 sm:px-3">
                Performance
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4 sm:mt-6">
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[120px]">Branch</TableHead>
                        <TableHead className="min-w-[100px]">Revenue</TableHead>
                        <TableHead className="min-w-[100px]">Gross Profit</TableHead>
                        <TableHead className="min-w-[110px]">Operating Costs</TableHead>
                        <TableHead className="min-w-[100px]">Net Profit</TableHead>
                        <TableHead className="min-w-[90px]">Transactions</TableHead>
                        <TableHead className="min-w-[90px]">Avg Ticket</TableHead>
                        <TableHead className="min-w-[80px]">Growth</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {branchFinancials.map((branch) => (
                        <TableRow key={branch.branch.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{branch.branch.name}</p>
                              <p className="text-xs text-muted-foreground">{branch.branch.location}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            {formatCurrency(branch.totalRevenue)}
                          </TableCell>
                          <TableCell className="text-success text-sm">
                            {formatCurrency(branch.grossProfit)}
                          </TableCell>
                          <TableCell className="text-destructive text-sm">
                            {formatCurrency(branch.totalOperatingCosts)}
                          </TableCell>
                          <TableCell className={`${branch.netProfit >= 0 ? "text-success font-medium" : "text-destructive font-medium"} text-sm`}>
                            {formatCurrency(branch.netProfit)}
                          </TableCell>
                          <TableCell className="text-sm">{branch.totalTransactions.toLocaleString()}</TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.avgTransactionValue)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {branch.salesGrowth >= 0 ? (
                                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-success" />
                              ) : (
                                <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                              )}
                              <span className={`text-xs sm:text-sm ${branch.salesGrowth >= 0 ? "text-success" : "text-destructive"}`}>
                                {formatPercent(branch.salesGrowth)}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="profitability" className="mt-4 sm:mt-6">
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[120px]">Branch</TableHead>
                        <TableHead className="min-w-[100px]">Revenue</TableHead>
                        <TableHead className="min-w-[80px]">COGS</TableHead>
                        <TableHead className="min-w-[110px]">Gross Margin</TableHead>
                        <TableHead className="min-w-[110px]">Operating Costs</TableHead>
                        <TableHead className="min-w-[100px]">Net Margin</TableHead>
                        <TableHead className="min-w-[100px]">Revenue/Sq Ft</TableHead>
                        <TableHead className="min-w-[140px]">Profitability Rank</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {branchFinancials
                        .sort((a, b) => b.netMargin - a.netMargin)
                        .map((branch, index) => (
                          <TableRow key={branch.branch.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium text-sm">{branch.branch.name}</p>
                                <p className="text-xs text-muted-foreground">{branch.branch.location}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{formatCurrency(branch.totalRevenue)}</TableCell>
                            <TableCell className="text-sm">{formatCurrency(branch.totalCost)}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={branch.grossMargin >= 30 ? "default" : branch.grossMargin >= 20 ? "secondary" : "destructive"}
                                className="text-xs"
                              >
                                {formatPercent(branch.grossMargin)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">{formatCurrency(branch.totalOperatingCosts)}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={branch.netMargin >= 10 ? "default" : branch.netMargin >= 5 ? "secondary" : "destructive"}
                                className="text-xs"
                              >
                                {formatPercent(branch.netMargin)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">{formatCurrency(branch.revenuePerSqFt)}</TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                                <span className="font-medium text-sm">#{index + 1}</span>
                                {index === 0 && <Badge variant="default" className="text-xs">Top Performer</Badge>}
                                {index === branchFinancials.length - 1 && <Badge variant="destructive" className="text-xs">Needs Attention</Badge>}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="costs" className="mt-4 sm:mt-6">
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[120px]">Branch</TableHead>
                        <TableHead className="min-w-[80px]">Rent</TableHead>
                        <TableHead className="min-w-[90px]">Salaries</TableHead>
                        <TableHead className="min-w-[80px]">Utilities</TableHead>
                        <TableHead className="min-w-[100px]">Maintenance</TableHead>
                        <TableHead className="min-w-[90px]">Insurance</TableHead>
                        <TableHead className="min-w-[70px]">Other</TableHead>
                        <TableHead className="min-w-[100px]">Total OpEx</TableHead>
                        <TableHead className="min-w-[100px]">OpEx Ratio</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {branchFinancials.map((branch) => (
                        <TableRow key={branch.branch.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{branch.branch.name}</p>
                              <p className="text-xs text-muted-foreground">{branch.branch.location}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.operatingCosts.rent)}</TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.operatingCosts.salaries)}</TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.operatingCosts.utilities)}</TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.operatingCosts.maintenance)}</TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.operatingCosts.insurance)}</TableCell>
                          <TableCell className="text-sm">{formatCurrency(branch.operatingCosts.other)}</TableCell>
                          <TableCell className="font-medium text-sm">
                            {formatCurrency(branch.totalOperatingCosts)}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={
                                (branch.totalOperatingCosts / branch.totalRevenue) < 0.3 ? "default" :
                                (branch.totalOperatingCosts / branch.totalRevenue) < 0.4 ? "secondary" : "destructive"
                              }
                              className="text-xs"
                            >
                              {formatPercent((branch.totalOperatingCosts / branch.totalRevenue) * 100)}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="mt-6">
              <div className="grid gap-6 md:grid-cols-2">
                {branchFinancials.map((branch) => (
                  <Card key={branch.branch.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{branch.branch.name}</CardTitle>
                      <CardDescription>{branch.branch.location}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Revenue</span>
                              <span className="font-medium">{formatCurrency(branch.totalRevenue)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Gross Margin</span>
                              <span className="font-medium">{formatPercent(branch.grossMargin)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Net Margin</span>
                              <span className={`font-medium ${branch.netMargin >= 0 ? 'text-success' : 'text-destructive'}`}>
                                {formatPercent(branch.netMargin)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Transactions</span>
                              <span className="font-medium">{branch.totalTransactions.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Avg Ticket</span>
                              <span className="font-medium">{formatCurrency(branch.avgTransactionValue)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Sales Growth</span>
                              <div className="flex items-center gap-1">
                                {branch.salesGrowth >= 0 ? (
                                  <TrendingUp className="h-3 w-3 text-success" />
                                ) : (
                                  <TrendingDown className="h-3 w-3 text-destructive" />
                                )}
                                <span className={`text-sm font-medium ${branch.salesGrowth >= 0 ? 'text-success' : 'text-destructive'}`}>
                                  {formatPercent(branch.salesGrowth)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinancialConsolidation;