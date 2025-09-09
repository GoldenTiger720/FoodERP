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
  Package, 
  AlertTriangle, 
  Search, 
  Filter,
  ArrowUpDown,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { products, branches, stockLevels, suppliers } from "@/data/mockData";

const InventoryManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Get products with stock levels across branches
  const getProductsWithStock = () => {
    return products.slice(0, 50).map(product => {
      const supplier = suppliers.find(s => s.id === product.supplier);
      const branchStocks = branches.map(branch => {
        const stock = stockLevels.find(sl => 
          sl.productId === product.id && sl.branchId === branch.id
        );
        return {
          branchId: branch.id,
          branchName: branch.name,
          currentStock: stock?.currentStock || 0
        };
      });
      
      const totalStock = branchStocks.reduce((sum, bs) => sum + bs.currentStock, 0);
      const isLowStock = totalStock < product.minimumStock;
      const isCritical = totalStock === 0;
      
      return {
        ...product,
        supplier: supplier?.name || "Unknown",
        branchStocks,
        totalStock,
        isLowStock,
        isCritical
      };
    });
  };

  const productsWithStock = getProductsWithStock();

  const filteredProducts = productsWithStock.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.barcode.includes(searchTerm) ||
                         product.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Pagination calculations
  const totalItems = filteredProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to first page when search changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const getStockStatus = (product: typeof productsWithStock[0]) => {
    if (product.isCritical) return { label: "Out of Stock", variant: "destructive" as const };
    if (product.isLowStock) return { label: "Low Stock", variant: "secondary" as const };
    return { label: "In Stock", variant: "outline" as const };
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Multi-branch stock control and product catalog
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0">
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <Package className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Bulk Update</span>
            <span className="sm:hidden">Bulk</span>
          </Button>
          <Button size="sm" className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Add Product</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Products</p>
                <p className="text-lg sm:text-2xl font-bold">{products.length.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-warning flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Low Stock</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">
                  {productsWithStock.filter(p => p.isLowStock).length}
                </p>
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
                <p className="text-lg sm:text-2xl font-bold text-destructive">
                  {productsWithStock.filter(p => p.isCritical).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-success flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Value</p>
                <p className="text-lg sm:text-2xl font-bold text-success">
                  ${Math.round(productsWithStock.reduce((sum, p) => sum + (p.totalStock * p.costPrice), 0)).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">Product Inventory</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:gap-4 sm:space-y-0 mb-4 sm:mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products, barcodes, or suppliers..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 text-sm sm:text-base"
              />
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                <Filter className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Filters</span>
                <span className="sm:hidden">Filter</span>
              </Button>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                <ArrowUpDown className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Sort</span>
                <span className="sm:hidden">Sort</span>
              </Button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Cost Price</TableHead>
                  <TableHead>Selling Price</TableHead>
                  <TableHead>Downtown</TableHead>
                  <TableHead>Westside</TableHead>
                  <TableHead>Northgate</TableHead>
                  <TableHead>Total Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentProducts.map((product) => {
                  const status = getStockStatus(product);
                  
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">{product.barcode}</p>
                        </div>
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{product.supplier}</TableCell>
                      <TableCell>${product.costPrice.toFixed(2)}</TableCell>
                      <TableCell>${product.sellingPrice.toFixed(2)}</TableCell>
                      {product.branchStocks.map((branchStock) => (
                        <TableCell key={branchStock.branchId}>
                          <span className={
                            branchStock.currentStock === 0 ? "text-destructive font-medium" :
                            branchStock.currentStock < product.minimumStock ? "text-warning font-medium" :
                            "text-foreground"
                          }>
                            {branchStock.currentStock}
                          </span>
                        </TableCell>
                      ))}
                      <TableCell className="font-medium">{product.totalStock}</TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card Layout */}
          <div className="lg:hidden space-y-3">
            {currentProducts.map((product) => {
              const status = getStockStatus(product);
              
              return (
                <Card key={product.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm truncate">{product.name}</h3>
                        <p className="text-xs text-muted-foreground">{product.barcode}</p>
                        <p className="text-xs text-muted-foreground truncate">{product.category}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant={status.variant} className="text-xs">{status.label}</Badge>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Supplier:</span>
                        <p className="font-medium truncate">{product.supplier}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total Stock:</span>
                        <p className="font-medium">{product.totalStock}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Cost:</span>
                        <p className="font-medium">${product.costPrice.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Price:</span>
                        <p className="font-medium">${product.sellingPrice.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t text-xs">
                      {product.branchStocks.map((branchStock) => (
                        <div key={branchStock.branchId} className="text-center">
                          <p className="text-muted-foreground truncate">{branchStock.branchName}</p>
                          <p className={
                            branchStock.currentStock === 0 ? "text-destructive font-medium" :
                            branchStock.currentStock < product.minimumStock ? "text-warning font-medium" :
                            "text-foreground font-medium"
                          }>
                            {branchStock.currentStock}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}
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

export default InventoryManagement;