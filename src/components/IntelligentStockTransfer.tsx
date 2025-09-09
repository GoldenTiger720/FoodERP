import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  Package,
  ArrowRightLeft,
  TrendingDown,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  Truck,
  BarChart3,
  RefreshCw,
  Send,
  Eye
} from "lucide-react";
import { products, branches, stockLevels, getSalesByPeriod } from "@/data/mockData";

interface StockAlert {
  id: string;
  productId: string;
  product: typeof products[0];
  branchId: string;
  branch: typeof branches[0];
  currentStock: number;
  minimumStock: number;
  status: 'critical' | 'low' | 'warning';
  daysUntilStockout: number;
  suggestedTransfers: TransferSuggestion[];
  priority: number;
}

interface TransferSuggestion {
  fromBranchId: string;
  fromBranch: typeof branches[0];
  availableStock: number;
  suggestedQuantity: number;
  distance: number; // Mock distance in km
  transferCost: number;
  estimatedDeliveryTime: number; // in hours
}

interface StockTransferRequest {
  id: string;
  productId: string;
  product: typeof products[0];
  fromBranchId: string;
  fromBranch: typeof branches[0];
  toBranchId: string;
  toBranch: typeof branches[0];
  quantity: number;
  priority: 'urgent' | 'high' | 'normal';
  status: 'pending' | 'approved' | 'in_transit' | 'completed' | 'cancelled';
  requestDate: string;
  estimatedDelivery: string;
  transferCost: number;
  reason: string;
}

