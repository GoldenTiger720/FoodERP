import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Percent,
  FileDown,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  PieChart
} from "lucide-react";
import { sales, products, suppliers, branches, getSalesByPeriod } from "@/data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RechartsPieChart, Cell } from "recharts";

const ProfitabilityAnalysis = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("products");
  const itemsPerPage = 10;

  const periodSales = getSalesByPeriod(parseInt(selectedPeriod));

  // Calculate product profitability
  const getProductProfitability = () => {
    const productStats = new Map();
    
    periodSales.forEach(sale => {
      const product = products.find(p => p.id === sale.productId);
      if (!product || !product.id || !product.name) return;
      
      const current = productStats.get(sale.productId) || {
        product,
        totalRevenue: 0,
        totalCost: 0,
        quantity: 0,
        transactions: 0
      };
      
      current.totalRevenue += sale.total;
      current.totalCost += product.costPrice * sale.quantity;
      current.quantity += sale.quantity;
      current.transactions += 1;
      
      productStats.set(sale.productId, current);
    });
    
    return Array.from(productStats.values())
      .filter(stat => stat.product && stat.product.name) // Additional safety filter
      .map(stat => ({
        ...stat,
        profit: stat.totalRevenue - stat.totalCost,
        profitMargin: stat.totalRevenue > 0 ? ((stat.totalRevenue - stat.totalCost) / stat.totalRevenue) * 100 : 0,
        avgSellingPrice: stat.quantity > 0 ? stat.totalRevenue / stat.quantity : 0,
        profitPerUnit: stat.quantity > 0 ? (stat.totalRevenue - stat.totalCost) / stat.quantity : 0
      })).sort((a, b) => b.profit - a.profit);
  };

  // Calculate supplier profitability
  const getSupplierProfitability = () => {
    const supplierStats = new Map();
    
    periodSales.forEach(sale => {
      const product = products.find(p => p.id === sale.productId);
      if (!product || !product.supplier) return;
      
      const supplier = suppliers.find(s => s.id === product.supplier);
      if (!supplier || !supplier.id || !supplier.name) return;
      
      const current = supplierStats.get(supplier.id) || {
        supplier,
        totalRevenue: 0,
        totalCost: 0,
        products: new Set(),
        transactions: 0
      };
      
      current.totalRevenue += sale.total;
      current.totalCost += product.costPrice * sale.quantity;
      current.products.add(product.id);
      current.transactions += 1;
      
      supplierStats.set(supplier.id, current);
    });
    
    return Array.from(supplierStats.values())
      .filter(stat => stat.supplier && stat.supplier.name) // Additional safety filter
      .map(stat => ({
        ...stat,
        productCount: stat.products.size,
        profit: stat.totalRevenue - stat.totalCost,
        profitMargin: stat.totalRevenue > 0 ? ((stat.totalRevenue - stat.totalCost) / stat.totalRevenue) * 100 : 0,
        avgOrderValue: stat.transactions > 0 ? stat.totalRevenue / stat.transactions : 0
      })).sort((a, b) => b.profit - a.profit);
  };

  const productProfitability = getProductProfitability();
  const supplierProfitability = getSupplierProfitability();

  // Filter data based on search
  const filteredProducts = productProfitability.filter(item =>
    item.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSuppliers = supplierProfitability.filter(item =>
    item.supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.supplier.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const getCurrentData = () => {
    const data = activeTab === "products" ? filteredProducts : filteredSuppliers;
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);
    
    return { currentData, totalItems, totalPages, startIndex, endIndex };
  };

  const { currentData, totalItems, totalPages, startIndex, endIndex } = getCurrentData();

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setCurrentPage(1);
  };

  // Chart data for top performers
  const topProductsChart = productProfitability.slice(0, 10).map(item => ({
    name: item.product.name.substring(0, 20) + "...",
    profit: Math.round(item.profit),
    margin: Math.round(item.profitMargin)
  }));

  const categoryProfitability = () => {
    const categoryStats = new Map();
    
    productProfitability.forEach(item => {
      const category = item.product.category;
      const current = categoryStats.get(category) || { totalProfit: 0, count: 0 };
      current.totalProfit += item.profit;
      current.count += 1;
      categoryStats.set(category, current);
    });
    
    return Array.from(categoryStats.entries()).map(([category, stats]) => ({
      category,
      profit: Math.round(stats.totalProfit),
      avgProfit: Math.round(stats.totalProfit / stats.count)
    })).sort((a, b) => b.profit - a.profit);
  };

  const categoryData = categoryProfitability();
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  const formatPercent = (percent: number) => `${percent.toFixed(1)}%`;

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Profitability Analysis</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Detailed profit analysis by products and suppliers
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
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-success flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Profit</p>
                <p className="text-lg sm:text-2xl font-bold text-success">
                  {formatCurrency(productProfitability.reduce((sum, item) => sum + item.profit, 0))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Percent className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Avg Margin</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {formatPercent(productProfitability.reduce((sum, item) => sum + item.profitMargin, 0) / productProfitability.length || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Best Product</p>
                <p className="text-sm sm:text-lg font-bold truncate" title={productProfitability[0]?.product.name}>
                  {productProfitability[0]?.product.name.substring(0, 15) || "N/A"}
                </p>
                <p className="text-xs sm:text-sm text-success">
                  {productProfitability[0] ? formatCurrency(productProfitability[0].profit) : ""}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5 text-destructive flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Worst Product</p>
                <p className="text-sm sm:text-lg font-bold truncate" title={productProfitability[productProfitability.length - 1]?.product.name}>
                  {productProfitability[productProfitability.length - 1]?.product.name.substring(0, 15) || "N/A"}
                </p>
                <p className="text-xs sm:text-sm text-destructive">
                  {productProfitability[productProfitability.length - 1] ? formatCurrency(productProfitability[productProfitability.length - 1].profit) : ""}
                </p>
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
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
              Top Products by Profit
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[250px] lg:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProductsChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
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
                  <Bar dataKey="profit" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <PieChart className="h-4 w-4 sm:h-5 sm:w-5" />
              Profit by Category
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[200px] sm:h-[250px] lg:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <RechartsPieChart data={categoryData.slice(0, 5)}>
                    {categoryData.slice(0, 5).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </RechartsPieChart>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3 sm:mt-4">
              {categoryData.slice(0, 5).map((item, index) => (
                <div key={item.category} className="flex items-center gap-2 text-xs sm:text-sm">
                  <div 
                    className="w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="truncate">{item.category}: ${Math.round(item.profit / 1000)}k</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">Detailed Profitability Analysis</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:gap-4 sm:space-y-0 mb-4 sm:mb-6">
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="products" className="flex-1 sm:flex-none">Products</TabsTrigger>
                <TabsTrigger value="suppliers" className="flex-1 sm:flex-none">Suppliers</TabsTrigger>
              </TabsList>
              <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0">
                <div className="relative flex-1 sm:flex-none">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-10 w-full sm:w-64 text-sm sm:text-base"
                  />
                </div>
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  <Filter className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Filters</span>
                  <span className="sm:hidden">Filter</span>
                </Button>
              </div>
            </div>

            <TabsContent value="products">
              {/* Desktop Table */}
              <div className="hidden lg:block border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Units Sold</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Profit</TableHead>
                      <TableHead>Margin</TableHead>
                      <TableHead>Profit/Unit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentData.filter(item => item.product && item.product.name).map((item) => (
                      <TableRow key={item.product.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.product.name}</p>
                            <p className="text-sm text-muted-foreground">{item.transactions} transactions</p>
                          </div>
                        </TableCell>
                        <TableCell>{item.product.category || 'Unknown'}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{formatCurrency(item.totalRevenue)}</TableCell>
                        <TableCell>{formatCurrency(item.totalCost)}</TableCell>
                        <TableCell className={item.profit >= 0 ? "text-success font-medium" : "text-destructive font-medium"}>
                          {formatCurrency(item.profit)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={item.profitMargin >= 20 ? "default" : item.profitMargin >= 10 ? "secondary" : "destructive"}>
                            {formatPercent(item.profitMargin)}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatCurrency(item.profitPerUnit)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card Layout */}
              <div className="lg:hidden space-y-3">
                {currentData.filter(item => item.product && item.product.name).map((item) => (
                  <Card key={item.product.id} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm truncate" title={item.product.name}>{item.product.name}</h3>
                          <p className="text-xs text-muted-foreground">{item.product.category || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{item.transactions} transactions</p>
                        </div>
                        <Badge variant={item.profitMargin >= 20 ? "default" : item.profitMargin >= 10 ? "secondary" : "destructive"} className="text-xs flex-shrink-0">
                          {formatPercent(item.profitMargin)}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-muted-foreground">Units Sold:</span>
                          <p className="font-medium">{item.quantity}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Revenue:</span>
                          <p className="font-medium">{formatCurrency(item.totalRevenue)}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Cost:</span>
                          <p className="font-medium">{formatCurrency(item.totalCost)}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Profit/Unit:</span>
                          <p className="font-medium">{formatCurrency(item.profitPerUnit)}</p>
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">Total Profit:</span>
                          <span className={`text-sm font-medium ${item.profit >= 0 ? "text-success" : "text-destructive"}`}>
                            {formatCurrency(item.profit)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

          <TabsContent value="suppliers">
            {/* Desktop Table */}
            <div className="hidden lg:block border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Profit</TableHead>
                    <TableHead>Margin</TableHead>
                    <TableHead>Avg Order</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentData.filter(item => item.supplier && item.supplier.name).map((item) => (
                    <TableRow key={item.supplier.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.supplier.name}</p>
                          <p className="text-sm text-muted-foreground">{item.transactions} transactions</p>
                        </div>
                      </TableCell>
                      <TableCell>{item.supplier.category || 'Unknown'}</TableCell>
                      <TableCell>{item.productCount}</TableCell>
                      <TableCell>{formatCurrency(item.totalRevenue)}</TableCell>
                      <TableCell>{formatCurrency(item.totalCost)}</TableCell>
                      <TableCell className={item.profit >= 0 ? "text-success font-medium" : "text-destructive font-medium"}>
                        {formatCurrency(item.profit)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.profitMargin >= 20 ? "default" : item.profitMargin >= 10 ? "secondary" : "destructive"}>
                          {formatPercent(item.profitMargin)}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(item.avgOrderValue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card Layout */}
            <div className="lg:hidden space-y-3">
              {currentData.filter(item => item.supplier && item.supplier.name).map((item) => (
                <Card key={item.supplier.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm truncate" title={item.supplier.name}>{item.supplier.name}</h3>
                        <p className="text-xs text-muted-foreground">{item.supplier.category || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">{item.transactions} transactions</p>
                      </div>
                      <Badge variant={item.profitMargin >= 20 ? "default" : item.profitMargin >= 10 ? "secondary" : "destructive"} className="text-xs flex-shrink-0">
                        {formatPercent(item.profitMargin)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-muted-foreground">Products:</span>
                        <p className="font-medium">{item.productCount}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Revenue:</span>
                        <p className="font-medium">{formatCurrency(item.totalRevenue)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Cost:</span>
                        <p className="font-medium">{formatCurrency(item.totalCost)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Avg Order:</span>
                        <p className="font-medium">{formatCurrency(item.avgOrderValue)}</p>
                      </div>
                    </div>
                    
                    <div className="pt-2 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Total Profit:</span>
                        <span className={`text-sm font-medium ${item.profit >= 0 ? "text-success" : "text-destructive"}`}>
                          {formatCurrency(item.profit)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mt-4 sm:mt-6">
                <div className="flex items-center justify-center sm:justify-start">
                  <span className="text-xs sm:text-sm text-muted-foreground">
                    Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} items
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
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <Button
                            key={page}
                            variant={page === currentPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(page)}
                            className="w-9 h-9 p-0"
                          >
                            {page}
                          </Button>
                        );
                      })}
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
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfitabilityAnalysis;