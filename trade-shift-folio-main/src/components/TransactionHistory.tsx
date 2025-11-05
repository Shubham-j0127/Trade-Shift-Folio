import { Card } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, Clock } from "lucide-react";

interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  quantity: number;
  price: number;
  timestamp: string;
}

const mockTransactions: Transaction[] = [
  { id: '1', type: 'buy', symbol: 'AAPL', quantity: 50, price: 178.25, timestamp: '10:30 AM' },
  { id: '2', type: 'sell', symbol: 'TSLA', quantity: 25, price: 245.80, timestamp: '11:45 AM' },
  { id: '3', type: 'buy', symbol: 'MSFT', quantity: 30, price: 412.30, timestamp: '1:15 PM' },
  { id: '4', type: 'buy', symbol: 'GOOGL', quantity: 15, price: 138.50, timestamp: '2:30 PM' },
  { id: '5', type: 'sell', symbol: 'NVDA', quantity: 10, price: 875.20, timestamp: '3:45 PM' },
];

export const TransactionHistory = () => {
  return (
    <Card className="p-6 bg-gradient-card border-border shadow-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground">Recent Transactions</h2>
          <p className="text-sm text-muted-foreground">Your latest trades</p>
        </div>
        <Clock className="w-5 h-5 text-muted-foreground" />
      </div>

      <div className="space-y-3">
        {mockTransactions.map((transaction) => (
          <div 
            key={transaction.id} 
            className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-all duration-200"
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                transaction.type === 'buy' ? 'bg-success/20' : 'bg-danger/20'
              }`}>
                {transaction.type === 'buy' ? (
                  <ArrowDownRight className="w-5 h-5 text-success" />
                ) : (
                  <ArrowUpRight className="w-5 h-5 text-danger" />
                )}
              </div>
              <div>
                <p className="font-semibold text-foreground">{transaction.symbol}</p>
                <p className="text-sm text-muted-foreground">
                  {transaction.type.toUpperCase()} {transaction.quantity} shares
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground">
                ${(transaction.quantity * transaction.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-sm text-muted-foreground">{transaction.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
