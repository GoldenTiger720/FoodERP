import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  FileDown,
  Calculator,
  CreditCard,
  Banknote,
  ArrowUpRight,
  ArrowDownRight,
  Settings
} from "lucide-react";
import { branches, sales, products, suppliers, getSalesByPeriod } from "@/data/mockData";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart, Bar } from "recharts";

const CashFlowProjection = () => {
  const [projectionPeriod, setProjectionPeriod] = useState("90");
  const [scenarioType, setScenarioType] = useState("realistic");
  const [activeTab, setActiveTab] = useState("forecast");
  const [showSettings, setShowSettings] = useState(false);

  // Configurable parameters
  const [assumptions, setAssumptions] = useState({
    salesGrowthRate: 2.5, // Monthly growth %
    seasonalityFactor: 1.1, // Peak season multiplier
    collectionPeriod: 7, // Days for receivables
    paymentPeriod: 30, // Days for payables
    inventoryTurnover: 12, // Times per year
    fixedCosts: {
      rent: 15000,
      salaries: 45000,
      utilities: 3500,
      insurance: 2000,
      maintenance: 1500,
      other: 2000
    }
  });

  const historicalSales = getSalesByPeriod(90);
  
  // Calculate historical cash flow patterns
  const getHistoricalCashFlow = () => {
    const weeklySales = [];
    for (let i = 12; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7));
      
      const weekSales = historicalSales.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate >= weekStart && saleDate < new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
      });
      
      const weeklyRevenue = weekSales.reduce((sum, sale) => sum + sale.total, 0);
      const weeklyCost = weekSales.reduce((sum, sale) => {
        const product = products.find(p => p.id === sale.productId);
        return sum + (product ? product.costPrice * sale.quantity : 0);
      }, 0);
      
      weeklySales.push({
        week: `Week ${13 - i}`,
        date: weekStart.toISOString().split('T')[0],
        revenue: weeklyRevenue,
        costs: weeklyCost,
        netCashFlow: weeklyRevenue - weeklyCost - (Object.values(assumptions.fixedCosts).reduce((a, b) => a + b, 0) / 4.33) // Weekly fixed costs
      });
    }
    return weeklySales;
  };

  // Generate cash flow projections
  const generateProjections = () => {
    const projections = [];
    const historicalData = getHistoricalCashFlow();
    const avgWeeklyRevenue = historicalData.reduce((sum, week) => sum + week.revenue, 0) / historicalData.length;
    const avgWeeklyCosts = historicalData.reduce((sum, week) => sum + week.costs, 0) / historicalData.length;
    
    let cumulativeCash = 25000; // Starting cash position
    const weeks = Math.ceil(parseInt(projectionPeriod) / 7);
    
    for (let i = 1; i <= weeks; i++) {
      const weekDate = new Date();
      weekDate.setDate(weekDate.getDate() + (i * 7));
      
      // Apply growth rate and seasonality
      let projectedRevenue = avgWeeklyRevenue * (1 + (assumptions.salesGrowthRate / 100) * (i / 4.33));
      
      // Apply scenario adjustments
      const scenarioMultipliers = {
        conservative: 0.85,
        realistic: 1.0,
        optimistic: 1.15
      };
      projectedRevenue *= scenarioMultipliers[scenarioType as keyof typeof scenarioMultipliers];
      
      // Apply seasonality (simulate higher sales in certain periods)
      if (i % 4 === 0) { // Every 4th week is "peak"
        projectedRevenue *= assumptions.seasonalityFactor;
      }
      
      const projectedCosts = avgWeeklyCosts * (projectedRevenue / avgWeeklyRevenue);
      const weeklyFixedCosts = Object.values(assumptions.fixedCosts).reduce((a, b) => a + b, 0) / 4.33;
      
      // Calculate accounts receivable and payable effects
      const cashFromSales = projectedRevenue * (7 / (7 + assumptions.collectionPeriod));
      const cashForCosts = projectedCosts * (assumptions.paymentPeriod / (assumptions.paymentPeriod + 7));
      
      const weeklyNetCash = cashFromSales - cashForCosts - weeklyFixedCosts;
      cumulativeCash += weeklyNetCash;
      
      projections.push({
        week: `Week ${i}`,
        date: weekDate.toISOString().split('T')[0],
        dateLabel: weekDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        projectedRevenue: Math.round(projectedRevenue),
        projectedCosts: Math.round(projectedCosts),
        fixedCosts: Math.round(weeklyFixedCosts),
        cashInflow: Math.round(cashFromSales),
        cashOutflow: Math.round(cashForCosts + weeklyFixedCosts),
        netCashFlow: Math.round(weeklyNetCash),
        cumulativeCash: Math.round(cumulativeCash),
        cashPosition: cumulativeCash >= 0 ? 'positive' : 'negative'
      });
    }
    
    return projections;
  };

  const cashFlowProjections = generateProjections();
  const historicalData = getHistoricalCashFlow();

  // Combine historical and projected data for charts
  const combinedData = [
    ...historicalData.map(item => ({
      ...item,
      type: 'historical',
      cumulativeCash: 25000 + item.netCashFlow // Simulated cumulative
    })),
    ...cashFlowProjections.map(item => ({
      ...item,
      type: 'projected'
    }))
  ];

  // Calculate key metrics
  const totalProjectedInflow = cashFlowProjections.reduce((sum, week) => sum + week.cashInflow, 0);
  const totalProjectedOutflow = cashFlowProjections.reduce((sum, week) => sum + week.cashOutflow, 0);
  const netProjectedCashFlow = totalProjectedInflow - totalProjectedOutflow;
  const minCashPosition = Math.min(...cashFlowProjections.map(w => w.cumulativeCash));
  const maxCashPosition = Math.max(...cashFlowProjections.map(w => w.cumulativeCash));
  const negativeWeeks = cashFlowProjections.filter(w => w.cumulativeCash < 0).length;

  // Upcoming major cash events (simulated)
  const upcomingEvents = [
    {
      id: 1,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      type: 'outflow',
      description: 'Supplier Payment - Fresh Produce Co.',
      amount: 12500,
      category: 'supplier'
    },
    {
      id: 2,
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      type: 'inflow',
      description: 'Insurance Claim Settlement',
      amount: 5000,
      category: 'other'
    },
    {
      id: 3,
      date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      type: 'outflow',
      description: 'Equipment Lease Payment',
      amount: 8500,
      category: 'equipment'
    },
    {
      id: 4,
      date: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
      type: 'inflow',
      description: 'Seasonal Sales Boost Expected',
      amount: 18000,
      category: 'sales'
    }
  ];

  const formatCurrency = (amount: number) => `$${Math.round(amount).toLocaleString()}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Cash Flow Projection</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Forecast cash position and identify potential funding needs
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2">
          <div className="flex gap-2">
            <Select value={projectionPeriod} onValueChange={setProjectionPeriod}>
              <SelectTrigger className="flex-1 sm:w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="60">60 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
                <SelectItem value="180">6 Months</SelectItem>
              </SelectContent>
            </Select>
            <Select value={scenarioType} onValueChange={setScenarioType}>
              <SelectTrigger className="flex-1 sm:w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="conservative">Conservative</SelectItem>
                <SelectItem value="realistic">Realistic</SelectItem>
                <SelectItem value="optimistic">Optimistic</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowSettings(!showSettings)} className="flex-1 sm:flex-none">
              <Settings className="mr-2 h-4 w-4" />
              <span className="sm:inline">Settings</span>
            </Button>
            <Button variant="outline" className="flex-1 sm:flex-none">
              <FileDown className="mr-2 h-4 w-4" />
              <span className="sm:inline">Export</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex-shrink-0">
                <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 text-success" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Projected Inflow</p>
                <p className="text-lg sm:text-2xl font-bold text-success truncate">
                  {formatCurrency(totalProjectedInflow)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex-shrink-0">
                <ArrowDownRight className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Projected Outflow</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive truncate">
                  {formatCurrency(totalProjectedOutflow)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex-shrink-0">
                <Calculator className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Net Cash Flow</p>
                <p className={`text-lg sm:text-2xl font-bold truncate ${netProjectedCashFlow >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {formatCurrency(netProjectedCashFlow)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex-shrink-0">
                {minCashPosition < 0 ? (
                  <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />
                ) : (
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-success" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground">Min Cash Position</p>
                <p className={`text-lg sm:text-2xl font-bold truncate ${minCashPosition >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {formatCurrency(minCashPosition)}
                </p>
                {negativeWeeks > 0 && (
                  <p className="text-xs sm:text-sm text-destructive">{negativeWeeks} weeks negative</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assumptions Settings */}
      {showSettings && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Projection Assumptions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <Label htmlFor="growth-rate" className="text-sm font-medium">Monthly Sales Growth Rate (%)</Label>
                  <Input
                    id="growth-rate"
                    type="number"
                    value={assumptions.salesGrowthRate}
                    onChange={(e) => setAssumptions(prev => ({ 
                      ...prev, 
                      salesGrowthRate: parseFloat(e.target.value) 
                    }))}
                    step="0.1"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="collection-period" className="text-sm font-medium">Collection Period (Days)</Label>
                  <Input
                    id="collection-period"
                    type="number"
                    value={assumptions.collectionPeriod}
                    onChange={(e) => setAssumptions(prev => ({ 
                      ...prev, 
                      collectionPeriod: parseInt(e.target.value) 
                    }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="payment-period" className="text-sm font-medium">Payment Period (Days)</Label>
                  <Input
                    id="payment-period"
                    type="number"
                    value={assumptions.paymentPeriod}
                    onChange={(e) => setAssumptions(prev => ({ 
                      ...prev, 
                      paymentPeriod: parseInt(e.target.value) 
                    }))}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4">
                <h4 className="text-sm sm:text-base font-medium">Monthly Fixed Costs</h4>
                <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-1">
                  {Object.entries(assumptions.fixedCosts).map(([key, value]) => (
                    <div key={key}>
                      <Label htmlFor={key} className="text-sm font-medium">
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </Label>
                      <Input
                        id={key}
                        type="number"
                        value={value}
                        onChange={(e) => setAssumptions(prev => ({
                          ...prev,
                          fixedCosts: {
                            ...prev.fixedCosts,
                            [key]: parseInt(e.target.value)
                          }
                        }))}
                        className="mt-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cash Flow Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="truncate">Cash Flow Forecast</span>
          </CardTitle>
          <CardDescription className="text-sm">
            Historical data and {projectionPeriod}-day projection ({scenarioType} scenario)
          </CardDescription>
        </CardHeader>
        <CardContent className="p-2 sm:p-6">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px] sm:min-w-0">
              <ResponsiveContainer width="100%" height={300} className="sm:!h-[400px]">
                <ComposedChart data={combinedData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 10 }}
                    className="sm:text-xs"
                    interval="preserveStartEnd"
                  />
                  <YAxis yAxisId="flow" orientation="left" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="cumulative" orientation="right" tick={{ fontSize: 10 }} />
                  <Tooltip 
                    formatter={(value, name) => [formatCurrency(Number(value)), name]}
                    labelFormatter={(label) => `Period: ${label}`}
                    contentStyle={{ fontSize: '12px' }}
                  />
                  
                  {/* Historical data */}
                  <Bar
                    yAxisId="flow"
                    dataKey="netCashFlow"
                    name="Historical Net Cash Flow"
                    fill="hsl(var(--muted))"
                    opacity={0.7}
                  />
                  
                  {/* Projected cash flow */}
                  <Area
                    yAxisId="flow"
                    type="monotone"
                    dataKey="netCashFlow"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.2}
                    name="Projected Net Cash Flow"
                  />
                  
                  {/* Cumulative cash position */}
                  <Line
                    yAxisId="cumulative"
                    type="monotone"
                    dataKey="cumulativeCash"
                    stroke="hsl(var(--success))"
                    strokeWidth={2}
                    name="Cumulative Cash Position"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Upcoming Cash Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
              Upcoming Cash Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex flex-col sm:flex-row items-start gap-3 p-3 rounded-lg border">
                  <div className="flex items-start gap-3 flex-1 w-full sm:w-auto">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      event.type === 'inflow' ? 'bg-success/10' : 'bg-destructive/10'
                    }`}>
                      {event.type === 'inflow' ? (
                        <ArrowUpRight className="h-4 w-4 text-success" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{event.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {event.date.toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2">
                    <p className={`font-bold text-sm sm:text-base ${event.type === 'inflow' ? 'text-success' : 'text-destructive'}`}>
                      {event.type === 'inflow' ? '+' : '-'}{formatCurrency(event.amount)}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      {event.category}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Breakdown Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Next 4 Weeks Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {cashFlowProjections.slice(0, 4).map((week, index) => (
                <div key={week.week} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm sm:text-base">{week.week}</span>
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      {formatDate(week.date)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm">
                    <div>
                      <p className="text-muted-foreground">Inflow</p>
                      <p className="font-medium text-success truncate">
                        {formatCurrency(week.cashInflow)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Outflow</p>
                      <p className="font-medium text-destructive truncate">
                        {formatCurrency(week.cashOutflow)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Net</p>
                      <p className={`font-medium truncate ${week.netCashFlow >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {formatCurrency(week.netCashFlow)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-muted-foreground">Cash Position:</span>
                      <span className={`font-medium ${week.cumulativeCash >= 0 ? 'text-success' : 'text-destructive'}`}>
                        {formatCurrency(week.cumulativeCash)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Projection Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Detailed Cash Flow Projection</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6">
          {/* Mobile Card Layout */}
          <div className="block sm:hidden">
            <div className="space-y-3 p-4">
              {cashFlowProjections.slice(0, 8).map((week) => (
                <div key={week.week} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{week.week}</h4>
                    <span className="text-sm text-muted-foreground">{formatDate(week.date)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Revenue</p>
                      <p className="font-medium">{formatCurrency(week.projectedRevenue)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Cash Inflow</p>
                      <p className="font-medium text-success">{formatCurrency(week.cashInflow)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Operating Costs</p>
                      <p className="font-medium">{formatCurrency(week.projectedCosts)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Fixed Costs</p>
                      <p className="font-medium">{formatCurrency(week.fixedCosts)}</p>
                    </div>
                  </div>
                  <div className="border-t pt-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">Net Cash Flow</p>
                        <p className={`font-medium ${week.netCashFlow >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {formatCurrency(week.netCashFlow)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Cash Position</p>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${week.cumulativeCash >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {formatCurrency(week.cumulativeCash)}
                          </span>
                          {week.cumulativeCash < 0 && (
                            <AlertTriangle className="h-3 w-3 text-destructive" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Desktop Table Layout */}
          <div className="hidden sm:block">
            <div className="overflow-x-auto">
              <div className="border rounded-lg min-w-[800px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Period</TableHead>
                      <TableHead className="w-24">Date</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Cash Inflow</TableHead>
                      <TableHead className="text-right">Operating Costs</TableHead>
                      <TableHead className="text-right">Fixed Costs</TableHead>
                      <TableHead className="text-right">Total Outflow</TableHead>
                      <TableHead className="text-right">Net Cash Flow</TableHead>
                      <TableHead className="text-right">Cash Position</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cashFlowProjections.slice(0, 12).map((week) => (
                      <TableRow key={week.week}>
                        <TableCell className="font-medium">{week.week}</TableCell>
                        <TableCell className="text-sm">{formatDate(week.date)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(week.projectedRevenue)}</TableCell>
                        <TableCell className="text-right text-success font-medium">
                          {formatCurrency(week.cashInflow)}
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(week.projectedCosts)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(week.fixedCosts)}</TableCell>
                        <TableCell className="text-right text-destructive font-medium">
                          {formatCurrency(week.cashOutflow)}
                        </TableCell>
                        <TableCell className={`text-right ${week.netCashFlow >= 0 ? "text-success font-medium" : "text-destructive font-medium"}`}>
                          {formatCurrency(week.netCashFlow)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className={week.cumulativeCash >= 0 ? "text-success font-medium" : "text-destructive font-medium"}>
                              {formatCurrency(week.cumulativeCash)}
                            </span>
                            {week.cumulativeCash < 0 && (
                              <AlertTriangle className="h-4 w-4 text-destructive" />
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
          
          {cashFlowProjections.length > 12 && (
            <div className="text-center mt-4 p-4 sm:p-0">
              <Button variant="outline" className="w-full sm:w-auto">
                View Full Projection ({cashFlowProjections.length} weeks)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CashFlowProjection;