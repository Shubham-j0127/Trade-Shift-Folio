import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Holding {
  id: string;
  symbol: string;
  quantity: number;
  avg_price: number;
}

interface Position {
  id: string;
  symbol: string;
  quantity: number;
  entry_price: number;
  current_price?: number;
  profit_loss?: number;
}

export const Portfolio = () => {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    
    // Subscribe to real-time updates
    const holdingsChannel = supabase
      .channel('holdings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'holdings' }, fetchData)
      .subscribe();

    const positionsChannel = supabase
      .channel('positions-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'positions' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(holdingsChannel);
      supabase.removeChannel(positionsChannel);
    };
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [holdingsRes, positionsRes] = await Promise.all([
        supabase.from('holdings').select('*').eq('user_id', user.id),
        supabase.from('positions').select('*').eq('user_id', user.id)
      ]);

      if (holdingsRes.error) throw holdingsRes.error;
      if (positionsRes.error) throw positionsRes.error;

      setHoldings(holdingsRes.data || []);
      setPositions(positionsRes.data || []);
    } catch (error: any) {
      toast.error("Failed to fetch portfolio data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading portfolio...</p>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-card border-border shadow-card">
      <h2 className="text-xl font-bold text-foreground mb-4">Portfolio</h2>
      <Tabs defaultValue="holdings">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="holdings">Holdings ({holdings.length})</TabsTrigger>
          <TabsTrigger value="positions">Positions ({positions.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="holdings">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Symbol</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Avg Price</TableHead>
                <TableHead>Total Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {holdings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No holdings found
                  </TableCell>
                </TableRow>
              ) : (
                holdings.map((holding) => (
                  <TableRow key={holding.id}>
                    <TableCell className="font-medium">{holding.symbol}</TableCell>
                    <TableCell>{holding.quantity}</TableCell>
                    <TableCell>${holding.avg_price}</TableCell>
                    <TableCell>${(holding.quantity * holding.avg_price).toFixed(2)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        <TabsContent value="positions">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Symbol</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Entry Price</TableHead>
                <TableHead>Current Price</TableHead>
                <TableHead>P&L</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {positions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No positions found
                  </TableCell>
                </TableRow>
              ) : (
                positions.map((position) => {
                  const pl = position.profit_loss || 0;
                  const isProfit = pl >= 0;
                  
                  return (
                    <TableRow key={position.id}>
                      <TableCell className="font-medium">{position.symbol}</TableCell>
                      <TableCell>{position.quantity}</TableCell>
                      <TableCell>${position.entry_price}</TableCell>
                      <TableCell>${position.current_price || position.entry_price}</TableCell>
                      <TableCell className={isProfit ? "text-success" : "text-danger"}>
                        <div className="flex items-center gap-1">
                          {isProfit ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                          ${Math.abs(pl).toFixed(2)}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </Card>
  );
};