import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface TradingPanelProps {
  symbol: string;
}

export const TradingPanel = ({ symbol }: TradingPanelProps) => {
  const [quantity, setQuantity] = useState("");
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [price] = useState(178.25);

  const handleTrade = async () => {
    if (!quantity || parseFloat(quantity) <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please login to trade");
        return;
      }

      // Create order
      const { error: orderError } = await supabase.from('orders').insert({
        user_id: user.id,
        symbol,
        order_type: orderType,
        quantity: parseInt(quantity),
        price,
        status: 'executed',
        executed_at: new Date().toISOString()
      });

      if (orderError) throw orderError;

      // Update holdings for buy orders
      if (orderType === 'buy') {
        const { data: existingHolding } = await supabase
          .from('holdings')
          .select('*')
          .eq('user_id', user.id)
          .eq('symbol', symbol)
          .single();

        if (existingHolding) {
          const newQuantity = existingHolding.quantity + parseInt(quantity);
          const newAvgPrice = ((existingHolding.avg_price * existingHolding.quantity) + (price * parseInt(quantity))) / newQuantity;
          
          await supabase
            .from('holdings')
            .update({ 
              quantity: newQuantity, 
              avg_price: parseFloat(newAvgPrice.toFixed(2))
            })
            .eq('id', existingHolding.id);
        } else {
          await supabase.from('holdings').insert({
            user_id: user.id,
            symbol,
            quantity: parseInt(quantity),
            avg_price: price
          });
        }
      }

      // Create position
      await supabase.from('positions').insert({
        user_id: user.id,
        symbol,
        quantity: parseInt(quantity),
        entry_price: price,
        current_price: price,
        profit_loss: 0
      });

      const action = orderType === 'buy' ? 'Bought' : 'Sold';
      toast.success(`${action} ${quantity} shares of ${symbol}`, {
        description: "Order executed successfully",
      });
      setQuantity("");
    } catch (error: any) {
      toast.error("Failed to execute trade");
      console.error(error);
    }
  };

  return (
    <Card className="p-6 bg-gradient-card border-border shadow-card">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground">Trade {symbol}</h2>
        <p className="text-sm text-muted-foreground">Execute your orders</p>
      </div>

      <Tabs defaultValue="buy" className="w-full" onValueChange={(value) => setOrderType(value as 'buy' | 'sell')}>
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-secondary">
          <TabsTrigger 
            value="buy" 
            className="data-[state=active]:bg-success data-[state=active]:text-success-foreground"
          >
            <ArrowDownRight className="w-4 h-4 mr-2" />
            Buy
          </TabsTrigger>
          <TabsTrigger 
            value="sell"
            className="data-[state=active]:bg-danger data-[state=active]:text-danger-foreground"
          >
            <ArrowUpRight className="w-4 h-4 mr-2" />
            Sell
          </TabsTrigger>
        </TabsList>

        <TabsContent value="buy" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="buy-quantity" className="text-foreground">Quantity</Label>
            <Input
              id="buy-quantity"
              type="number"
              placeholder="Enter number of shares"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="bg-secondary border-border text-foreground"
            />
          </div>
          
          <div className="p-4 rounded-lg bg-secondary/50 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Available Cash</span>
              <span className="font-semibold text-foreground">$12,450.00</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Estimated Cost</span>
              <span className="font-semibold text-foreground">
                ${quantity ? (parseFloat(quantity) * 178.25).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>

          <Button 
            onClick={handleTrade}
            className="w-full bg-gradient-primary hover:opacity-90 transition-opacity text-white font-semibold shadow-glow"
          >
            Buy {symbol}
          </Button>
        </TabsContent>

        <TabsContent value="sell" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sell-quantity" className="text-foreground">Quantity</Label>
            <Input
              id="sell-quantity"
              type="number"
              placeholder="Enter number of shares"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="bg-secondary border-border text-foreground"
            />
          </div>
          
          <div className="p-4 rounded-lg bg-secondary/50 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shares Owned</span>
              <span className="font-semibold text-foreground">50</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Estimated Value</span>
              <span className="font-semibold text-foreground">
                ${quantity ? (parseFloat(quantity) * 178.25).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>

          <Button 
            onClick={handleTrade}
            className="w-full bg-gradient-danger hover:opacity-90 transition-opacity text-white font-semibold"
          >
            Sell {symbol}
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );
};
