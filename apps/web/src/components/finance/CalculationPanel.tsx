import React from 'react';
import { Info, Calculator } from 'lucide-react';

interface CalculationPanelProps {
  title: string;
  formula: string;
  inputs: { label: string; value: string | number }[];
  result: { label: string; value: string | number };
  note?: string;
}

export function CalculationPanel({ title, formula, inputs, result, note }: CalculationPanelProps) {
  return (
    <div className="bg-secondary/20 border border-border rounded-xl p-6 mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold uppercase tracking-wider">{title}</h3>
      </div>
      
      <div className="bg-background rounded-lg p-4 mb-4 font-mono text-sm border border-border/50">
        <span className="text-muted-foreground block mb-2 font-sans font-semibold uppercase tracking-widest text-xs">Formula</span>
        <div className="text-primary">{formula}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {inputs.map((input, idx) => (
          <div key={idx} className="bg-muted/30 p-3 rounded-lg border border-border/30">
            <span className="text-muted-foreground block text-xs uppercase tracking-widest">{input.label}</span>
            <span className="font-mono font-bold">{input.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg flex justify-between items-center">
        <span className="font-bold uppercase tracking-wider">{result.label}</span>
        <span className="text-xl font-black font-mono text-primary">{result.value}</span>
      </div>

      {note && (
        <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground bg-muted p-3 rounded-lg">
          <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>{note}</p>
        </div>
      )}
    </div>
  );
}
