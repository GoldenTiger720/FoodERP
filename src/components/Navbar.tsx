import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { 
  Package, 
  Search, 
  Bell, 
  User, 
  Menu,
  X,
  LayoutDashboard,
  ShoppingCart,
  BarChart3,
  Users,
  Settings,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Activity,
  Target,
  RotateCcw,
  LogOut,
  UserCircle,
  Palette,
  HelpCircle,
  Command,
  Plus,
  Zap,
  Globe
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavbarProps {
  currentPage?: string;
  onPageChange?: (page: string) => void;
  className?: string;
}

const Navbar = ({ currentPage, onPageChange, className }: NavbarProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notificationCount = 5;

  // Navigation menu items organized by category
  const navigationItems = [
    {
      title: "Overview",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { id: "kpi-dashboard", label: "KPI Dashboard", icon: Target, href: "/kpi" },
        { id: "analytics", label: "Analytics", icon: BarChart3, href: "/analytics" },
      ]
    },
    {
      title: "Operations",
      items: [
        { id: "inventory", label: "Inventory", icon: Package, href: "/inventory" },
        { id: "sales", label: "Sales", icon: ShoppingCart, href: "/sales" },
        { id: "suppliers", label: "Suppliers", icon: Users, href: "/suppliers" },
      ]
    },
    {
      title: "Financial",
      items: [
        { id: "profitability", label: "Profitability", icon: TrendingUp, href: "/profitability" },
        { id: "cash-flow", label: "Cash Flow", icon: Activity, href: "/cash-flow" },
        { id: "financial-consolidation", label: "Financial Reports", icon: DollarSign, href: "/financial" },
        { id: "purchase-control", label: "Purchase Control", icon: RotateCcw, href: "/purchase" },
      ]
    },
    {
      title: "Alerts & Tools",
      items: [
        { id: "smart-alerts", label: "Smart Alerts", icon: AlertTriangle, href: "/alerts" },
        { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
      ]
    }
  ];

  // Quick actions for the navbar
  const quickActions = [
    { label: "New Sale", icon: Plus, action: () => onPageChange?.("sales") },
    { label: "Quick Stock", icon: Package, action: () => onPageChange?.("inventory") },
    { label: "Alerts", icon: Bell, action: () => onPageChange?.("smart-alerts"), badge: notificationCount },
  ];

  // Handle search with keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
      }
      if (e.key === 'Escape') {
        searchInputRef.current?.blur();
        setIsSearchFocused(false);
        setSearchQuery("");
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigation = (pageId: string) => {
    onPageChange?.(pageId);
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className={cn(
      "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-lg sm:rounded-xl flex items-center justify-center">
                <Package className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-lg sm:text-xl">NaturalERP</h1>
                <p className="text-xs text-muted-foreground hidden lg:block">Multi-branch System</p>
              </div>
              <div className="sm:hidden">
                <h1 className="font-bold text-base">NaturalERP</h1>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Menu */}
          <div className="hidden lg:flex items-center">
            <NavigationMenu>
              <NavigationMenuList>
                {navigationItems.map((category) => (
                  <NavigationMenuItem key={category.title}>
                    <NavigationMenuTrigger className="h-9 text-sm">
                      {category.title}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid gap-3 p-6 w-80">
                        <div className="grid gap-2">
                          <h6 className="text-sm font-medium text-muted-foreground mb-2">
                            {category.title}
                          </h6>
                          {category.items.map((item) => {
                            const Icon = item.icon;
                            const isActive = currentPage === item.id;
                            return (
                              <NavigationMenuLink
                                key={item.id}
                                className={cn(
                                  "flex items-center gap-3 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer",
                                  isActive && "bg-primary text-primary-foreground hover:bg-primary/90"
                                )}
                                onClick={() => handleNavigation(item.id)}
                              >
                                <Icon className="h-4 w-4" />
                                <span>{item.label}</span>
                              </NavigationMenuLink>
                            );
                          })}
                        </div>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 justify-center px-4 lg:px-8">
            <div className="relative w-full max-w-lg">
              <div className={cn(
                "relative flex items-center",
                isSearchFocused && "ring-2 ring-primary/20 rounded-md"
              )}>
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  placeholder="Search products, suppliers, reports... ⌘K"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="pl-10 pr-16 bg-muted/50 border-0 focus-visible:ring-2 focus-visible:ring-primary/20"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                  <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium text-muted-foreground">
                    <Command className="h-3 w-3" />K
                  </kbd>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Actions and Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Actions - Desktop */}
            <div className="hidden lg:flex items-center gap-1">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    onClick={action.action}
                    className="relative h-9 px-3"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden xl:ml-2 xl:inline">{action.label}</span>
                    {action.badge && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs flex items-center justify-center"
                      >
                        {action.badge}
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </div>

            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative h-9 w-9 p-0">
              <Bell className="h-4 w-4" />
              {notificationCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs flex items-center justify-center"
                >
                  {notificationCount}
                </Badge>
              )}
            </Button>

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                  <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-xs font-medium text-primary-foreground">M</span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-medium">Mason</span>
                    <span className="text-xs text-muted-foreground">Store Manager</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleNavigation("profile")}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleNavigation("settings")}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Palette className="mr-2 h-4 w-4" />
                  Theme
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <HelpCircle className="mr-2 h-4 w-4" />
                  Help & Support
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0 lg:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-0"
            />
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden">
          <div className="fixed inset-0 z-50 bg-background">
            <div className="flex flex-col h-full">
              {/* Mobile Menu Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Package className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h1 className="font-bold text-lg">NaturalERP</h1>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Mobile Navigation */}
              <div className="flex-1 overflow-y-auto p-4">
                {/* Quick Actions */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {quickActions.map((action, index) => {
                      const Icon = action.icon;
                      return (
                        <Button
                          key={index}
                          variant="outline"
                          onClick={action.action}
                          className="h-12 flex-col gap-1 relative"
                        >
                          <Icon className="h-4 w-4" />
                          <span className="text-xs">{action.label}</span>
                          {action.badge && (
                            <Badge 
                              variant="destructive" 
                              className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs flex items-center justify-center"
                            >
                              {action.badge}
                            </Badge>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* Navigation Menu */}
                <div className="space-y-6">
                  {navigationItems.map((category) => (
                    <div key={category.title}>
                      <h3 className="text-sm font-medium text-muted-foreground mb-3">
                        {category.title}
                      </h3>
                      <div className="space-y-1">
                        {category.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = currentPage === item.id;
                          return (
                            <Button
                              key={item.id}
                              variant={isActive ? "default" : "ghost"}
                              className="w-full justify-start h-11"
                              onClick={() => handleNavigation(item.id)}
                            >
                              <Icon className="mr-3 h-4 w-4" />
                              {item.label}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile User Info */}
              <div className="p-4 border-t">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-foreground">M</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Mason</p>
                    <p className="text-sm text-muted-foreground">Store Manager</p>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;