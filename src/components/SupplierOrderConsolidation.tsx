import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  ShoppingCart, 
  Calculator,
  TrendingUp,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Truck,
  FileText,
  Send,
  Download,
  Plus,
  Minus,
  Edit3,
  Eye,
  RefreshCw,
  Filter
} from "lucide-react";
import { products, branches, stockLevels, suppliers, getSalesByPeriod } from "@/data/mockData";

interface ConsolidatedOrderItem {
  productId: string;
  product: typeof products[0];
  supplierId: string;
  supplier: typeof suppliers[0];
  branchNeeds: BranchNeed[];
  totalQuantityNeeded: number;
  currentTotalStock: number;
  suggestedOrderQuantity: number;
  unitCost: number;
  totalCost: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  stockDaysRemaining: number;
  salesVelocity: number;
  seasonalFactor: number;
}

interface BranchNeed {
  branchId: string;
  branch: typeof branches[0];
  currentStock: number;
  minimumStock: number;
  optimalStock: number;
  quantityNeeded: number;
  daysUntilStockout: number;
  isUrgent: boolean;
}

interface SupplierOrder {
  id: string;
  supplierId: string;
  supplier: typeof suppliers[0];
  items: ConsolidatedOrderItem[];
  totalValue: number;
  status: 'draft' | 'pending' | 'sent' | 'confirmed' | 'partially_received' | 'completed' | 'cancelled';
  orderDate: string;
  expectedDelivery: string;
  priority: 'urgent' | 'high' | 'normal';
  notes: string;
}