const IntelligentStockTransfer = () => {
  const [activeTab, setActiveTab] = useState("alerts");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [transferRequests, setTransferRequests] = useState<StockTransferRequest[]>([]);

  // Generate intelligent stock alerts
  const generateStockAlerts = (): StockAlert[] => {
    const alerts: StockAlert[] = [];
    const salesData = getSalesByPeriod(30);
    
    products.slice(0, 50).forEach(product => {
      branches.forEach(branch => {
        // Get current stock for this product at this branch
        const stockItem = stockLevels.find(sl => 
          sl.productId === product.id && sl.branchId === branch.id
        );
        const currentStock = stockItem?.currentStock || 0;
        const minimumStock = product.minimumStock || 5;
        
        // Calculate sales velocity for this product
        const productSales = salesData.filter(sale => sale.productId === product.id);
        const totalSold = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
        const dailyVelocity = totalSold / 30; // units per day
        
        // Calculate days until stockout
        const daysUntilStockout = dailyVelocity > 0 ? currentStock / dailyVelocity : 999;
        
        // Determine alert status
        let status: 'critical' | 'low' | 'warning' = 'warning';
        if (currentStock === 0) status = 'critical';
        else if (currentStock <= minimumStock * 0.5) status = 'critical';
        else if (currentStock <= minimumStock) status = 'low';
        else if (daysUntilStockout <= 7) status = 'warning';
        
        // Only create alert if there's an issue
        if (status === 'critical' || status === 'low' || daysUntilStockout <= 14) {
          // Find potential transfer sources
          const suggestedTransfers = branches
            .filter(otherBranch => otherBranch.id !== branch.id)
            .map(otherBranch => {
              const otherStockItem = stockLevels.find(sl => 
                sl.productId === product.id && sl.branchId === otherBranch.id
              );
              const availableStock = (otherStockItem?.currentStock || 0);
              const otherMinStock = product.minimumStock || 5;
              const transferableStock = Math.max(0, availableStock - otherMinStock * 1.5);
              
              if (transferableStock > 0) {
                const suggestedQuantity = Math.min(
                  transferableStock,
                  Math.max(minimumStock - currentStock, dailyVelocity * 7) // Week's worth or minimum needed
                );
                
                return {
                  fromBranchId: otherBranch.id,
                  fromBranch: otherBranch,
                  availableStock,
                  suggestedQuantity: Math.ceil(suggestedQuantity),
                  distance: Math.random() * 50 + 5, // Mock distance
                  transferCost: suggestedQuantity * 2 + Math.random() * 20,
                  estimatedDeliveryTime: Math.random() * 24 + 2
                } as TransferSuggestion;
              }
              return null;
            })
            .filter(Boolean)
            .sort((a, b) => (a!.distance + a!.transferCost) - (b!.distance + b!.transferCost)) as TransferSuggestion[];
          
          // Calculate priority score
          let priority = 0;
          if (status === 'critical') priority += 100;
          else if (status === 'low') priority += 50;
          priority += Math.max(0, 14 - daysUntilStockout) * 5;
          priority += totalSold * 0.1; // Higher for popular products
          
          alerts.push({
            id: `${product.id}-${branch.id}`,
            productId: product.id,
            product,
            branchId: branch.id,
            branch,
            currentStock,
            minimumStock,
            status,
            daysUntilStockout,
            suggestedTransfers: suggestedTransfers.slice(0, 3), // Top 3 suggestions
            priority
          });
        }
      });
    });
    
    return alerts.sort((a, b) => b.priority - a.priority);
  };

  // Generate mock transfer requests
  const generateTransferRequests = (): StockTransferRequest[] => {
    const requests: StockTransferRequest[] = [];
    const statuses: StockTransferRequest['status'][] = ['pending', 'approved', 'in_transit', 'completed', 'cancelled'];
    const priorities: StockTransferRequest['priority'][] = ['urgent', 'high', 'normal'];
    
    for (let i = 0; i < 15; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const fromBranch = branches[Math.floor(Math.random() * branches.length)];
      const toBranch = branches.filter(b => b.id !== fromBranch.id)[Math.floor(Math.random() * (branches.length - 1))];
      
      const requestDate = new Date();
      requestDate.setDate(requestDate.getDate() - Math.floor(Math.random() * 10));
      
      const estimatedDelivery = new Date(requestDate);
      estimatedDelivery.setHours(estimatedDelivery.getHours() + Math.random() * 48 + 2);
      
      requests.push({
        id: `TR-${Date.now()}-${i}`,
        productId: product.id,
        product,
        fromBranchId: fromBranch.id,
        fromBranch,
        toBranchId: toBranch.id,
        toBranch,
        quantity: Math.floor(Math.random() * 20) + 5,
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        requestDate: requestDate.toISOString(),
        estimatedDelivery: estimatedDelivery.toISOString(),
        transferCost: Math.random() * 100 + 20,
        reason: 'Low stock alert'
      });
    }
    
    return requests.sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
  };

  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  
  useEffect(() => {
    setStockAlerts(generateStockAlerts());
    setTransferRequests(generateTransferRequests());
  }, []);

  // Filter functions
  const filteredAlerts = stockAlerts.filter(alert => {
    const matchesSearch = alert.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.branch.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = selectedBranch === "all" || alert.branchId === selectedBranch;
    const matchesStatus = selectedStatus === "all" || alert.status === selectedStatus;
    
    return matchesSearch && matchesBranch && matchesStatus;
  });

  const filteredRequests = transferRequests.filter(request => {
    const matchesSearch = request.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.fromBranch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.toBranch.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = selectedBranch === "all" || 
                         request.fromBranchId === selectedBranch || 
                         request.toBranchId === selectedBranch;
    const matchesStatus = selectedStatus === "all" || request.status === selectedStatus;
    
    return matchesSearch && matchesBranch && matchesStatus;
  });

  const handleCreateTransferRequest = (alert: StockAlert, transfer: TransferSuggestion) => {
    const newRequest: StockTransferRequest = {
      id: `TR-${Date.now()}`,
      productId: alert.productId,
      product: alert.product,
      fromBranchId: transfer.fromBranchId,
      fromBranch: transfer.fromBranch,
      toBranchId: alert.branchId,
      toBranch: alert.branch,
      quantity: transfer.suggestedQuantity,
      priority: alert.status === 'critical' ? 'urgent' : alert.status === 'low' ? 'high' : 'normal',
      status: 'pending',
      requestDate: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + transfer.estimatedDeliveryTime * 60 * 60 * 1000).toISOString(),
      transferCost: transfer.transferCost,
      reason: `${alert.status} stock alert - ${alert.daysUntilStockout.toFixed(0)} days until stockout`
    };
    
    setTransferRequests(prev => [newRequest, ...prev]);
    setActiveTab("requests");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'destructive';
      case 'low': return 'secondary';
      case 'warning': return 'outline';
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'in_transit': return 'secondary';
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      case 'urgent': return 'destructive';
      case 'high': return 'secondary';
      case 'normal': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'critical': return <XCircle className="h-4 w-4" />;
      case 'low': return <AlertTriangle className="h-4 w-4" />;
      case 'warning': return <Clock className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'in_transit': return <Truck className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const criticalAlerts = filteredAlerts.filter(alert => alert.status === 'critical').length;
  const lowStockAlerts = filteredAlerts.filter(alert => alert.status === 'low').length;
  const pendingTransfers = filteredRequests.filter(req => req.status === 'pending').length;
  const activeTransfers = filteredRequests.filter(req => req.status === 'in_transit').length;

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Intelligent Stock Transfer</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Automated cross-branch stock management and transfer optimization
          </p>
        </div>
        <Button onClick={() => setStockAlerts(generateStockAlerts())}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Alerts
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Critical Alerts</p>
                <p className="text-xl sm:text-2xl font-bold text-destructive">{criticalAlerts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Low Stock</p>
                <p className="text-xl sm:text-2xl font-bold text-warning">{lowStockAlerts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-secondary" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
                <p className="text-xl sm:text-2xl font-bold">{pendingTransfers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">In Transit</p>
                <p className="text-xl sm:text-2xl font-bold">{activeTransfers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Stock Alerts
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4" />
              Transfer Requests
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products, branches..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                {branches.map(branch => (
                  <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="alerts" className="space-y-4">
          {filteredAlerts.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-success opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Stock Alerts</h3>
                <p className="text-muted-foreground">All products have adequate stock levels across all branches.</p>
              </CardContent>
            </Card>
          ) : (
            filteredAlerts.map((alert) => (
              <Card key={alert.id} className={`border-l-4 ${
                alert.status === 'critical' ? 'border-l-destructive' :
                alert.status === 'low' ? 'border-l-warning' :
                'border-l-muted'
              }`}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(alert.status)}
                          <div>
                            <h4 className="font-semibold text-base">{alert.product.name}</h4>
                            <p className="text-sm text-muted-foreground">{alert.branch.name}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={getStatusColor(alert.status) as any}>
                            {alert.status.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">
                            Priority: {alert.priority}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Current Stock</p>
                          <p className="text-lg font-bold">{alert.currentStock} units</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Minimum Stock</p>
                          <p className="text-lg font-bold">{alert.minimumStock} units</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Days Until Stockout</p>
                          <p className={`text-lg font-bold ${
                            alert.daysUntilStockout < 7 ? 'text-destructive' :
                            alert.daysUntilStockout < 14 ? 'text-warning' : 'text-success'
                          }`}>
                            {alert.daysUntilStockout.toFixed(0)} days
                          </p>
                        </div>
                      </div>

                      {alert.status === 'critical' && (
                        <Alert className="mb-4">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Critical:</strong> This product is out of stock or extremely low. 
                            Immediate action required to avoid stockout.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>

                    {alert.suggestedTransfers.length > 0 && (
                      <div className="lg:w-96 border-t lg:border-t-0 lg:border-l pt-4 lg:pt-0 lg:pl-4">
                        <h5 className="font-medium mb-3">Suggested Transfers</h5>
                        <div className="space-y-3">
                          {alert.suggestedTransfers.map((transfer, index) => (
                            <div key={index} className="p-3 border rounded-lg bg-muted/30">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-sm">{transfer.fromBranch.name}</span>
                                <Badge variant="outline" className="text-xs">
                                  {transfer.distance.toFixed(0)}km
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-2">
                                <div>Available: {transfer.availableStock}</div>
                                <div>Suggested: {transfer.suggestedQuantity}</div>
                                <div>Cost: ${transfer.transferCost.toFixed(0)}</div>
                                <div>ETA: {transfer.estimatedDeliveryTime.toFixed(0)}h</div>
                              </div>
                              <Button 
                                size="sm" 
                                className="w-full"
                                onClick={() => handleCreateTransferRequest(alert, transfer)}
                              >
                                <Send className="h-3 w-3 mr-1" />
                                Request Transfer
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          {filteredRequests.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <ArrowRightLeft className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Transfer Requests</h3>
                <p className="text-muted-foreground">No transfer requests match your current filters.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((request) => (
                <Card key={request.id}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        {getStatusIcon(request.status)}
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-base truncate">{request.product.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {request.fromBranch.name} → {request.toBranch.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {request.quantity} units • {formatDate(request.requestDate)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusColor(request.priority) as any}>
                          {request.priority}
                        </Badge>
                        <Badge variant={getStatusColor(request.status) as any}>
                          {request.status.replace('_', ' ')}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                    
                    {request.status === 'in_transit' && (
                      <div className="mt-4 p-3 bg-primary/10 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">In Transit</span>
                          <span className="text-sm">ETA: {formatDate(request.estimatedDelivery)}</span>
                        </div>
                        <Progress value={65} className="h-2" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Transfer Volume by Branch</CardTitle>
                <CardDescription>Number of transfers by location over the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {branches.map((branch, index) => {
                    const volume = Math.floor(Math.random() * 15) + 5;
                    return (
                      <div key={branch.id} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{branch.name}</span>
                        <div className="flex items-center gap-2">
                          <Progress value={(volume / 20) * 100} className="w-20 h-2" />
                          <span className="text-sm font-bold w-8">{volume}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transfer Efficiency Metrics</CardTitle>
                <CardDescription>Key performance indicators for stock transfers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success">94%</p>
                    <p className="text-xs text-muted-foreground">Success Rate</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">18h</p>
                    <p className="text-xs text-muted-foreground">Avg Transit Time</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">$42</p>
                    <p className="text-xs text-muted-foreground">Avg Cost</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">127</p>
                    <p className="text-xs text-muted-foreground">This Month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Stock Movement Predictions</CardTitle>
              <CardDescription>AI-powered forecasting for the next 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products.slice(0, 5).map((product) => {
                  const prediction = Math.random() * 10;
                  return (
                    <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{prediction.toFixed(0)} transfers</p>
                        <p className="text-xs text-muted-foreground">predicted</p>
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

export default IntelligentStockTransfer;