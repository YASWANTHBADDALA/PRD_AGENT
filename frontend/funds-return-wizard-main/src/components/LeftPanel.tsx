import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE || "http://127.0.0.1:8000";

interface LeftPanelProps {
  onSampleLoaded: (data: any) => void;
  workflowInput?: any;
}

export function LeftPanel({ onSampleLoaded, workflowInput }: LeftPanelProps) {
  const [loading, setLoading] = useState(false);
  const [lastLoaded, setLastLoaded] = useState<Date | null>(null);
  // currency conversion mini-tool
  const [fromCcy, setFromCcy] = useState("USD");
  const [toCcy, setToCcy] = useState("AUD");
  const [amount, setAmount] = useState<number>(100);
  // Sync converter from workflow input
  React.useEffect(() => {
    try {
      if (!workflowInput) return;
      const c = workflowInput.case || {};
      const fx = workflowInput.fx || {};
      const ret = c.return?.returned_amount;
      if (ret?.currency) {
        setFromCcy(String(ret.currency).toUpperCase());
      }
      if (typeof ret?.value === "number") {
        setAmount(ret.value);
      }
      // default conversion target
      setToCcy("AUD");
    } catch (_e) {
      /* ignore */
    }
  }, [workflowInput]);
  const [convLoading, setConvLoading] = useState(false);
  const [convResult, setConvResult] = useState<string>("");

  const handleLoadSample = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/samples/scenario-a`);
      if (response.ok) {
        const data = await response.json();
        onSampleLoaded(data);
        setLastLoaded(new Date());
      } else {
        console.error("Failed to load sample data");
      }
    } catch (error) {
      console.error("Error loading sample:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="w-72 border-r border-card-border/50 bg-card/30 backdrop-blur-md">
      <div className="p-6 space-y-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
          <div className="p-4">
            <div className="flex items-center space-x-2 mb-3">
              <div className="h-6 w-6 rounded-md bg-gradient-primary flex items-center justify-center">
                <span className="text-[10px] font-bold text-primary-foreground">
                  S
                </span>
              </div>
              <div>
                <h2 className="font-semibold text-sm text-card-foreground">
                  Sample Data
                </h2>
                <p className="text-[10px] text-muted-foreground">
                  Load test scenarios
                </p>
              </div>
            </div>

            <Button
              onClick={handleLoadSample}
              disabled={loading}
              className="w-full mb-3 bg-gradient-primary hover:opacity-90 text-primary-foreground font-medium shadow-md transition-all duration-200 hover:shadow-lg group py-2"
            >
              <div className="flex items-center space-x-2">
                {loading && (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                )}
                <span>{loading ? "Loading..." : "Load Sample A"}</span>
              </div>
            </Button>

            {lastLoaded && (
              <div className="space-y-3 animate-fade-in">
                <Badge
                  variant="outline"
                  className="bg-success-light text-success border-success/30 font-medium"
                >
                  ✓ Sample Loaded
                </Badge>
                <p className="text-[10px] text-muted-foreground">
                  Last loaded: {lastLoaded.toLocaleTimeString()}
                </p>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-card-border/30">
              <p className="text-[11px] font-medium text-muted-foreground mb-2">
                Sample includes:
              </p>
              <div className="space-y-2">
                {[
                  { label: "Case PI-2025-00918", icon: "📄" },
                  { label: "Complete validation data", icon: "✅" },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-2 text-[11px] text-muted-foreground"
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Currency conversion mini-tab */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
          <div className="p-4">
            <div className="flex items-center space-x-2 mb-3">
              <div className="h-6 w-6 rounded-md bg-gradient-primary flex items-center justify-center">
                <span className="text-[10px] font-bold text-primary-foreground">
                  FX
                </span>
              </div>
              <div>
                <h2 className="font-semibold text-sm text-card-foreground">
                  Currency convertion
                </h2>
                <p className="text-[10px] text-muted-foreground">
                  Quick convert using FX agent
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">From</span>
                <input
                  value={fromCcy}
                  onChange={(e) => setFromCcy(e.target.value.toUpperCase())}
                  className="w-16 px-2 py-1 rounded border border-card-border/40 bg-background/60"
                />
                <span className="text-muted-foreground">To</span>
                <input
                  value={toCcy}
                  onChange={(e) => setToCcy(e.target.value.toUpperCase())}
                  className="w-16 px-2 py-1 rounded border border-card-border/40 bg-background/60"
                />
                <span className="text-muted-foreground">Amt</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className="w-20 px-2 py-1 rounded border border-card-border/40 bg-background/60"
                />
              </div>
              <Button
                onClick={async () => {
                  try {
                    setConvLoading(true);
                    setConvResult("");
                    const res = await fetch(`${API_BASE_URL}/api/fx/convert`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        from_currency: fromCcy,
                        to_currency: toCcy,
                        amount,
                      }),
                    });
                    if (!res.ok) {
                      throw new Error("FX convert failed");
                    }
                    const data = await res.json();
                    setConvResult(
                      `${data.amount} ${data.from_currency} → ${data.converted_amount} ${data.to_currency} @ ${data.exchange_rate}`
                    );
                  } catch (err: any) {
                    setConvResult(err.message);
                  } finally {
                    setConvLoading(false);
                  }
                }}
                disabled={convLoading}
                className="w-full bg-gradient-primary text-primary-foreground py-2"
              >
                {convLoading ? "Converting..." : "Convert"}
              </Button>
              {convResult && (
                <div className="text-[11px] text-card-foreground break-words">
                  {convResult}
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </aside>
  );
}
