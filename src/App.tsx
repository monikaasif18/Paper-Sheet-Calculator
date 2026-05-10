/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  Calculator, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Layers, 
  Ruler, 
  Info,
  ChevronRight,
  Printer,
  Banknote,
  DollarSign,
  Scissors,
  BookOpen,
  Plus,
  Zap,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Unit = 'mm' | 'cm' | 'in';

const UNIT_LABELS: Record<Unit, string> = {
  mm: 'mm',
  cm: 'cm',
  in: 'inches'
};

const CONVERSION: Record<Unit, number> = {
  mm: 1,
  cm: 10,
  in: 25.4
};

export default function App() {
  // States for Parent Sheet
  const [parentW, setParentW] = useState<number>(20);
  const [parentH, setParentH] = useState<number>(30);
  
  // States for Child Sheet
  const [childW, setChildW] = useState<number>(5);
  const [childH, setChildH] = useState<number>(7);
  
  // State for Unit
  const [unit, setUnit] = useState<Unit>('in');
  
  // Margin / Bleed
  const [margin, setMargin] = useState<number>(0);

  // Cost States
  const [targetQuantity, setTargetQuantity] = useState<number>(1000);
  const [paperRate, setPaperRate] = useState<number>(0);
  const [printingCost, setPrintingCost] = useState<number>(0);
  const [plateCost, setPlateCost] = useState<number>(0);
  const [cuttingCost, setCuttingCost] = useState<number>(0);
  const [bindingCost, setBindingCost] = useState<number>(0);
  const [laminationCost, setLaminationCost] = useState<number>(0);
  const [dieCost, setDieCost] = useState<number>(0);
  const [otherCost, setOtherCost] = useState<number>(0);

  // Calculations
  const results = useMemo(() => {
    const defaultResult = { 
      basic: 0, 
      rotated: 0, 
      optimal: 0, 
      isRotatedOptimal: false,
      basicGrid: { cols: 0, rows: 0 },
      rotatedGrid: { cols: 0, rows: 0 }
    };

    if (parentW <= 0 || parentH <= 0 || childW <= 0 || childH <= 0) {
      return defaultResult;
    }

    const pW = parentW - (margin * 2);
    const pH = parentH - (margin * 2);

    if (pW <= 0 || pH <= 0) return defaultResult;

    // Standard Layout (Normal)
    const basicCols = Math.floor(pW / childW);
    const basicRows = Math.floor(pH / childH);
    const basicTotal = Math.max(0, basicCols * basicRows);

    // Rotated Layout (Flip child dimensions)
    const rotatedCols = Math.floor(pW / childH);
    const rotatedRows = Math.floor(pH / childW);
    const rotatedTotal = Math.max(0, rotatedCols * rotatedRows);

    const isRotatedOptimal = rotatedTotal > basicTotal;
    const optimal = Math.max(basicTotal, rotatedTotal);

    return {
      basic: basicTotal,
      rotated: rotatedTotal,
      optimal,
      isRotatedOptimal,
      basicGrid: { cols: basicCols, rows: basicRows },
      rotatedGrid: { cols: rotatedCols, rows: rotatedRows }
    };
  }, [parentW, parentH, childW, childH, margin]);

  const utilization = useMemo(() => {
    const parentArea = parentW * parentH;
    const childArea = childW * childH;
    if (parentArea === 0) return 0;
    return ((results.optimal * childArea) / parentArea) * 100;
  }, [results.optimal, parentW, parentH, childW, childH]);

  const costData = useMemo(() => {
    if (results.optimal <= 0) return { total: 0, parentSheetsNeeded: 0, totalPaperCost: 0 };

    const parentSheetsNeeded = Math.ceil(targetQuantity / results.optimal);
    const totalPaperCost = parentSheetsNeeded * paperRate;
    const total = totalPaperCost + printingCost + plateCost + cuttingCost + bindingCost + laminationCost + dieCost + otherCost;

    return {
      total,
      parentSheetsNeeded,
      totalPaperCost
    };
  }, [results.optimal, targetQuantity, paperRate, printingCost, plateCost, cuttingCost, bindingCost, laminationCost, dieCost, otherCost]);

  const renderGrid = () => {
    const isRotated = results.isRotatedOptimal;
    const grid = isRotated ? results.rotatedGrid : results.basicGrid;
    if (!grid || results.optimal === 0) return null;

    const actualChildW = isRotated ? childH : childW;
    const actualChildH = isRotated ? childW : childH;

    // Scale for preview
    const maxDim = Math.max(parentW, parentH);
    const scale = 280 / maxDim;

    return (
      <div 
        className="relative bg-white border-2 border-gray-200 rounded-lg shadow-inner overflow-hidden mx-auto"
        style={{ 
          width: parentW * scale, 
          height: parentH * scale,
        }}
      >
        {/* Margin Preview */}
        {margin > 0 && (
          <div 
            className="absolute border border-dashed border-red-300 pointer-events-none"
            style={{
              top: margin * scale,
              left: margin * scale,
              right: margin * scale,
              bottom: margin * scale,
            }}
          />
        )}

        {/* Child rects */}
        <div 
          className="absolute flex flex-wrap content-start"
          style={{
            top: margin * scale,
            left: margin * scale,
            width: (parentW - 2 * margin) * scale,
            height: (parentH - 2 * margin) * scale,
          }}
        >
          {Array.from({ length: results.optimal }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.01, duration: 0.2 }}
              className="border border-blue-400 bg-blue-50/50 flex items-center justify-center text-[8px] text-blue-600 font-mono"
              style={{
                width: actualChildW * scale,
                height: actualChildH * scale,
              }}
            >
              {i + 1}
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans text-gray-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-600">
              <Calculator className="w-6 h-6" />
              <h1 className="text-2xl font-semibold tracking-tight">Sheet Calculator & Cost Estimator</h1>
            </div>
            <p className="text-gray-500 text-sm">Calculate layout efficiency and estimate total production costs.</p>
          </div>
          
          <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-gray-200">
            {(['mm', 'cm', 'in'] as Unit[]).map((u) => (
              <button
                key={u}
                onClick={() => setUnit(u)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  unit === u 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {UNIT_LABELS[u]}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Layout Inputs */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Dimensions Section */}
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 space-y-6">
              <div className="flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-blue-600" />
                <h2 className="font-semibold text-gray-800">Dimensions</h2>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Parent Sheet</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <input
                        type="number"
                        value={parentW}
                        onChange={(e) => setParentW(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm"
                        placeholder="Width"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-mono font-bold uppercase">{UNIT_LABELS[unit]}</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        value={parentH}
                        onChange={(e) => setParentH(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm"
                        placeholder="Height"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-mono font-bold uppercase">{UNIT_LABELS[unit]}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Child Sheet</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <input
                        type="number"
                        value={childW}
                        onChange={(e) => setChildW(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm"
                        placeholder="Width"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-mono font-bold uppercase">{UNIT_LABELS[unit]}</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        value={childH}
                        onChange={(e) => setChildH(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm"
                        placeholder="Height"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-mono font-bold uppercase">{UNIT_LABELS[unit]}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Margin / Bleed</p>
                  <div className="relative">
                    <input
                      type="number"
                      value={margin}
                      onChange={(e) => setMargin(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm"
                      placeholder="Margin per side"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-mono font-bold uppercase">{UNIT_LABELS[unit]}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Layout Stats Info */}
            <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg space-y-4">
              <div className="space-y-1">
                <p className="text-blue-200 text-[10px] font-bold uppercase tracking-widest">Efficiency</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold">{results.optimal}</span>
                  <span className="text-blue-300 text-sm font-medium">Sheets/Parent</span>
                </div>
              </div>
              <div className="h-2 bg-blue-700 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${utilization}%` }}
                  className="h-full bg-blue-300"
                />
              </div>
              <p className="text-sm font-medium text-blue-100">{utilization.toFixed(1)}% Area Utilized</p>
            </div>
          </div>

          {/* Middle Column: Preview */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col items-center justify-center min-h-[460px] space-y-6">
              <div className="w-full flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Layout Preview
                </h3>
              </div>

              {results.optimal > 0 ? (
                renderGrid()
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                    <Info className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-400 text-sm italic">Enter valid dimensions to see layout</p>
                </div>
              )}

              <div className="w-full pt-6 border-t border-gray-100 space-y-3">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-400 uppercase tracking-widest text-[10px]">Optimal Layout</span>
                  <span className="text-gray-900">
                    {results.isRotatedOptimal ? 'Rotated' : 'Standard'}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-400 uppercase tracking-widest text-[10px]">Grid</span>
                  <span className="text-gray-900">
                    {results.isRotatedOptimal 
                      ? `${results.rotatedGrid.cols} × ${results.rotatedGrid.rows}` 
                      : `${results.basicGrid.cols} × ${results.basicGrid.rows}`}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Costing */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-green-600" />
                  <h2 className="font-semibold text-gray-800">Cost Estimation</h2>
                </div>
                <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Target Pieces</label>
                    <Target className="w-3 h-3 text-gray-300" />
                  </div>
                  <input
                    type="number"
                    value={targetQuantity}
                    onChange={(e) => setTargetQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm font-medium"
                    placeholder="Total pieces needed"
                  />
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] text-gray-500 font-medium">Requires:</span>
                    <span className="text-[10px] text-blue-600 font-bold">{costData.parentSheetsNeeded} Parent Sheets</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Rate / Sheet</label>
                    <input
                      type="number"
                      value={paperRate}
                      onChange={(e) => setPaperRate(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Printing Cost</label>
                    <input
                      type="number"
                      value={printingCost}
                      onChange={(e) => setPrintingCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Plate Cost</label>
                    <input
                      type="number"
                      value={plateCost}
                      onChange={(e) => setPlateCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Cutting Cost</label>
                    <input
                      type="number"
                      value={cuttingCost}
                      onChange={(e) => setCuttingCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Binding</label>
                    <input
                      type="number"
                      value={bindingCost}
                      onChange={(e) => setBindingCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Lamination</label>
                    <input
                      type="number"
                      value={laminationCost}
                      onChange={(e) => setLaminationCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Die Cost</label>
                    <input
                      type="number"
                      value={dieCost}
                      onChange={(e) => setDieCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Other Costs</label>
                    <input
                      type="number"
                      value={otherCost}
                      onChange={(e) => setOtherCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="pt-6 mt-4 border-t border-gray-100 space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Paper Total</span>
                    <span className="text-sm font-semibold text-gray-700">{costData.totalPaperCost.toLocaleString()}</span>
                  </div>
                  <div className="bg-gray-900 text-white p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Estimated Total</p>
                      <p className="text-xs text-green-400 font-medium">Cost per piece: {(costData.total / targetQuantity || 0).toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-blue-400">{costData.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

        </div>

        {/* Info Box */}
        <div className="bg-white border border-gray-200 p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 justify-between max-w-6xl mx-auto shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Printer className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-1">
              <h4 className="text-gray-900 text-sm font-bold">Pro Tip: Bleed Consistency</h4>
              <p className="text-xs text-gray-500 leading-relaxed max-w-md">
                Always confirm the grip margin with your printer before final sizing. Some machines require up to 0.4 inches on one side for feeding.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-6 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">
              Export PDF Quote
            </button>
            <button className="px-4 py-2 border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors">
              Reset All
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="pt-8 border-t border-gray-200 text-center text-gray-400 text-xs">
          <p>© {new Date().getFullYear()} Sheet Calculator & Costing Tool. Professional Print Solutions.</p>
        </footer>

      </div>
    </div>
  );
}
