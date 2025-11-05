import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MarketChartProps {
  symbol: string;
}

export const MarketChart = ({ symbol }: MarketChartProps) => {
  const [data, setData] = useState<any[]>([]);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);

  useEffect(() => {
    const basePrice = Math.random() * 200 + 100;
    const initialData = Array.from({ length: 30 }, (_, i) => ({
      time: `${9 + Math.floor(i / 2)}:${i % 2 === 0 ? '00' : '30'}`,
      price: basePrice + (Math.random() - 0.5) * 20,
    }));
    setData(initialData);
    setCurrentPrice(initialData[initialData.length - 1].price);
    setPriceChange(initialData[initialData.length - 1].price - initialData[0].price);

    const interval = setInterval(() => {
      setData(prev => {
        const newPrice = prev[prev.length - 1].price + (Math.random() - 0.5) * 2;
        const newData = [...prev.slice(1), {
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          price: newPrice,
        }];
        setCurrentPrice(newPrice);
        setPriceChange(newPrice - prev[0].price);
        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [symbol]);

  const isPositive = priceChange >= 0;
  const changePercent = (priceChange / (currentPrice - priceChange)) * 100;

  return (
    <Card className="p-6 bg-gradient-card border-border shadow-card">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{symbol}</h2>
            <p className="text-sm text-muted-foreground">Real-time Market Data</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-foreground">
              ${currentPrice.toFixed(2)}
            </p>
            <div className={`flex items-center gap-1 justify-end ${isPositive ? 'text-success' : 'text-danger'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="font-semibold">
                {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={isPositive ? "hsl(160, 84%, 39%)" : "hsl(0, 84%, 60%)"} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={isPositive ? "hsl(160, 84%, 39%)" : "hsl(0, 84%, 60%)"} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 28%, 20%)" />
          <XAxis 
            dataKey="time" 
            stroke="hsl(218, 11%, 65%)"
            tick={{ fill: 'hsl(218, 11%, 65%)' }}
          />
          <YAxis 
            stroke="hsl(218, 11%, 65%)"
            tick={{ fill: 'hsl(218, 11%, 65%)' }}
            domain={['auto', 'auto']}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(224, 44%, 14%)', 
              border: '1px solid hsl(215, 28%, 20%)',
              borderRadius: '8px',
              color: 'hsl(210, 40%, 98%)'
            }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={isPositive ? "hsl(160, 84%, 39%)" : "hsl(0, 84%, 60%)"}
            strokeWidth={2}
            fill="url(#colorPrice)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
};
