import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  variant?: "default" | "success" | "warning" | "destructive";
  className?: string;
}

const MetricCard = ({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  variant = "default",
  className 
}: MetricCardProps) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "success":
        return "border-success/20 bg-gradient-to-br from-success/5 to-success/10";
      case "warning":
        return "border-warning/20 bg-gradient-to-br from-warning/5 to-warning/10";
      case "destructive":
        return "border-destructive/20 bg-gradient-to-br from-destructive/5 to-destructive/10";
      default:
        return "border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10";
    }
  };

  const getIconStyles = () => {
    switch (variant) {
      case "success":
        return "text-success";
      case "warning":
        return "text-warning";
      case "destructive":
        return "text-destructive";
      default:
        return "text-primary";
    }
  };

  const getChangeColor = () => {
    if (change === undefined) return "";
    return change >= 0 ? "text-success" : "text-destructive";
  };

  return (
    <Card className={cn("card-metric transition-all duration-200 hover:shadow-lg", getVariantStyles(), className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-5 w-5", getIconStyles())} />
      </CardHeader>
      <CardContent>
        <div className="text-metric">{value}</div>
        {change !== undefined && (
          <p className={cn("text-xs mt-1", getChangeColor())}>
            {change >= 0 ? "+" : ""}{change}% from last month
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default MetricCard;