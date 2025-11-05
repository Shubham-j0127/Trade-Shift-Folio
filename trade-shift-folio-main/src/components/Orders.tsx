import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Order {
  id: string;
  symbol: string;
  order_type: string;
  quantity: number;
  price: number;
  status: string;
  created_at: string;
  executed_at?: string;
}

export const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    
    // Subscribe to real-time updates
    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders'
        },
        () => fetchOrders()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      toast.error("Failed to fetch orders");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openOrders = orders.filter(o => o.status === 'open');
  const executedOrders = orders.filter(o => o.status === 'executed');

  const OrderTable = ({ orders }: { orders: Order[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Symbol</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No orders found
            </TableCell>
          </TableRow>
        ) : (
          orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-medium">{order.symbol}</TableCell>
              <TableCell>
                <Badge variant={order.order_type === 'buy' ? 'default' : 'destructive'}>
                  {order.order_type.toUpperCase()}
                </Badge>
              </TableCell>
              <TableCell>{order.quantity}</TableCell>
              <TableCell>${order.price}</TableCell>
              <TableCell>
                {new Date(order.status === 'executed' && order.executed_at ? order.executed_at : order.created_at).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading orders...</p>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gradient-card border-border shadow-card">
      <h2 className="text-xl font-bold text-foreground mb-4">Orders</h2>
      <Tabs defaultValue="open">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="open">Open ({openOrders.length})</TabsTrigger>
          <TabsTrigger value="executed">Executed ({executedOrders.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="open">
          <OrderTable orders={openOrders} />
        </TabsContent>
        <TabsContent value="executed">
          <OrderTable orders={executedOrders} />
        </TabsContent>
      </Tabs>
    </Card>
  );
};