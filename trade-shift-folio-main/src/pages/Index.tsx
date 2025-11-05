import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PortfolioOverview } from "@/components/PortfolioOverview";
import { MarketChart } from "@/components/MarketChart";
import { TransactionHistory } from "@/components/TransactionHistory";
import { WatchList } from "@/components/WatchList";
import { TradingPanel } from "@/components/TradingPanel";
import { StockChart } from "@/components/StockChart";
import { OptionChain } from "@/components/OptionChain";
import { Header } from "@/components/Header";
import { Orders } from "@/components/Orders";
import { Portfolio } from "@/components/Portfolio";
import { Button } from "@/components/ui/button";
import { FileText, Briefcase } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [selectedSymbol, setSelectedSymbol] = useState("AAPL");
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'trading' | 'orders' | 'portfolio'>('trading');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      }
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        <PortfolioOverview />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <MarketChart symbol={selectedSymbol} />
            <TransactionHistory />
            
            {/* Chart and Option Chain */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StockChart symbol={selectedSymbol} />
              <OptionChain symbol={selectedSymbol} />
            </div>
          </div>
          
          <div className="space-y-6">
            <WatchList onSelectSymbol={setSelectedSymbol} selectedSymbol={selectedSymbol} />
            <TradingPanel symbol={selectedSymbol} />
          </div>
        </div>

        {/* Bottom action buttons */}
        <div className="flex gap-4 justify-center mt-6">
          <Button
            onClick={() => setActiveView('orders')}
            variant={activeView === 'orders' ? 'default' : 'outline'}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Orders
          </Button>
          <Button
            onClick={() => setActiveView('portfolio')}
            variant={activeView === 'portfolio' ? 'default' : 'outline'}
            className="flex items-center gap-2"
          >
            <Briefcase className="w-4 h-4" />
            Portfolio
          </Button>
        </div>

        {/* Conditional rendering for Orders and Portfolio */}
        {activeView === 'orders' && (
          <div className="mt-6">
            <Orders />
          </div>
        )}
        {activeView === 'portfolio' && (
          <div className="mt-6">
            <Portfolio />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
