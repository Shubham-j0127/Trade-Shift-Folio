import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState, useEffect } from "react";

interface OptionChainProps {
  symbol: string;
}

interface OptionData {
  strike: number;
  callOI: number;
  callVolume: number;
  putOI: number;
  putVolume: number;
}

export const OptionChain = ({ symbol }: OptionChainProps) => {
  const [options, setOptions] = useState<OptionData[]>([]);

  useEffect(() => {
    // Generate realistic option chain data
    const basePrice = 178;
    const strikes = [];
    
    for (let i = -5; i <= 5; i++) {
      const strike = basePrice + (i * 5);
      strikes.push({
        strike,
        callOI: Math.floor(Math.random() * 10000) + 1000,
        callVolume: Math.floor(Math.random() * 5000) + 500,
        putOI: Math.floor(Math.random() * 10000) + 1000,
        putVolume: Math.floor(Math.random() * 5000) + 500,
      });
    }
    
    setOptions(strikes);
  }, [symbol]);

  return (
    <Card className="p-4 bg-card border-border">
      <h3 className="text-lg font-semibold text-foreground mb-4">{symbol} Option Chain</h3>
      <div className="overflow-auto max-h-[300px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-success">Call OI</TableHead>
              <TableHead className="text-success">Call Vol</TableHead>
              <TableHead className="text-center font-bold">Strike</TableHead>
              <TableHead className="text-danger">Put Vol</TableHead>
              <TableHead className="text-danger">Put OI</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {options.map((opt) => (
              <TableRow key={opt.strike}>
                <TableCell className="text-success">{opt.callOI.toLocaleString()}</TableCell>
                <TableCell className="text-success">{opt.callVolume.toLocaleString()}</TableCell>
                <TableCell className="text-center font-semibold">{opt.strike}</TableCell>
                <TableCell className="text-danger">{opt.putVolume.toLocaleString()}</TableCell>
                <TableCell className="text-danger">{opt.putOI.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};