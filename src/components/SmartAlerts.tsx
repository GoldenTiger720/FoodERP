import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
  Bell,
  AlertTriangle, 
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Package,
  DollarSign,
  Calendar,
  Search,
  Filter,
  Settings,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import { products, sales, stockLevels, branches, suppliers, getSalesByPeriod } from "@/data/mockData";

interface Alert {
  id: string;
  type: 'stock' | 'price' | 'performance' | 'expiry' | 'supplier';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  product?: typeof products[0];
  branch?: typeof branches[0];
  supplier?: typeof suppliers[0];
  value?: number;
  threshold?: number;
  date: string;
  acknowledged: boolean;
  actionRequired: boolean;
}

const SmartAlerts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("active");
  const [showSettings, setShowSettings] = useState(false);
  const itemsPerPage = 15;

  // Alert configuration state
  const [alertConfig, setAlertConfig] = useState({
    stockAlerts: true,
    lowStockThreshold: 10,
    outOfStockAlerts: true,
    priceIncreaseAlerts: true,
    priceIncreaseThreshold: 15,
    slowMovingAlerts: true,
    slowMovingDays: 60,
    expiryAlerts: true,
    expiryDays: 30,
    supplierAlerts: true
  });

  const periodSales = getSalesByPeriod(30);

  // Generate smart alerts based on current data
  const generateAlerts = (): Alert[] => {
    const alerts: Alert[] = [];
    const today = new Date();

    // Stock alerts
    if (alertConfig.stockAlerts) {
      products.slice(0, 50).forEach(product => {
        const totalStock = branches.reduce((sum, branch) => {
          const stock = stockLevels.find(sl => 
            sl.productId === product.id && sl.branchId === branch.id
          );
          return sum + (stock?.currentStock || 0);
        }, 0);

        // Out of stock alert
        if (alertConfig.outOfStockAlerts && totalStock === 0) {
          alerts.push({
            id: `stock-out-${product.id}`,
            type: 'stock',
            priority: 'high',
            title: 'Out of Stock',
            description: `${product.name} is completely out of stock across all branches`,
            product,
            value: totalStock,
            threshold: 1,
            date: today.toISOString(),
            acknowledged: false,
            actionRequired: true
          });
        }
        
        // Low stock alert
        else if (totalStock <= alertConfig.lowStockThreshold && totalStock > 0) {
          alerts.push({
            id: `stock-low-${product.id}`,
            type: 'stock',
            priority: 'medium',
            title: 'Low Stock Alert',
            description: `${product.name} stock is running low (${totalStock} units remaining)`,
            product,
            value: totalStock,
            threshold: alertConfig.lowStockThreshold,
            date: today.toISOString(),
            acknowledged: false,
            actionRequired: true
          });
        }
      });
    }

    // Price increase alerts (simulated)
    if (alertConfig.priceIncreaseAlerts) {
      suppliers.slice(0, 10).forEach((supplier, index) => {
        if (Math.random() > 0.8) { // 20% chance of price increase
          const increasePercent = Math.random() * 20 + 5; // 5-25% increase
          if (increasePercent >= alertConfig.priceIncreaseThreshold) {
            alerts.push({
              id: `price-${supplier.id}-${index}`,
              type: 'price',
              priority: increasePercent > 20 ? 'high' : 'medium',
              title: 'Price Increase Alert',
              description: `${supplier.name} has increased prices by ${increasePercent.toFixed(1)}%`,
              supplier,
              value: increasePercent,
              threshold: alertConfig.priceIncreaseThreshold,
              date: new Date(today.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
              acknowledged: false,
              actionRequired: true
            });
          }
        }
      });
    }

    // Non-rotating/slow-moving products
    if (alertConfig.slowMovingAlerts) {
      products.slice(0, 30).forEach(product => {
        const productSales = periodSales.filter(sale => sale.productId === product.id);
        const totalSold = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
        const avgDailySales = totalSold / 30;
        
        if (avgDailySales < 0.1 && Math.random() > 0.7) { // Low sales + random factor
          alerts.push({
            id: `performance-${product.id}`,
            type: 'performance',
            priority: 'medium',
            title: 'Slow Moving Product',
            description: `${product.name} has very low sales velocity (${totalSold} units in 30 days)`,
            product,
            value: totalSold,
            threshold: 5,
            date: today.toISOString(),
            acknowledged: false,
            actionRequired: false
          });
        }
      });
    }

    // Expiry alerts (simulated)
    if (alertConfig.expiryAlerts) {
      products.slice(0, 20).forEach((product, index) => {
        if (product.category.includes('Fresh') && Math.random() > 0.9) { // 10% of fresh products
          const daysToExpiry = Math.floor(Math.random() * alertConfig.expiryDays);
          alerts.push({
            id: `expiry-${product.id}-${index}`,
            type: 'expiry',
            priority: daysToExpiry < 7 ? 'high' : 'medium',
            title: 'Product Expiry Warning',
            description: `${product.name} expires in ${daysToExpiry} days`,
            product,
            value: daysToExpiry,
            threshold: alertConfig.expiryDays,
            date: today.toISOString(),
            acknowledged: false,
            actionRequired: true
          });
        }
      });
    }

    // Supplier alerts (simulated)
    if (alertConfig.supplierAlerts) {
      suppliers.slice(0, 5).forEach((supplier, index) => {
        if (Math.random() > 0.85) { // 15% chance
          const alertTypes = [
            'Payment overdue',
            'Delivery delay reported',
            'Quality concerns raised',
            'Contract renewal needed'
          ];
          const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
          
          alerts.push({
            id: `supplier-${supplier.id}-${index}`,
            type: 'supplier',
            priority: alertType.includes('overdue') || alertType.includes('Quality') ? 'high' : 'medium',
            title: 'Supplier Alert',
            description: `${supplier.name}: ${alertType}`,
            supplier,
            date: new Date(today.getTime() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString(),
            acknowledged: false,
            actionRequired: true
          });
        }
      });
    }

    return alerts.sort((a, b) => {
      // Sort by priority first, then by date
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  };

  const allAlerts = generateAlerts();
  
  // Filter alerts
  const filteredAlerts = allAlerts.filter(alert => {
    const matchesSearch = 
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (alert.product && alert.product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (alert.supplier && alert.supplier.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesPriority = selectedPriority === "all" || alert.priority === selectedPriority;
    const matchesType = selectedType === "all" || alert.type === selectedType;
    const matchesTab = activeTab === "active" ? !alert.acknowledged : alert.acknowledged;
    
    return matchesSearch && matchesPriority && matchesType && matchesTab;
  });

  // Pagination
  const totalItems = filteredAlerts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentAlerts = filteredAlerts.slice(startIndex, endIndex);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setCurrentPage(1);
  };

  const acknowledgeAlert = (alertId: string) => {
    // In a real app, this would update the alert in the backend
    console.log(`Acknowledging alert: ${alertId}`);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'stock': return Package;
      case 'price': return DollarSign;
      case 'performance': return TrendingDown;
      case 'expiry': return Calendar;
      case 'supplier': return AlertTriangle;
      default: return Bell;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  // Summary stats
  const activeAlerts = allAlerts.filter(a => !a.acknowledged);
  const highPriorityCount = activeAlerts.filter(a => a.priority === 'high').length;
  const actionRequiredCount = activeAlerts.filter(a => a.actionRequired).length;

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Smart Alerts</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Intelligent monitoring and notifications
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="flex-1 sm:flex-none"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
          <Button 
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Bell className="h-4 sm:h-5 w-4 sm:w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Active Alerts</p>
                <p className="text-xl sm:text-2xl font-bold">{activeAlerts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 sm:h-5 w-4 sm:w-5 text-destructive flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">High Priority</p>
                <p className="text-xl sm:text-2xl font-bold text-destructive">{highPriorityCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 sm:h-5 w-4 sm:w-5 text-warning flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Action Required</p>
                <p className="text-xl sm:text-2xl font-bold text-warning">{actionRequiredCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 sm:h-5 w-4 sm:w-5 text-success flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Resolved Today</p>
                <p className="text-xl sm:text-2xl font-bold text-success">
                  {allAlerts.filter(a => a.acknowledged).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Settings Panel */}
      {showSettings && (
        <Card className="overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg sm:text-xl">Alert Configuration</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowSettings(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Stock Alerts</Label>
                  <Switch 
                    checked={alertConfig.stockAlerts}
                    onCheckedChange={(checked) => 
                      setAlertConfig(prev => ({ ...prev, stockAlerts: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Low Stock Threshold</Label>
                  <Input 
                    type="number" 
                    value={alertConfig.lowStockThreshold}
                    onChange={(e) => 
                      setAlertConfig(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) }))
                    }
                    className="w-16 sm:w-20"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Price Increase Alerts</Label>
                  <Switch 
                    checked={alertConfig.priceIncreaseAlerts}
                    onCheckedChange={(checked) => 
                      setAlertConfig(prev => ({ ...prev, priceIncreaseAlerts: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Price Increase Threshold (%)</Label>
                  <Input 
                    type="number" 
                    value={alertConfig.priceIncreaseThreshold}
                    onChange={(e) => 
                      setAlertConfig(prev => ({ ...prev, priceIncreaseThreshold: parseInt(e.target.value) }))
                    }
                    className="w-16 sm:w-20"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Slow Moving Alerts</Label>
                  <Switch 
                    checked={alertConfig.slowMovingAlerts}
                    onCheckedChange={(checked) => 
                      setAlertConfig(prev => ({ ...prev, slowMovingAlerts: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Slow Moving Days</Label>
                  <Input 
                    type="number" 
                    value={alertConfig.slowMovingDays}
                    onChange={(e) => 
                      setAlertConfig(prev => ({ ...prev, slowMovingDays: parseInt(e.target.value) }))
                    }
                    className="w-16 sm:w-20"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Expiry Alerts</Label>
                  <Switch 
                    checked={alertConfig.expiryAlerts}
                    onCheckedChange={(checked) => 
                      setAlertConfig(prev => ({ ...prev, expiryAlerts: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Expiry Warning Days</Label>
                  <Input 
                    type="number" 
                    value={alertConfig.expiryDays}
                    onChange={(e) => 
                      setAlertConfig(prev => ({ ...prev, expiryDays: parseInt(e.target.value) }))
                    }
                    className="w-16 sm:w-20"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alerts List */}
      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Alert Center</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
          <div className="flex flex-col gap-4 mb-6">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="active" className="flex-1 sm:flex-none">Active ({activeAlerts.length})</TabsTrigger>
                <TabsTrigger value="resolved" className="flex-1 sm:flex-none">Resolved</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search alerts..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-10 w-full"
                />
              </div>
              <div className="flex gap-2">
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger className="flex-1 sm:w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="flex-1 sm:w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="stock">Stock</SelectItem>
                    <SelectItem value="price">Price</SelectItem>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="expiry">Expiry</SelectItem>
                    <SelectItem value="supplier">Supplier</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {currentAlerts.map((alert) => {
              const Icon = getAlertIcon(alert.type);
              return (
                <Card key={alert.id} className={`border-l-4 transition-all hover:shadow-md ${
                  alert.priority === 'high' ? 'border-l-destructive' :
                  alert.priority === 'medium' ? 'border-l-warning' :
                  'border-l-muted-foreground'
                }`}>
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex items-start gap-2 sm:gap-3 flex-1">
                        <Icon className={`h-4 sm:h-5 w-4 sm:w-5 mt-0.5 flex-shrink-0 ${
                          alert.priority === 'high' ? 'text-destructive' :
                          alert.priority === 'medium' ? 'text-warning' :
                          'text-muted-foreground'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4 className="font-medium text-sm sm:text-base break-words">{alert.title}</h4>
                            <Badge 
                              variant={getPriorityColor(alert.priority) as "default" | "secondary" | "destructive" | "outline"}
                              className="text-xs"
                            >
                              {alert.priority}
                            </Badge>
                            {alert.actionRequired && (
                              <Badge variant="outline" className="text-xs">Action Required</Badge>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground mb-2 break-words">
                            {alert.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-muted-foreground">
                            <span className="whitespace-nowrap">{formatDate(alert.date)}</span>
                            {alert.product && (
                              <span className="truncate max-w-[150px] sm:max-w-none">Product: {alert.product.name}</span>
                            )}
                            {alert.supplier && (
                              <span className="truncate max-w-[150px] sm:max-w-none">Supplier: {alert.supplier.name}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-end sm:justify-start">
                        {!alert.acknowledged && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="w-full sm:w-auto"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            <span className="sm:inline">Acknowledge</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {currentAlerts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm sm:text-base">No alerts found matching your criteria</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
              <div className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
                <span>
                  Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} alerts
                </span>
              </div>
              
              <div className="flex items-center gap-1 sm:gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-2 sm:px-3"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>
                
                <div className="flex items-center gap-1">
                  {(() => {
                    const maxButtons = window.innerWidth < 640 ? 3 : 5;
                    const startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
                    const endPage = Math.min(totalPages, startPage + maxButtons - 1);
                    
                    return Array.from({ length: endPage - startPage + 1 }, (_, i) => {
                      const page = startPage + i;
                      return (
                        <Button
                          key={page}
                          variant={page === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-8 h-8 sm:w-9 sm:h-9 p-0 text-xs sm:text-sm"
                        >
                          {page}
                        </Button>
                      );
                    });
                  })()}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-2 sm:px-3"
                >
                  <span className="hidden sm:inline">Next</span>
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

export default SmartAlerts;