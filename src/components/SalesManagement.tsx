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
  ShoppingCart, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  FileDown,
  Search,
  Filter,
  Eye,
  BarChart3,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import MetricCard from "./MetricCard";
import { sales, products, branches, suppliers, getSalesByPeriod, getBranchPerformance } from "@/data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from "recharts";

const SalesManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const periodSales = getSalesByPeriod(parseInt(selectedPeriod));
  const branchPerformance = getBranchPerformance();

  // Calculate key metrics
  const totalRevenue = periodSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalTransactions = periodSales.length;
  const averageTicket = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  const previousPeriodSales = getSalesByPeriod(parseInt(selectedPeriod) * 2).slice(parseInt(selectedPeriod));
  const previousRevenue = previousPeriodSales.reduce((sum, sale) => sum + sale.total, 0);
  const revenueGrowth = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;

  // Sales trend data for charts
  const getSalesTrendData = () => {
    const days = parseInt(selectedPeriod);
    const trendData = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayKey = date.toISOString().split('T')[0];
      
      const daySales = periodSales.filter(sale => 
        sale.date.split('T')[0] === dayKey
      );
      
      const dayRevenue = daySales.reduce((sum, sale) => sum + sale.total, 0);
      const dayTransactions = daySales.length;
      
      trendData.push({
        date: dayKey,
        dateLabel: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.round(dayRevenue),
        transactions: dayTransactions,
        averageTicket: dayTransactions > 0 ? Math.round((dayRevenue / dayTransactions) * 100) / 100 : 0
      });
    }
    
    return trendData;
  };

  const salesTrendData = getSalesTrendData();

  // Top selling products
  const getTopSellingProducts = () => {
    const productSales = new Map();
    
    periodSales.forEach(sale => {
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        const current = productSales.get(sale.productId) || {
          product,
          totalSales: 0,
          quantity: 0,
          transactions: 0
        };
        current.totalSales += sale.total;
        current.quantity += sale.quantity;
        current.transactions += 1;
        productSales.set(sale.productId, current);
      }
    });
    
    return Array.from(productSales.values())
      .sort((a, b) => b.totalSales - a.totalSales)
      .slice(0, 10);
  };

  const topProducts = getTopSellingProducts();

  // Sales by category
  const getSalesByCategory = () => {
    const categorySales = new Map();
    
    periodSales.forEach(sale => {
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        const current = categorySales.get(product.category) || 0;
        categorySales.set(product.category, current + sale.total);
      }
    });
    
    return Array.from(categorySales.entries())
      .map(([category, total]) => ({ category, total: Math.round(total) }))
      .sort((a, b) => b.total - a.total);
  };

  const categoryData = getSalesByCategory();

  // Recent transactions
  const recentTransactions = periodSales
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20)
    .map(sale => {
      const product = products.find(p => p.id === sale.productId);
      const branch = branches.find(b => b.id === sale.branchId);
      return {
        ...sale,
        productName: product?.name || "Unknown Product",
        branchName: branch?.name || "Unknown Branch",
        profit: product ? (sale.unitPrice - product.costPrice) * sale.quantity : 0
      };
    });

  const filteredTransactions = recentTransactions.filter(transaction =>
    transaction.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.branchName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalItems = filteredTransactions.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = filteredTransactions.slice(startIndex, endIndex);

  // Reset to first page when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Sales Management</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Comprehensive sales reporting and analytics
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
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <FileDown className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Export Report</span>
            <span className="sm:hidden">Export</span>
          </Button>
          <Button size="sm" className="w-full sm:w-auto">
            <BarChart3 className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Advanced Analytics</span>
            <span className="sm:hidden">Analytics</span>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          change={revenueGrowth}
          icon={DollarSign}
          variant="success"
        />
        <MetricCard
          title="Total Transactions"
          value={totalTransactions.toLocaleString()}
          change={8.2}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Average Ticket"
          value={`$${averageTicket.toFixed(2)}`}
          change={3.1}
          icon={TrendingUp}
        />
        <MetricCard
          title="Daily Average"
          value={`$${Math.round(totalRevenue / parseInt(selectedPeriod)).toLocaleString()}`}
          change={12.5}
          icon={Calendar}
          variant="success"
        />
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Sales Trend Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Sales Trend Analysis
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Daily revenue and transaction volume</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[300px] lg:h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrendData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    yAxisId="revenue" 
                    orientation="left" 
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <YAxis 
                    yAxisId="transactions" 
                    orientation="right" 
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'revenue' ? `$${value.toLocaleString()}` : value,
                      name === 'revenue' ? 'Revenue' : 'Transactions'
                    ]}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Area
                    yAxisId="revenue"
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.3}
                    name="revenue"
                  />
                  <Bar
                    yAxisId="transactions"
                    dataKey="transactions"
                    fill="hsl(var(--accent))"
                    opacity={0.7}
                    name="transactions"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Branch Performance */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Branch Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue comparison by location</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {branchPerformance.map((branch, index) => (
              <div key={branch.branch.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-primary/10 text-xs sm:text-sm font-medium flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm sm:text-base truncate">{branch.branch.name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">{branch.totalOrders} orders</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm sm:text-base">${branch.totalRevenue.toLocaleString()}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Avg: ${branch.averageTicket}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Sales by Category */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Sales by Category</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Revenue breakdown by product category</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {categoryData.slice(0, 8).map((item, index) => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div 
                      className="w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: `hsl(var(--chart-${(index % 5) + 1}))` }}
                    />
                    <span className="text-xs sm:text-sm truncate">{item.category}</span>
                  </div>
                  <span className="font-medium text-xs sm:text-sm flex-shrink-0">${item.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Selling Products */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Top Selling Products
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Best performers by revenue and volume</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {topProducts.map((item, index) => (
                <div key={item.product.id} className="flex items-center justify-between p-2 sm:p-3 rounded-lg border">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-primary/10 text-xs sm:text-sm font-medium flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm sm:text-base truncate">{item.product.name}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {item.quantity} units • {item.transactions} transactions
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-sm sm:text-base">${Math.round(item.totalSales).toLocaleString()}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      ${(item.totalSales / item.quantity).toFixed(2)}/unit
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">Recent Transactions</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Latest sales across all branches</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:gap-4 sm:space-y-0 mb-4 sm:mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              <Filter className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
              <span className="sm:hidden">Filter</span>
            </Button>
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Profit</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {new Date(transaction.date).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(transaction.date).toLocaleTimeString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{transaction.productName}</TableCell>
                    <TableCell>{transaction.branchName}</TableCell>
                    <TableCell>{transaction.quantity}</TableCell>
                    <TableCell>${transaction.unitPrice.toFixed(2)}</TableCell>
                    <TableCell className="font-medium">
                      ${transaction.total.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <span className={transaction.profit > 0 ? "text-success" : "text-destructive"}>
                        ${transaction.profit.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card Layout */}
          <div className="lg:hidden space-y-3">
            {currentTransactions.map((transaction) => (
              <Card key={transaction.id} className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate">{transaction.productName}</h3>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString()} • {new Date(transaction.date).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Branch:</span>
                      <p className="font-medium truncate">{transaction.branchName}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Quantity:</span>
                      <p className="font-medium">{transaction.quantity}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Unit Price:</span>
                      <p className="font-medium">${transaction.unitPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total:</span>
                      <p className="font-medium">${transaction.total.toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Profit:</span>
                      <span className={`text-sm font-medium ${
                        transaction.profit > 0 ? "text-success" : "text-destructive"
                      }`}>
                        ${transaction.profit.toFixed(2)}
                      </span>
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
                  Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} transactions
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

export default SalesManagement;