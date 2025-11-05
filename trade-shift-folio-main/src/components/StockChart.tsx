import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useState, useEffect } from "react";

interface StockChartProps {
  symbol: string;
}

export const StockChart = ({ symbol }: StockChartProps) => {
  const [chartData, setChartData] = useState<{ time: string; price: number }[]>([]);

  useEffect(() => {
    // Generate realistic intraday stock data
    const generateData = () => {
      const data = [];
      let price = 178 + Math.random() * 10;
      
      for (let i = 0; i < 30; i++) {
        const change = (Math.random() - 0.5) * 2;
        price = Math.max(170, Math.min(190, price + change));
        
        data.push({
          time: `${9 + Math.floor(i / 6)}:${(i % 6) * 10}`,
          price: parseFloat(price.toFixed(2))
        });
      }
      return data;
    };

    setChartData(generateData());
    
    const interval = setInterval(() => {
      setChartData(prev => {
        const newData = [...prev];
        const lastPrice = newData[newData.length - 1].price;
        const change = (Math.random() - 0.5) * 2;
        newData.shift();
        newData.push({
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          price: parseFloat((lastPrice + change).toFixed(2))
        });
        return newData;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [symbol]);

  return (
    <Card className="p-4 bg-card border-border">
      <h3 className="text-lg font-semibold text-foreground mb-4">{symbol} Chart</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <XAxis 
            dataKey="time" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            domain={['dataMin - 2', 'dataMax + 2']}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px'
            }}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="hsl(var(--primary))" 
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};