import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Settings, 
  Users, 
  Store, 
  Bell,
  Database,
  Shield,
  Download,
  Upload,
  Save,
  RefreshCw,
  Mail,
  Globe,
  Printer,
  FileText,
  AlertTriangle,
  Key,
  Eye,
  EyeOff
} from "lucide-react";
import { branches } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const SettingsManagement = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Settings Updated",
      description: "Your settings have been successfully saved.",
    });
  };

  const settingsTabs = [
    { id: "general", label: "General", icon: Settings },
    { id: "branches", label: "Branches", icon: Store },
    { id: "users", label: "Users", icon: Users },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "data", label: "Data & Backup", icon: Database },
    { id: "security", label: "Security", icon: Shield },
  ];

  const renderGeneralSettings = () => (
    <div className="space-y-4 sm:space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Company Information</CardTitle>
          <CardDescription className="text-sm">Basic information about your natural food stores</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company-name" className="text-sm font-medium">Company Name</Label>
              <Input id="company-name" defaultValue="Natural Foods Network" className="w-full" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business-type" className="text-sm font-medium">Business Type</Label>
              <Select defaultValue="retail">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="retail">Retail Chain</SelectItem>
                  <SelectItem value="wholesale">Wholesale</SelectItem>
                  <SelectItem value="both">Retail & Wholesale</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="company-address" className="text-sm font-medium">Company Address</Label>
            <Textarea 
              id="company-address" 
              defaultValue="123 Organic Street, Green Valley, CA 90210"
              rows={3}
              className="w-full resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
              <Input id="phone" defaultValue="+1 (555) 123-4567" className="w-full" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input id="email" type="email" defaultValue="info@naturalfoods.com" className="w-full" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">System Preferences</CardTitle>
          <CardDescription className="text-sm">Configure default system settings</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currency" className="text-sm font-medium">Default Currency</Label>
              <Select defaultValue="usd">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">USD - US Dollar</SelectItem>
                  <SelectItem value="eur">EUR - Euro</SelectItem>
                  <SelectItem value="gbp">GBP - British Pound</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone" className="text-sm font-medium">Timezone</Label>
              <Select defaultValue="pst">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pst">Pacific Standard Time</SelectItem>
                  <SelectItem value="est">Eastern Standard Time</SelectItem>
                  <SelectItem value="cst">Central Standard Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <Label className="text-sm font-medium">Auto-save Changes</Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Automatically save changes without confirmation</p>
            </div>
            <Switch defaultChecked className="mt-1 flex-shrink-0" />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <Label className="text-sm font-medium">Enable Dark Mode</Label>
              <p className="text-xs sm:text-sm text-muted-foreground">Use dark theme for the interface</p>
            </div>
            <Switch className="mt-1 flex-shrink-0" />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderBranchSettings = () => (
    <div className="space-y-4 sm:space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Branch Management</CardTitle>
          <CardDescription className="text-sm">Configure and manage your store locations</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="space-y-4">
            {branches.map((branch) => (
              <div key={branch.id} className="p-3 sm:p-4 border rounded-lg hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 mb-3">
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm sm:text-base truncate">{branch.name}</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">{branch.location}</p>
                  </div>
                  <Badge variant="outline" className="w-fit">Active</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Manager</Label>
                    <Input defaultValue={branch.manager} className="w-full" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Contact Phone</Label>
                    <Input defaultValue="+1 (555) 123-4567" className="w-full" />
                  </div>
                </div>
                <div className="mt-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked className="flex-shrink-0" />
                      <Label className="text-xs sm:text-sm">Stock Transfers</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked className="flex-shrink-0" />
                      <Label className="text-xs sm:text-sm">Real-time Sync</Label>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">Edit Details</Button>
                </div>
              </div>
            ))}
            <Button className="w-full">
              <Store className="mr-2 h-4 w-4" />
              Add New Branch
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderUserSettings = () => (
    <div className="space-y-4 sm:space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">User Management</CardTitle>
          <CardDescription className="text-sm">Manage user accounts and permissions</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="space-y-3 sm:space-y-4">
            {[
              { name: "Mason", email: "john@naturalfoods.com", role: "Store Manager", branch: "Downtown Store", status: "Active" },
              { name: "Maria Garcia", email: "maria@naturalfoods.com", role: "Branch Manager", branch: "Westside Market", status: "Active" },
              { name: "Sarah Johnson", email: "sarah@naturalfoods.com", role: "Inventory Manager", branch: "Northgate Branch", status: "Active" },
              { name: "Mike Wilson", email: "mike@naturalfoods.com", role: "Sales Associate", branch: "Downtown Store", status: "Inactive" },
            ].map((user, index) => (
              <div key={index} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs sm:text-sm font-medium">{user.name.split(' ').map(n => n[0]).join('')}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm sm:text-base truncate">{user.name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
                  <div className="text-left sm:text-right min-w-0">
                    <p className="text-xs sm:text-sm font-medium truncate">{user.role}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.branch}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant={user.status === "Active" ? "default" : "secondary"} className="text-xs">
                      {user.status}
                    </Badge>
                    <Button variant="outline" size="sm" className="h-8 px-3">Edit</Button>
                  </div>
                </div>
              </div>
            ))}
            <Button className="w-full">
              <Users className="mr-2 h-4 w-4" />
              Add New User
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Role Permissions</CardTitle>
          <CardDescription className="text-sm">Configure access levels for different user roles</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="space-y-3 sm:space-y-4">
            {[
              { role: "Store Manager", permissions: ["Full Access", "User Management", "Reports", "Settings"] },
              { role: "Branch Manager", permissions: ["Branch Access", "Inventory", "Sales", "Reports"] },
              { role: "Inventory Manager", permissions: ["Inventory", "Suppliers", "Orders"] },
              { role: "Sales Associate", permissions: ["Sales Entry", "Product Lookup"] },
            ].map((role, index) => (
              <div key={index} className="p-3 sm:p-4 border rounded-lg hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 mb-3">
                  <h4 className="font-medium text-sm sm:text-base">{role.role}</h4>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">Configure</Button>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {role.permissions.map((permission, pIndex) => (
                    <Badge key={pIndex} variant="secondary" className="text-xs">{permission}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>Configure when and how you receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="font-medium mb-4">Stock Alerts</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Low Stock Alerts</Label>
                  <p className="text-sm text-muted-foreground">When products reach minimum stock level</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Out of Stock Alerts</Label>
                  <p className="text-sm text-muted-foreground">When products are completely out of stock</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Overstock Warnings</Label>
                  <p className="text-sm text-muted-foreground">When stock exceeds optimal levels</p>
                </div>
                <Switch />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-4">Sales Notifications</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Daily Sales Summary</Label>
                  <p className="text-sm text-muted-foreground">End of day sales report</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Weekly Performance Report</Label>
                  <p className="text-sm text-muted-foreground">Weekly sales and performance analysis</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Target Achievement Alerts</Label>
                  <p className="text-sm text-muted-foreground">When sales targets are met or missed</p>
                </div>
                <Switch />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-4">System Notifications</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>System Updates</Label>
                  <p className="text-sm text-muted-foreground">New features and system updates</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Backup Completed</Label>
                  <p className="text-sm text-muted-foreground">When scheduled backups are completed</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Security Alerts</Label>
                  <p className="text-sm text-muted-foreground">Login attempts and security events</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Communication Channels</CardTitle>
          <CardDescription>Configure how notifications are delivered</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email-notifications">Email Address</Label>
              <Input id="email-notifications" type="email" defaultValue="admin@naturalfoods.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sms-notifications">SMS Number</Label>
              <Input id="sms-notifications" defaultValue="+1 (555) 123-4567" />
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <Label>Email Notifications</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch />
              <Label>SMS Notifications</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <Label>In-App Notifications</Label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderDataSettings = () => (
    <div className="space-y-4 sm:space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Data Management</CardTitle>
          <CardDescription className="text-sm">Import, export, and backup your business data</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 space-y-4 sm:space-y-6">
          <div>
            <h4 className="font-medium mb-3 sm:mb-4 text-sm sm:text-base">Data Export</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <Button variant="outline" className="h-auto p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <Download className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2" />
                  <p className="font-medium text-xs sm:text-sm">Export Products</p>
                  <p className="text-xs text-muted-foreground">Download all product data</p>
                </div>
              </Button>
              <Button variant="outline" className="h-auto p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <Download className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2" />
                  <p className="font-medium text-xs sm:text-sm">Export Sales</p>
                  <p className="text-xs text-muted-foreground">Download sales history</p>
                </div>
              </Button>
              <Button variant="outline" className="h-auto p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <Download className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2" />
                  <p className="font-medium text-xs sm:text-sm">Export Suppliers</p>
                  <p className="text-xs text-muted-foreground">Download supplier data</p>
                </div>
              </Button>
              <Button variant="outline" className="h-auto p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <Download className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2" />
                  <p className="font-medium text-xs sm:text-sm">Full Backup</p>
                  <p className="text-xs text-muted-foreground">Complete system backup</p>
                </div>
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-3 sm:mb-4 text-sm sm:text-base">Data Import</h4>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 sm:p-8 text-center">
                <Upload className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-muted-foreground" />
                <p className="text-base sm:text-lg font-medium mb-2">Import Data Files</p>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                  Drag and drop CSV files or click to browse
                </p>
                <Button className="w-full sm:w-auto">Choose Files</Button>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-3 sm:mb-4 text-sm sm:text-base">Automated Backups</h4>
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Label className="text-sm font-medium">Enable Automatic Backups</Label>
                  <p className="text-xs sm:text-sm text-muted-foreground">Automatically backup data daily</p>
                </div>
                <Switch defaultChecked className="mt-1 flex-shrink-0" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Backup Frequency</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Retention Period</Label>
                  <Select defaultValue="30">
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
          <CardDescription>Manage authentication and access security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="font-medium mb-4">Password Policy</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Require Strong Passwords</Label>
                  <p className="text-sm text-muted-foreground">Minimum 8 characters with numbers and symbols</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Password Expiration</Label>
                  <p className="text-sm text-muted-foreground">Require password change every 90 days</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">Require SMS or app verification</p>
                </div>
                <Switch />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-4">Session Management</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Session Timeout</Label>
                <Select defaultValue="60">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="480">8 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Max Concurrent Sessions</Label>
                <Select defaultValue="3">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 session</SelectItem>
                    <SelectItem value="3">3 sessions</SelectItem>
                    <SelectItem value="5">5 sessions</SelectItem>
                    <SelectItem value="unlimited">Unlimited</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium mb-4">API Access</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable API Access</Label>
                  <p className="text-sm text-muted-foreground">Allow third-party integrations</p>
                </div>
                <Switch />
              </div>
              <div className="space-y-2">
                <Label>API Key</Label>
                <div className="flex items-center space-x-2">
                  <Input 
                    type={showPassword ? "text" : "password"}
                    value={process.env.VITE_STRIPE_SECRET_KEY || ""}
                    readOnly
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audit Log</CardTitle>
          <CardDescription>Recent security and system events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { time: "2 hours ago", event: "User login", user: "john@naturalfoods.com", status: "success" },
              { time: "4 hours ago", event: "Password changed", user: "maria@naturalfoods.com", status: "success" },
              { time: "6 hours ago", event: "Failed login attempt", user: "unknown@domain.com", status: "failed" },
              { time: "1 day ago", event: "API key generated", user: "admin@naturalfoods.com", status: "success" },
              { time: "2 days ago", event: "User account created", user: "sarah@naturalfoods.com", status: "success" },
            ].map((log, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-success' : 'bg-destructive'}`} />
                  <div>
                    <p className="font-medium text-sm">{log.event}</p>
                    <p className="text-xs text-muted-foreground">{log.user}</p>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">{log.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "general": return renderGeneralSettings();
      case "branches": return renderBranchSettings();
      case "users": return renderUserSettings();
      case "notifications": return renderNotificationSettings();
      case "data": return renderDataSettings();
      case "security": return renderSecuritySettings();
      default: return renderGeneralSettings();
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Configure system preferences and manage access
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <RefreshCw className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Reset to Defaults</span>
            <span className="sm:hidden">Reset</span>
          </Button>
          <Button onClick={handleSave} size="sm" className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Save Changes</span>
            <span className="sm:hidden">Save</span>
          </Button>
        </div>
      </div>

      {/* Mobile and Desktop Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Tab Navigation */}
        <div className="w-full overflow-hidden">
          <TabsList className="w-full h-auto p-1 grid grid-cols-3 sm:grid-cols-6 lg:inline-flex lg:h-10 lg:w-auto bg-muted rounded-md">
            {settingsTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger 
                  key={tab.id}
                  value={tab.id}
                  className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 p-2 sm:p-3 lg:px-4 lg:py-2 text-xs sm:text-sm data-[state=active]:bg-background"
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="hidden sm:inline lg:inline">{tab.label}</span>
                  <span className="sm:hidden text-[10px] leading-tight text-center">
                    {tab.label.split(' ')[0]}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          <TabsContent value="general" className="mt-0">
            {renderGeneralSettings()}
          </TabsContent>
          <TabsContent value="branches" className="mt-0">
            {renderBranchSettings()}
          </TabsContent>
          <TabsContent value="users" className="mt-0">
            {renderUserSettings()}
          </TabsContent>
          <TabsContent value="notifications" className="mt-0">
            {renderNotificationSettings()}
          </TabsContent>
          <TabsContent value="data" className="mt-0">
            {renderDataSettings()}
          </TabsContent>
          <TabsContent value="security" className="mt-0">
            {renderSecuritySettings()}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default SettingsManagement;