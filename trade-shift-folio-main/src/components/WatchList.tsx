import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Eye } from "lucide-react";
import { useEffect, useState } from "react";

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

interface WatchListProps {
  onSelectSymbol: (symbol: string) => void;
  selectedSymbol: string;
}

const initialStocks: Stock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.25, change: 2.35, changePercent: 1.34 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 245.80, change: -5.20, changePercent: -2.07 },
  { symbol: 'MSFT', name: 'Microsoft', price: 412.30, change: 8.15, changePercent: 2.02 },
  { symbol: 'GOOGL', name: 'Alphabet', price: 138.50, change: 1.25, changePercent: 0.91 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 875.20, change: 12.40, changePercent: 1.44 },
];

export const WatchList = ({ onSelectSymbol, selectedSymbol }: WatchListProps) => {
  const [stocks, setStocks] = useState(initialStocks);

  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => prev.map(stock => {
        const priceChange = (Math.random() - 0.5) * 2;
        const newPrice = stock.price + priceChange;
        const newChange = stock.change + priceChange;
        return {
          ...stock,
          price: newPrice,
          change: newChange,
          changePercent: (newChange / (newPrice - newChange)) * 100,
        };
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="p-6 bg-gradient-card border-border shadow-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground">Watchlist</h2>
          <p className="text-sm text-muted-foreground">Track your favorites</p>
        </div>
        <Eye className="w-5 h-5 text-muted-foreground" />
      </div>

      <div className="space-y-2">
        {stocks.map((stock) => {
          const isPositive = stock.change >= 0;
          const isSelected = stock.symbol === selectedSymbol;
          
          return (
            <button
              key={stock.symbol}
              onClick={() => onSelectSymbol(stock.symbol)}
              className={`w-full p-4 rounded-lg transition-all duration-200 text-left ${
                isSelected 
                  ? 'bg-primary/20 border border-primary shadow-glow' 
                  : 'bg-secondary/50 hover:bg-secondary border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-bold text-foreground">{stock.symbol}</p>
                  <p className="text-xs text-muted-foreground">{stock.name}</p>
                </div>
                <div className={`flex items-center gap-1 ${isPositive ? 'text-success' : 'text-danger'}`}>
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold text-foreground">
                  ${stock.price.toFixed(2)}
                </p>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${isPositive ? 'text-success' : 'text-danger'}`}>
                    {isPositive ? '+' : ''}{stock.change.toFixed(2)}
                  </p>
                  <p className={`text-xs ${isPositive ? 'text-success' : 'text-danger'}`}>
                    {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};
