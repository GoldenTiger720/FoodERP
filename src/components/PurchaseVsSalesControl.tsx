import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Package, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle, 
  DollarSign,
  RotateCcw,
  Clock,
  ShoppingCart,
  FileDown,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { products, sales, stockLevels, branches, getSalesByPeriod } from "@/data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from "recharts";

const PurchaseVsSalesControl = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("turnover");
  const itemsPerPage = 15;

  const periodSales = getSalesByPeriod(parseInt(selectedPeriod));

  // Calculate inventory turnover and control metrics
  const getInventoryControl = () => {
    return products.slice(0, 100).map(product => {
      // Calculate total current stock across all branches
      const totalCurrentStock = branches.reduce((sum, branch) => {
        const stock = stockLevels.find(sl => 
          sl.productId === product.id && sl.branchId === branch.id
        );
        return sum + (stock?.currentStock || 0);
      }, 0);

      // Calculate sales data for this product
      const productSales = periodSales.filter(sale => sale.productId === product.id);
      const totalSold = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
      const totalRevenue = productSales.reduce((sum, sale) => sum + sale.total, 0);
      
      // Calculate metrics
      const avgDailySales = totalSold / parseInt(selectedPeriod);
      const daysOfInventory = avgDailySales > 0 ? totalCurrentStock / avgDailySales : 999;
      const inventoryValue = totalCurrentStock * product.costPrice;
      const turnoverRatio = totalSold > 0 ? totalSold / (totalCurrentStock || 1) : 0;
      
      // Determine status
      let status = "normal";
      let statusColor = "default";
      
      if (totalCurrentStock === 0) {
        status = "out-of-stock";
        statusColor = "destructive";
      } else if (daysOfInventory > 90) {
        status = "slow-moving";
        statusColor = "destructive";
      } else if (daysOfInventory > 60) {
        status = "overstocked";
        statusColor = "secondary";
      } else if (daysOfInventory < 7) {
        status = "low-stock";
        statusColor = "secondary";
      }

      // Calculate suggested order quantity
      const optimalDaysStock = 30; // 30 days of stock
      const suggestedOrder = Math.max(0, (avgDailySales * optimalDaysStock) - totalCurrentStock);

      return {
        product,
        totalCurrentStock,
        totalSold,
        totalRevenue,
        avgDailySales,
        daysOfInventory: Math.round(daysOfInventory),
        inventoryValue,
        turnoverRatio,
        status,
        statusColor,
        suggestedOrder: Math.round(suggestedOrder),
        capitalTiedUp: inventoryValue,
        salesVelocity: avgDailySales
      };
    });
  };

  const inventoryData = getInventoryControl();

  // Filter and sort data
  const filteredData = inventoryData
    .filter(item =>
      item.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.product.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "turnover":
          return b.turnoverRatio - a.turnoverRatio;
        case "days-inventory":
          return b.daysOfInventory - a.daysOfInventory;
        case "capital":
          return b.capitalTiedUp - a.capitalTiedUp;
        case "velocity":
          return b.salesVelocity - a.salesVelocity;
        default:
          return 0;
      }
    });

  // Pagination
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Summary calculations
  const totalCapitalTiedUp = inventoryData.reduce((sum, item) => sum + item.capitalTiedUp, 0);
  const slowMovingItems = inventoryData.filter(item => item.status === "slow-moving").length;
  const overStockedItems = inventoryData.filter(item => item.status === "overstocked").length;
  const outOfStockItems = inventoryData.filter(item => item.status === "out-of-stock").length;

  // Chart data
  const categoryAnalysis = () => {
    const categoryStats = new Map();
    
    inventoryData.forEach(item => {
      const category = item.product.category;
      const current = categoryStats.get(category) || {
        totalValue: 0,
        avgTurnover: 0,
        count: 0,
        slowMoving: 0
      };
      
      current.totalValue += item.capitalTiedUp;
      current.avgTurnover += item.turnoverRatio;
      current.count += 1;
      if (item.status === "slow-moving" || item.status === "overstocked") {
        current.slowMoving += 1;
      }
      
      categoryStats.set(category, current);
    });
    
    return Array.from(categoryStats.entries()).map(([category, stats]) => ({
      category,
      value: Math.round(stats.totalValue),
      avgTurnover: Math.round((stats.avgTurnover / stats.count) * 100) / 100,
      slowMovingPercent: Math.round((stats.slowMoving / stats.count) * 100)
    })).sort((a, b) => b.value - a.value);
  };

  const turnoverTrend = () => {
    // Simulate turnover trend over the past periods
    const periods = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    return periods.map((period, index) => ({
      period,
      turnover: Math.round((2.5 + Math.random() * 1.5) * 100) / 100,
      efficiency: Math.round((0.75 + Math.random() * 0.2) * 100)
    }));
  };

  const categoryData = categoryAnalysis();
  const trendData = turnoverTrend();

  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "out-of-stock": return "Out of Stock";
      case "low-stock": return "Low Stock";
      case "slow-moving": return "Slow Moving";
      case "overstocked": return "Overstocked";
      default: return "Normal";
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Purchase vs Sales Control</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Inventory turnover analysis and capital optimization
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <FileDown className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Export Report</span>
            <span className="sm:hidden">Export</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Capital Tied Up</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {formatCurrency(totalCapitalTiedUp)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-warning flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Slow Moving</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">{slowMovingItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-secondary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Overstocked</p>
                <p className="text-lg sm:text-2xl font-bold">{overStockedItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-destructive flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Out of Stock</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive">{outOfStockItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
              Inventory Turnover Trend
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Weekly turnover ratio and efficiency</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[250px] lg:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="period" 
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    yAxisId="turnover" 
                    orientation="left"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    yAxisId="efficiency" 
                    orientation="right"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Line
                    yAxisId="turnover"
                    type="monotone"
                    dataKey="turnover"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    name="Turnover Ratio"
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    yAxisId="efficiency"
                    type="monotone"
                    dataKey="efficiency"
                    stroke="hsl(var(--success))"
                    strokeWidth={2}
                    name="Efficiency %"
                    dot={{ fill: "hsl(var(--success))", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Package className="h-4 w-4 sm:h-5 sm:w-5" />
              Capital by Category
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Inventory value and turnover by category</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[250px] lg:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="category" 
                    angle={-45} 
                    textAnchor="end" 
                    height={60}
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
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Control Table */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">Inventory Control Analysis</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Detailed turnover and optimization recommendations</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:gap-4 sm:space-y-0 mb-4 sm:mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>
            <div className="flex space-x-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="turnover">Sort by Turnover</SelectItem>
                  <SelectItem value="days-inventory">Days of Inventory</SelectItem>
                  <SelectItem value="capital">Capital Tied Up</SelectItem>
                  <SelectItem value="velocity">Sales Velocity</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="px-3">
                <Filter className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Filters</span>
                <span className="sm:hidden">Filter</span>
              </Button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Sold (Period)</TableHead>
                  <TableHead>Days of Inventory</TableHead>
                  <TableHead>Turnover Ratio</TableHead>
                  <TableHead>Capital Tied Up</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Suggested Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((item) => (
                  <TableRow key={item.product.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">{item.product.category}</p>
                      </div>
                    </TableCell>
                    <TableCell>{item.totalCurrentStock} {item.product.unit}</TableCell>
                    <TableCell>{item.totalSold}</TableCell>
                    <TableCell>
                      <span className={
                        item.daysOfInventory > 90 ? "text-destructive font-medium" :
                        item.daysOfInventory > 60 ? "text-warning font-medium" :
                        item.daysOfInventory < 7 ? "text-warning font-medium" :
                        "text-foreground"
                      }>
                        {item.daysOfInventory === 999 ? "∞" : item.daysOfInventory}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {item.turnoverRatio > 2 ? (
                          <TrendingUp className="h-4 w-4 text-success" />
                        ) : item.turnoverRatio < 0.5 ? (
                          <TrendingDown className="h-4 w-4 text-destructive" />
                        ) : (
                          <RotateCcw className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span>{item.turnoverRatio.toFixed(2)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(item.capitalTiedUp)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.statusColor as "default" | "secondary" | "destructive" | "outline"}>
                        {getStatusLabel(item.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.suggestedOrder > 0 ? (
                        <span className="text-primary font-medium">
                          {item.suggestedOrder} {item.product.unit}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card Layout */}
          <div className="lg:hidden space-y-3">
            {currentData.map((item) => (
              <Card key={item.product.id} className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate" title={item.product.name}>{item.product.name}</h3>
                      <p className="text-xs text-muted-foreground">{item.product.category}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant={item.statusColor as "default" | "secondary" | "destructive" | "outline"} className="text-xs">
                        {getStatusLabel(item.status)}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground">Current Stock:</span>
                      <p className="font-medium">{item.totalCurrentStock} {item.product.unit}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Sold (Period):</span>
                      <p className="font-medium">{item.totalSold}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Days Inventory:</span>
                      <p className={`font-medium ${
                        item.daysOfInventory > 90 ? "text-destructive" :
                        item.daysOfInventory > 60 ? "text-warning" :
                        item.daysOfInventory < 7 ? "text-warning" :
                        "text-foreground"
                      }`}>
                        {item.daysOfInventory === 999 ? "∞" : item.daysOfInventory}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Capital Tied:</span>
                      <p className="font-medium">{formatCurrency(item.capitalTiedUp)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Turnover:</span>
                      <div className="flex items-center gap-1">
                        {item.turnoverRatio > 2 ? (
                          <TrendingUp className="h-3 w-3 text-success" />
                        ) : item.turnoverRatio < 0.5 ? (
                          <TrendingDown className="h-3 w-3 text-destructive" />
                        ) : (
                          <RotateCcw className="h-3 w-3 text-muted-foreground" />
                        )}
                        <span className="text-xs font-medium">{item.turnoverRatio.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground">Suggested Order:</span>
                      <p className="text-xs font-medium">
                        {item.suggestedOrder > 0 ? (
                          <span className="text-primary">
                            {item.suggestedOrder} {item.product.unit}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mt-4 sm:mt-6">
              <div className="flex items-center justify-center sm:justify-start">
                <span className="text-xs sm:text-sm text-muted-foreground">
                  Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} products
                </span>
              </div>
              
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-2 sm:px-3"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline ml-1">Previous</span>
                </Button>
                
                <div className="flex items-center gap-1">
                  {/* Show simplified pagination on mobile */}
                  <div className="sm:hidden flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{currentPage} / {totalPages}</span>
                  </div>
                  
                  {/* Full pagination on desktop */}
                  <div className="hidden sm:flex items-center gap-1">
                    {/* First page */}
                    {currentPage > 3 && (
                      <>
                        <Button
                          variant={1 === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(1)}
                          className="w-9 h-9 p-0"
                        >
                          1
                        </Button>
                        {currentPage > 4 && <span className="px-2">...</span>}
                      </>
                    )}
                    
                    {/* Current page range */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => 
                        page >= Math.max(1, currentPage - 2) && 
                        page <= Math.min(totalPages, currentPage + 2)
                      )
                      .map(page => (
                        <Button
                          key={page}
                          variant={page === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-9 h-9 p-0"
                        >
                          {page}
                        </Button>
                      ))
                    }
                    
                    {/* Last page */}
                    {currentPage < totalPages - 2 && (
                      <>
                        {currentPage < totalPages - 3 && <span className="px-2">...</span>}
                        <Button
                          variant={totalPages === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          className="w-9 h-9 p-0"
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-2 sm:px-3"
                >
                  <span className="hidden sm:inline mr-1">Next</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchaseVsSalesControl;