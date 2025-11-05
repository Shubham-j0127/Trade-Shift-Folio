import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, PieChart } from "lucide-react";
import { useEffect, useState } from "react";

export const PortfolioOverview = () => {
  const [portfolioValue, setPortfolioValue] = useState(125430.50);
  const [dayChange, setDayChange] = useState(2340.25);
  const [dayChangePercent, setDayChangePercent] = useState(1.90);

  useEffect(() => {
    const interval = setInterval(() => {
      const change = (Math.random() - 0.5) * 100;
      setPortfolioValue(prev => prev + change);
      setDayChange(prev => prev + change);
      setDayChangePercent((dayChange / portfolioValue) * 100);
    }, 3000);

    return () => clearInterval(interval);
  }, [dayChange, portfolioValue]);

  const isPositive = dayChange >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="p-6 bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Total Value</span>
          <DollarSign className="w-5 h-5 text-primary" />
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-bold text-foreground">
            ${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </Card>

      <Card className="p-6 bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Today's Change</span>
          {isPositive ? (
            <TrendingUp className="w-5 h-5 text-success" />
          ) : (
            <TrendingDown className="w-5 h-5 text-danger" />
          )}
        </div>
        <div className="space-y-1">
          <p className={`text-3xl font-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
            {isPositive ? '+' : ''}${Math.abs(dayChange).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className={`text-sm ${isPositive ? 'text-success' : 'text-danger'}`}>
            {isPositive ? '+' : ''}{dayChangePercent.toFixed(2)}%
          </p>
        </div>
      </Card>

      <Card className="p-6 bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Total Invested</span>
          <PieChart className="w-5 h-5 text-chart-2" />
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-bold text-foreground">$98,250.00</p>
          <p className="text-sm text-success">+27.68% Return</p>
        </div>
      </Card>

      <Card className="p-6 bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Cash Balance</span>
          <DollarSign className="w-5 h-5 text-warning" />
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-bold text-foreground">$12,450.00</p>
          <p className="text-sm text-muted-foreground">Available to trade</p>
        </div>
      </Card>
    </div>
  );
};