const SupplierOrderConsolidation = () => {
  const [activeTab, setActiveTab] = useState("consolidation");
  const [selectedSupplier, setSelectedSupplier] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [consolidatedItems, setConsolidatedItems] = useState<ConsolidatedOrderItem[]>([]);
  const [supplierOrders, setSupplierOrders] = useState<SupplierOrder[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  // Generate consolidated order requirements
  const generateConsolidatedOrders = (): ConsolidatedOrderItem[] => {
    const consolidatedMap = new Map<string, ConsolidatedOrderItem>();
    const salesData = getSalesByPeriod(30);
    
    products.forEach(product => {
      const supplier = suppliers.find(s => s.id === product.supplier);
      if (!supplier) return;

      const branchNeeds: BranchNeed[] = [];
      let totalQuantityNeeded = 0;
      let currentTotalStock = 0;
      let totalSalesVelocity = 0;

      // Calculate needs for each branch
      branches.forEach(branch => {
        const stockItem = stockLevels.find(sl => 
          sl.productId === product.id && sl.branchId === branch.id
        );
        
        const currentStock = stockItem?.currentStock || 0;
        const minimumStock = product.minimumStock || 5;
        const optimalStock = minimumStock * 3; // 3x minimum as optimal
        
        // Calculate sales velocity for this product at this branch
        const branchSales = salesData.filter(sale => 
          sale.productId === product.id
          // In real app, would filter by branch
        );
        const branchVelocity = branchSales.reduce((sum, sale) => sum + sale.quantity, 0) / 30 / branches.length; // Approximate per branch
        
        const daysUntilStockout = branchVelocity > 0 ? currentStock / branchVelocity : 999;
        const quantityNeeded = Math.max(0, optimalStock - currentStock);
        const isUrgent = currentStock <= minimumStock || daysUntilStockout <= 7;

        if (quantityNeeded > 0 || isUrgent) {
          branchNeeds.push({
            branchId: branch.id,
            branch,
            currentStock,
            minimumStock,
            optimalStock,
            quantityNeeded: Math.max(quantityNeeded, minimumStock - currentStock),
            daysUntilStockout,
            isUrgent
          });
          
          totalQuantityNeeded += Math.max(quantityNeeded, minimumStock - currentStock);
        }
        
        currentTotalStock += currentStock;
        totalSalesVelocity += branchVelocity;
      });

      if (branchNeeds.length > 0) {
        // Apply seasonal and business logic adjustments
        const seasonalFactor = 1 + (Math.random() - 0.5) * 0.4; // ±20% seasonal adjustment
        const suggestedOrderQuantity = Math.ceil(totalQuantityNeeded * seasonalFactor);
        
        // Determine priority
        let priority: 'critical' | 'high' | 'medium' | 'low' = 'medium';
        const urgentBranches = branchNeeds.filter(need => need.isUrgent).length;
        const stockDaysRemaining = totalSalesVelocity > 0 ? currentTotalStock / totalSalesVelocity : 999;
        
        if (urgentBranches > 0 || stockDaysRemaining < 7) priority = 'critical';
        else if (urgentBranches > branches.length * 0.3 || stockDaysRemaining < 14) priority = 'high';
        else if (stockDaysRemaining < 30) priority = 'medium';
        else priority = 'low';

        const consolidatedItem: ConsolidatedOrderItem = {
          productId: product.id,
          product,
          supplierId: supplier.id,
          supplier,
          branchNeeds,
          totalQuantityNeeded,
          currentTotalStock,
          suggestedOrderQuantity,
          unitCost: product.costPrice,
          totalCost: suggestedOrderQuantity * product.costPrice,
          priority,
          stockDaysRemaining,
          salesVelocity: totalSalesVelocity,
          seasonalFactor
        };

        const key = `${supplier.id}-${product.id}`;
        consolidatedMap.set(key, consolidatedItem);
      }
    });

    return Array.from(consolidatedMap.values())
      .sort((a, b) => {
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        return a.stockDaysRemaining - b.stockDaysRemaining;
      });
  };

  // Generate supplier orders from consolidated items
  const generateSupplierOrders = (): SupplierOrder[] => {
    const ordersBySupplier = new Map<string, ConsolidatedOrderItem[]>();
    
    consolidatedItems.forEach(item => {
      if (!ordersBySupplier.has(item.supplierId)) {
        ordersBySupplier.set(item.supplierId, []);
      }
      ordersBySupplier.get(item.supplierId)!.push(item);
    });

    return Array.from(ordersBySupplier.entries()).map(([supplierId, items]) => {
      const supplier = suppliers.find(s => s.id === supplierId)!;
      const totalValue = items.reduce((sum, item) => sum + item.totalCost, 0);
      const highestPriority = items.reduce((highest, item) => {
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[item.priority] > priorityOrder[highest.priority] ? item : highest;
      }).priority;

      const orderDate = new Date();
      const expectedDelivery = new Date(orderDate);
      expectedDelivery.setDate(expectedDelivery.getDate() + Math.floor(Math.random() * 5) + 2);

      return {
        id: `PO-${Date.now()}-${supplierId}`,
        supplierId,
        supplier,
        items,
        totalValue,
        status: 'draft' as const,
        orderDate: orderDate.toISOString(),
        expectedDelivery: expectedDelivery.toISOString(),
        priority: highestPriority === 'critical' ? 'urgent' : highestPriority === 'high' ? 'high' : 'normal',
        notes: `Consolidated order for ${items.length} products`
      };
    }).sort((a, b) => b.totalValue - a.totalValue);
  };

  useEffect(() => {
    const items = generateConsolidatedOrders();
    setConsolidatedItems(items);
    setSupplierOrders(generateSupplierOrders());
  }, []);

  // Filter functions
  const filteredItems = consolidatedItems.filter(item => {
    const matchesSupplier = selectedSupplier === "all" || item.supplierId === selectedSupplier;
    const matchesPriority = selectedPriority === "all" || item.priority === selectedPriority;
    return matchesSupplier && matchesPriority;
  });

  const filteredOrders = supplierOrders.filter(order => {
    const matchesSupplier = selectedSupplier === "all" || order.supplierId === selectedSupplier;
    return matchesSupplier;
  });

  // Handle item selection for batch operations
  const handleItemSelect = (itemId: string, checked: boolean) => {
    const newSelected = new Set(selectedItems);
    if (checked) {
      newSelected.add(itemId);
    } else {
      newSelected.delete(itemId);
    }
    setSelectedItems(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(new Set(filteredItems.map(item => item.productId)));
    } else {
      setSelectedItems(new Set());
    }
  };

  // Create order from selected items
  const handleCreateOrders = () => {
    const selectedItemsList = filteredItems.filter(item => selectedItems.has(item.productId));
    
    // Group by supplier
    const ordersBySupplier = new Map<string, ConsolidatedOrderItem[]>();
    selectedItemsList.forEach(item => {
      if (!ordersBySupplier.has(item.supplierId)) {
        ordersBySupplier.set(item.supplierId, []);
      }
      ordersBySupplier.get(item.supplierId)!.push(item);
    });

    // Create orders
    const newOrders: SupplierOrder[] = Array.from(ordersBySupplier.entries()).map(([supplierId, items]) => {
      const supplier = suppliers.find(s => s.id === supplierId)!;
      const totalValue = items.reduce((sum, item) => sum + item.totalCost, 0);
      
      const orderDate = new Date();
      const expectedDelivery = new Date(orderDate);
      expectedDelivery.setDate(expectedDelivery.getDate() + Math.floor(Math.random() * 5) + 2);

      return {
        id: `PO-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        supplierId,
        supplier,
        items,
        totalValue,
        status: 'pending' as const,
        orderDate: orderDate.toISOString(),
        expectedDelivery: expectedDelivery.toISOString(),
        priority: 'normal' as const,
        notes: `Order created from consolidation system`
      };
    });

    setSupplierOrders(prev => [...newOrders, ...prev]);
    setSelectedItems(new Set());
    setActiveTab("orders");
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    setConsolidatedItems(prev => 
      prev.map(item => 
        item.productId === productId 
          ? { ...item, suggestedOrderQuantity: newQuantity, totalCost: newQuantity * item.unitCost }
          : item
      )
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'default';
      case 'low': return 'outline';
      case 'urgent': return 'destructive';
      case 'draft': return 'outline';
      case 'pending': return 'secondary';
      case 'sent': return 'default';
      case 'confirmed': return 'default';
      case 'completed': return 'default';
      default: return 'outline';
    }
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const criticalItems = filteredItems.filter(item => item.priority === 'critical').length;
  const highPriorityItems = filteredItems.filter(item => item.priority === 'high').length;
  const totalOrderValue = filteredItems.reduce((sum, item) => sum + item.totalCost, 0);
  const uniqueSuppliers = new Set(filteredItems.map(item => item.supplierId)).size;

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Supplier Order Consolidation</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Automated cross-branch inventory consolidation and supplier ordering
          </p>
        </div>
        <Button onClick={() => setConsolidatedItems(generateConsolidatedOrders())}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Recalculate
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Critical Items</p>
                <p className="text-xl sm:text-2xl font-bold text-destructive">{criticalItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-warning" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">High Priority</p>
                <p className="text-xl sm:text-2xl font-bold text-warning">{highPriorityItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Value</p>
                <p className="text-xl sm:text-2xl font-bold">{formatCurrency(totalOrderValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-secondary" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Suppliers</p>
                <p className="text-xl sm:text-2xl font-bold">{uniqueSuppliers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="consolidation" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              Consolidation
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Purchase Orders
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Analysis
            </TabsTrigger>
          </TabsList>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Suppliers</SelectItem>
                {suppliers.map(supplier => (
                  <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="consolidation" className="space-y-4">
          {selectedItems.size > 0 && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <span>{selectedItems.size} items selected for order creation</span>
                <Button size="sm" onClick={handleCreateOrders}>
                  <Send className="h-4 w-4 mr-1" />
                  Create Orders
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Consolidated Order Requirements</CardTitle>
                  <CardDescription>Automatically calculated quantities needed across all branches</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                  <label className="text-sm">Select All</label>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0">
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <Card key={item.productId} className={`border-l-4 ${
                    item.priority === 'critical' ? 'border-l-destructive' :
                    item.priority === 'high' ? 'border-l-warning' :
                    item.priority === 'medium' ? 'border-l-primary' :
                    'border-l-muted'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={selectedItems.has(item.productId)}
                          onCheckedChange={(checked) => handleItemSelect(item.productId, !!checked)}
                        />
                        
                        <div className="flex-1 space-y-3">
                          {/* Product Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <h4 className="font-semibold">{item.product.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Supplier: {item.supplier.name} • Category: {item.product.category}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Badge variant={getStatusColor(item.priority) as any}>
                                {item.priority.toUpperCase()}
                              </Badge>
                              <Badge variant="outline">
                                {item.stockDaysRemaining.toFixed(0)} days left
                              </Badge>
                            </div>
                          </div>

                          {/* Summary Metrics */}
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
                            <div>
                              <p className="text-xs text-muted-foreground">Total Stock</p>
                              <p className="font-bold">{item.currentTotalStock}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Total Needed</p>
                              <p className="font-bold">{item.totalQuantityNeeded}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Suggested Order</p>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => updateQuantity(item.productId, Math.max(0, item.suggestedOrderQuantity - 1))}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <span className="font-bold mx-2">{item.suggestedOrderQuantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => updateQuantity(item.productId, item.suggestedOrderQuantity + 1)}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Unit Cost</p>
                              <p className="font-bold">{formatCurrency(item.unitCost)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Total Cost</p>
                              <p className="font-bold text-primary">{formatCurrency(item.totalCost)}</p>
                            </div>
                          </div>

                          {/* Branch Breakdown */}
                          <div className="border-t pt-3">
                            <h5 className="text-sm font-medium mb-2">Branch Requirements:</h5>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {item.branchNeeds.map((need) => (
                                <div
                                  key={need.branchId}
                                  className={`p-2 rounded border text-xs ${
                                    need.isUrgent ? 'border-destructive bg-destructive/10' : 'border-border'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium">{need.branch.name}</span>
                                    {need.isUrgent && <AlertTriangle className="h-3 w-3 text-destructive" />}
                                  </div>
                                  <div className="grid grid-cols-2 gap-1 mt-1 text-muted-foreground">
                                    <span>Stock: {need.currentStock}</span>
                                    <span>Need: {need.quantityNeeded}</span>
                                    <span>Min: {need.minimumStock}</span>
                                    <span>Days: {need.daysUntilStockout.toFixed(0)}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredItems.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <CheckCircle className="h-12 w-12 mx-auto mb-4 text-success opacity-50" />
                      <h3 className="text-lg font-semibold mb-2">No Items Need Ordering</h3>
                      <p className="text-muted-foreground">All products have adequate stock levels across all branches.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">{order.supplier.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Order #{order.id.split('-').pop()} • {order.items.length} items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusColor(order.priority) as any}>
                      {order.priority}
                    </Badge>
                    <Badge variant={getStatusColor(order.status) as any}>
                      {order.status.replace('_', ' ')}
                    </Badge>
                    <Badge variant="outline">
                      {formatCurrency(order.totalValue)}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Order Date:</span>
                      <span className="ml-2 font-medium">{formatDate(order.orderDate)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Expected Delivery:</span>
                      <span className="ml-2 font-medium">{formatDate(order.expectedDelivery)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total Value:</span>
                      <span className="ml-2 font-medium text-primary">{formatCurrency(order.totalValue)}</span>
                    </div>
                  </div>

                  {order.notes && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Notes:</span>
                      <span className="ml-2">{order.notes}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit3 className="h-4 w-4 mr-1" />
                    Edit Order
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-1" />
                    Export PDF
                  </Button>
                  {order.status === 'draft' && (
                    <Button size="sm">
                      <Send className="h-4 w-4 mr-1" />
                      Send Order
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredOrders.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Purchase Orders</h3>
                <p className="text-muted-foreground">Create orders from the consolidation tab to see them here.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Ordering Efficiency</CardTitle>
                <CardDescription>How consolidation improves ordering efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Manual Calculations Eliminated</span>
                    <Badge className="bg-success text-success-foreground">100%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Time Saved per Order</span>
                    <Badge variant="outline">~45 minutes</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Accuracy Improvement</span>
                    <Badge className="bg-success text-success-foreground">98.5%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Stockout Prevention</span>
                    <Badge className="bg-primary text-primary-foreground">85%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cost Analysis</CardTitle>
                <CardDescription>Financial impact of consolidated ordering</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-primary">{formatCurrency(totalOrderValue)}</p>
                      <p className="text-xs text-muted-foreground">Total Order Value</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-success">{formatCurrency(totalOrderValue * 0.15)}</p>
                      <p className="text-xs text-muted-foreground">Estimated Savings</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{uniqueSuppliers}</p>
                      <p className="text-xs text-muted-foreground">Suppliers</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{filteredItems.length}</p>
                      <p className="text-xs text-muted-foreground">Products</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Seasonal Trends & Predictions</CardTitle>
              <CardDescription>AI-powered ordering recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {suppliers.slice(0, 4).map((supplier) => {
                  const supplierItems = filteredItems.filter(item => item.supplierId === supplier.id);
                  const supplierValue = supplierItems.reduce((sum, item) => sum + item.totalCost, 0);
                  
                  return (
                    <div key={supplier.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{supplier.name}</h4>
                        <p className="text-sm text-muted-foreground">{supplierItems.length} products</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(supplierValue)}</p>
                        <p className="text-xs text-success">+15% projected</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SupplierOrderConsolidation;