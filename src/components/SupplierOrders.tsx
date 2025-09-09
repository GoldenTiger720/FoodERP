import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Users, 
  ShoppingCart, 
  Package, 
  TrendingUp,
  Plus,
  FileDown,
  Search,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { suppliers, products, branches, stockLevels } from "@/data/mockData";

const SupplierOrders = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Calculate consolidated orders for each supplier
  const getConsolidatedOrders = () => {
    return suppliers.slice(0, 20).map(supplier => {
      const supplierProducts = products.filter(p => p.supplier === supplier.id);
      
      let totalOrderValue = 0;
      let productsToOrder = 0;
      
      const orderItems = supplierProducts.map(product => {
        // Calculate total needed across all branches
        const totalCurrentStock = branches.reduce((sum, branch) => {
          const stock = stockLevels.find(sl => 
            sl.productId === product.id && sl.branchId === branch.id
          );
          return sum + (stock?.currentStock || 0);
        }, 0);
        
        const stockNeeded = Math.max(0, product.optimalStock - totalCurrentStock);
        
        if (stockNeeded > 0) {
          productsToOrder++;
          totalOrderValue += stockNeeded * product.costPrice;
        }
        
        return {
          product,
          currentStock: totalCurrentStock,
          needed: stockNeeded,
          orderValue: stockNeeded * product.costPrice
        };
      }).filter(item => item.needed > 0);
      
      return {
        supplier,
        orderItems,
        totalOrderValue,
        productsToOrder,
        priority: totalOrderValue > 1000 ? "high" : totalOrderValue > 500 ? "medium" : "low"
      };
    }).filter(order => order.productsToOrder > 0)
      .sort((a, b) => b.totalOrderValue - a.totalOrderValue);
  };

  const consolidatedOrders = getConsolidatedOrders();
  
  const filteredOrders = consolidatedOrders.filter(order =>
    order.supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.supplier.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalItems = filteredOrders.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  // Reset to first page when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return { variant: "destructive" as const, label: "High Priority" };
      case "medium":
        return { variant: "secondary" as const, label: "Medium Priority" };
      default:
        return { variant: "outline" as const, label: "Low Priority" };
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Supplier Orders</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Consolidated ordering system across all branches
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0">
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <FileDown className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Export Orders</span>
            <span className="sm:hidden">Export</span>
          </Button>
          <Button size="sm" className="w-full sm:w-auto">
            <ShoppingCart className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Place All Orders</span>
            <span className="sm:hidden">Place Orders</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Suppliers</p>
                <p className="text-lg sm:text-2xl font-bold">{consolidatedOrders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Products</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {consolidatedOrders.reduce((sum, order) => sum + order.productsToOrder, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-success flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Order Value</p>
                <p className="text-lg sm:text-2xl font-bold text-success">
                  ${Math.round(consolidatedOrders.reduce((sum, order) => sum + order.totalOrderValue, 0)).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">High Priority</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive">
                  {consolidatedOrders.filter(order => order.priority === "high").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">Consolidated Supplier Orders</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center gap-4 mb-4 sm:mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search suppliers or categories..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {currentOrders.map((order) => (
              <Card key={order.supplier.id} className="border-l-4 border-l-primary">
                <CardHeader className="pb-3 p-4 sm:p-6">
                  <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                    <div className="min-w-0">
                      <CardTitle className="text-base sm:text-lg truncate">{order.supplier.name}</CardTitle>
                      <p className="text-xs sm:text-sm text-muted-foreground truncate">{order.supplier.category}</p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-start gap-3 flex-shrink-0">
                      <Badge {...getPriorityBadge(order.priority)} className="text-xs" />
                      <div className="text-right">
                        <p className="text-base sm:text-lg font-bold">${Math.round(order.totalOrderValue).toLocaleString()}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">{order.productsToOrder} products</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  <div className="space-y-2">
                    <h4 className="font-medium text-xs sm:text-sm mb-2">Top Items to Order:</h4>
                    {order.orderItems.slice(0, 5).map((item) => (
                      <div key={item.product.id} className="flex items-center justify-between py-2 px-2 sm:px-3 bg-muted/30 rounded">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-xs sm:text-sm truncate">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Current: {item.currentStock} {item.product.unit} | Need: {item.needed} {item.product.unit}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-medium text-xs sm:text-sm">${Math.round(item.orderValue).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">${item.product.costPrice}/{item.product.unit}</p>
                        </div>
                      </div>
                    ))}
                    {order.orderItems.length > 5 && (
                      <p className="text-xs sm:text-sm text-muted-foreground text-center py-2">
                        ... and {order.orderItems.length - 5} more items
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mt-3 sm:mt-4 pt-3 border-t">
                    <div className="text-xs sm:text-sm text-muted-foreground truncate">
                      Contact: {order.supplier.contact} | {order.supplier.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                        <span className="hidden sm:inline">View Details</span>
                        <span className="sm:hidden">Details</span>
                      </Button>
                      <Button size="sm" className="flex-1 sm:flex-none">
                        <Plus className="mr-2 h-4 w-4" />
                        <span className="hidden sm:inline">Place Order</span>
                        <span className="sm:hidden">Order</span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mt-4 sm:mt-6">
              <div className="flex items-center justify-center sm:justify-start">
                <span className="text-xs sm:text-sm text-muted-foreground">
                  Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} suppliers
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

export default SupplierOrders;