import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE || "http://127.0.0.1:8000";

export function VisualFlowTab() {
  const [gateKeys, setGateKeys] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/policy/gates/keys`);
        if (!res.ok) throw new Error("Failed to load gate keys");
        const data = await res.json();
        setGateKeys(data.keys || []);
      } catch (e: any) {
        setError(e.message);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">
                🧭
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-card-foreground">
                Visual Flow
              </h3>
              <p className="text-sm text-muted-foreground">
                Graphical view of LangGraph workflow and policy gates
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Flow Diagram */}
            <div className="lg:col-span-2">
              <div className="rounded-lg bg-background/40 border border-card-border/40 p-4 overflow-auto">
                <svg viewBox="0 0 980 500" className="w-full h-[520px]">
                  <defs>
                    <marker
                      id="arrow"
                      markerWidth="8"
                      markerHeight="8"
                      refX="8"
                      refY="4"
                      orient="auto"
                    >
                      <polygon points="0 0, 8 4, 0 8" fill="#9CA3AF" />
                    </marker>
                    <linearGradient id="nodeGrad" x1="0" x2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#f8fafc" />
                    </linearGradient>
                  </defs>
                  {/* Nodes */}
                  <g>
                    {/* policy */}
                    <rect
                      x="40"
                      y="40"
                      width="180"
                      height="60"
                      rx="10"
                      className="fill-white stroke-gray-300"
                    />
                    <text
                      x="130"
                      y="75"
                      textAnchor="middle"
                      className="fill-gray-800 font-semibold"
                    >
                      policy
                    </text>
                    <text
                      x="130"
                      y="92"
                      textAnchor="middle"
                      className="fill-gray-500 text-sm"
                    >
                      policy_gates()
                    </text>
                  </g>

                  {/* fx_calc */}
                  <g>
                    <rect
                      x="340"
                      y="40"
                      width="200"
                      height="60"
                      rx="10"
                      className="fill-white stroke-gray-300"
                    />
                    <text
                      x="440"
                      y="75"
                      textAnchor="middle"
                      className="fill-gray-800 font-semibold"
                    >
                      fx_calc
                    </text>
                    <text
                      x="440"
                      y="92"
                      textAnchor="middle"
                      className="fill-gray-500 text-sm"
                    >
                      compute_fx_loss_aud()
                    </text>
                  </g>

                  {/* refund_aud */}
                  <g>
                    <rect
                      x="660"
                      y="40"
                      width="200"
                      height="60"
                      rx="10"
                      className="fill-white stroke-gray-300"
                    />
                    <text
                      x="760"
                      y="75"
                      textAnchor="middle"
                      className="fill-gray-800 font-semibold"
                    >
                      refund_aud
                    </text>
                    <text
                      x="760"
                      y="92"
                      textAnchor="middle"
                      className="fill-gray-500 text-sm"
                    >
                      build_aud_refund()
                    </text>
                  </g>

                  {/* scenario3 */}
                  <g>
                    <rect
                      x="340"
                      y="220"
                      width="200"
                      height="60"
                      rx="10"
                      className="fill-white stroke-gray-300"
                    />
                    <text
                      x="440"
                      y="255"
                      textAnchor="middle"
                      className="fill-gray-800 font-semibold"
                    >
                      scenario3
                    </text>
                    <text
                      x="440"
                      y="272"
                      textAnchor="middle"
                      className="fill-gray-500 text-xs"
                    >
                      Exception route
                    </text>
                  </g>

                  {/* Edges */}
                  {/* policy -> fx_calc */}
                  <path
                    d="M220 70 L340 70"
                    stroke="#9CA3AF"
                    fill="none"
                    markerEnd="url(#arrow)"
                  />
                  <text
                    x="280"
                    y="58"
                    textAnchor="middle"
                    className="fill-gray-600 text-sm"
                  >
                    eligible = true
                  </text>

                  {/* policy -> scenario3 */}
                  <path
                    d="M130 100 L130 220 L340 250"
                    stroke="#E5E7EB"
                    fill="none"
                    markerEnd="url(#arrow)"
                  />
                  <text
                    x="220"
                    y="220"
                    textAnchor="middle"
                    className="fill-gray-600 text-sm"
                  >
                    eligible = false
                  </text>

                  {/* fx_calc -> refund_aud */}
                  <path
                    d="M540 70 L660 70"
                    stroke="#10B981"
                    fill="none"
                    markerEnd="url(#arrow)"
                  />
                  <text
                    x="600"
                    y="58"
                    textAnchor="middle"
                    className="fill-green-600 text-sm"
                  >
                    loss ≤ 300
                  </text>

                  {/* fx_calc -> scenario3 */}
                  <path
                    d="M440 100 L440 220"
                    stroke="#F59E0B"
                    fill="none"
                    markerEnd="url(#arrow)"
                  />
                  <text x="455" y="160" className="fill-yellow-600 text-sm">
                    loss &gt; 300
                  </text>
                </svg>

                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  <Badge className="bg-success/20 text-success border-success/30">
                    loss ≤ 300 → AUD_REFUND
                  </Badge>
                  <Badge className="bg-warning-light/50 text-warning border-warning/30">
                    loss &gt; 300 → SCENARIO_3
                  </Badge>
                </div>
              </div>
            </div>

            {/* Gates Panel */}
            <div>
              <div className="rounded-lg bg-background/40 border border-card-border/40 p-4 h-full">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-card-foreground">
                    Policy Gates
                  </h4>
                  <Badge variant="outline" className="bg-secondary/30">
                    from services.policy_gates
                  </Badge>
                </div>
                {error && (
                  <div className="text-xs text-destructive">{error}</div>
                )}
                <ul className="text-sm space-y-2 list-disc list-inside">
                  {gateKeys.length === 0 && !error && (
                    <li className="text-muted-foreground">Loading…</li>
                  )}
                  {gateKeys.map((k) => (
                    <li key={k} className="capitalize">
                      {k.replace("_", " ")}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
