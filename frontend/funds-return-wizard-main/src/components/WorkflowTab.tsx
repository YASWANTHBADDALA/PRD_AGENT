import { useState } from "react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE || "http://127.0.0.1:8000";

interface WorkflowTabProps {
  sampleData: any;
  onRun?: (payload: any) => void;
  initialPayload?: any;
}

interface WorkflowResult {
  result: {
    path: string;
    eligible: boolean;
    refund_instruction?: {
      instruction_type: string;
      source_ledger: string;
      source_amount: { currency: string; value: number };
      source_reference: string;
      sender_ref_on_debit: string;
      destination_account: { bsb: string; number: string; currency: string };
      destination_amount_fx: { fx_rate_used: number; converted_value: number };
      case_link: string;
      controls: { checker_required: boolean };
    };
    note?: string;
  };
  audit: {
    policy_gates: Record<string, boolean>;
    fx: {
      loss_aud: number;
      original_aud: number;
      refund_now_aud: number;
      threshold: number;
    };
  };
}

export function WorkflowTab({
  sampleData,
  onRun,
  initialPayload,
}: WorkflowTabProps) {
  const [jsonData, setJsonData] = useState(
    JSON.stringify(sampleData || {}, null, 2)
  );
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const parsedData = JSON.parse(jsonData);
      if (onRun) {
        onRun(parsedData);
      }

      // Client-side validation
      const validationErrors = validateWorkflowData(parsedData);
      if (validationErrors.length > 0) {
        setError(`Validation errors: ${validationErrors.join(", ")}`);
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: jsonData,
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        const errorData = await response.json();
        setError(`API Error: ${errorData.detail || "Unknown error"}`);
      }
    } catch (err) {
      setError(`Error: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  // Update JSON when sample data changes
  React.useEffect(() => {
    if (sampleData) {
      setJsonData(JSON.stringify(sampleData, null, 2));
    }
  }, [sampleData]);

  // Update JSON when an external payload (e.g., from Input Conversion) arrives
  React.useEffect(() => {
    if (initialPayload) {
      setJsonData(JSON.stringify(initialPayload, null, 2));
    }
  }, [initialPayload]);

  const hasInstruction = !!result?.result?.refund_instruction;
  const isException = result?.result?.path === "EXCEPTION_SCENARIO_3";

  const gateItems = React.useMemo(() => {
    const gates = result?.audit?.policy_gates || {};
    const blockerKeys = new Set([
      "sanctions",
      "markets",
      "amendments_active",
      "branch_channel",
    ]);

    const items = Object.entries(gates).map(([key, value]) => {
      let status: "PASS" | "NOT_APPLICABLE" | "FAIL";
      if (blockerKeys.has(key)) {
        status = value ? "FAIL" : "NOT_APPLICABLE";
      } else if (key === "reason_clear") {
        status = value ? "PASS" : "FAIL";
      } else {
        status = value ? "PASS" : "NOT_APPLICABLE";
      }
      return { gate: key, value, status };
    });

    const order: Record<string, number> = {
      PASS: 0,
      NOT_APPLICABLE: 1,
      FAIL: 2,
    };
    items.sort((a, b) => {
      const byStatus = (order[a.status] ?? 99) - (order[b.status] ?? 99);
      if (byStatus !== 0) return byStatus;
      return a.gate.localeCompare(b.gate);
    });
    return items;
  }, [result]);

  return (
    <div className="space-y-8">
      {/* Editor */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">
                ⚙️
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-card-foreground">
                Workflow Configuration
              </h3>
              <p className="text-sm text-muted-foreground">
                Configure and validate workflow parameters
              </p>
            </div>
          </div>

          <Textarea
            value={jsonData}
            onChange={(e) => setJsonData(e.target.value)}
            className="font-mono text-sm min-h-[320px] bg-background/80 backdrop-blur-sm border-card-border/50 focus:border-primary/50 transition-all duration-200"
            placeholder="Load sample data or enter JSON configuration..."
          />

          <div className="flex justify-between items-center mt-6">
            <div className="flex space-x-3">
              {error && (
                <Badge
                  variant="destructive"
                  className="bg-destructive-light text-destructive border-destructive/30 font-medium animate-fade-in"
                >
                  ⚠️ Validation Failed
                </Badge>
              )}
              {!error && jsonData.trim() && (
                <Badge
                  variant="outline"
                  className="bg-success-light text-success border-success/30 font-medium"
                >
                  ✓ Ready to Execute
                </Badge>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading || !jsonData.trim()}
              className="bg-gradient-primary hover:opacity-90 text-primary-foreground font-medium px-6 py-2 shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50"
            >
              <div className="flex items-center space-x-2">
                {loading && (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                )}
                <span>{loading ? "Processing..." : "🚀 Run Workflow"}</span>
              </div>
            </Button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-destructive-light border border-destructive/20 rounded-lg text-sm text-destructive animate-fade-in">
              <div className="flex items-center space-x-2">
                <span className="text-destructive">❌</span>
                <span className="font-medium">Validation Error:</span>
              </div>
              <p className="mt-1">{error}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-fade-in">
          {/* Result Path */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-gradient-success flex items-center justify-center">
                  <span className="text-sm font-bold text-success-foreground">
                    ✓
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-card-foreground">
                    Execution Result
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Workflow processing complete
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Badge
                  variant={
                    result.result.path === "AUD_REFUND"
                      ? "default"
                      : "destructive"
                  }
                  className={`text-sm px-4 py-2 font-medium ${
                    result.result.path === "AUD_REFUND"
                      ? "bg-gradient-success text-success-foreground shadow-lg"
                      : "bg-destructive text-destructive-foreground shadow-lg"
                  }`}
                >
                  {result.result.path}
                </Badge>

                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Eligible:
                  </span>
                  <Badge
                    variant={result.result.eligible ? "default" : "destructive"}
                    className={`font-medium ${
                      result.result.eligible
                        ? "bg-success/20 text-success border-success/30"
                        : "bg-destructive/20 text-destructive border-destructive/30"
                    }`}
                  >
                    {result.result.eligible ? "✓ Yes" : "✗ No"}
                  </Badge>
                </div>
              </div>

              {isException && result.result.note && (
                <div className="mt-4 p-4 bg-background/60 border border-card-border/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {result.result.note}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Refund Instruction (only when present) */}
          {hasInstruction && (
            <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-foreground">
                      💰
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-card-foreground">
                      Refund Instruction
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Payment processing details
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {[
                    {
                      label: "Instruction Type",
                      value: result.result.refund_instruction!.instruction_type,
                      icon: "📋",
                    },
                    {
                      label: "Source Ledger",
                      value: result.result.refund_instruction!.source_ledger,
                      icon: "🏦",
                    },
                    {
                      label: "Source Amount",
                      value: `${
                        result.result.refund_instruction!.source_amount.currency
                      } ${result.result.refund_instruction!.source_amount.value.toLocaleString()}`,
                      icon: "💵",
                    },
                    {
                      label: "Destination Account",
                      value: `${
                        result.result.refund_instruction!.destination_account
                          .bsb
                      }-${
                        result.result.refund_instruction!.destination_account
                          .number
                      }`,
                      icon: "🎯",
                    },
                    {
                      label: "FX Rate Used",
                      value:
                        result.result.refund_instruction!.destination_amount_fx
                          .fx_rate_used,
                      icon: "💱",
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="p-4 bg-background/40 backdrop-blur-sm rounded-lg border border-card-border/30"
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm">{item.icon}</span>
                        <span className="font-medium text-sm text-muted-foreground">
                          {item.label}
                        </span>
                      </div>
                      <p className="text-sm text-card-foreground font-medium">
                        {item.value}
                      </p>
                    </div>
                  ))}

                  {/* Highlighted SNDR Reference */}
                  <div className="col-span-2 p-4 bg-gradient-to-r from-primary-light/50 to-primary-light/30 backdrop-blur-sm rounded-lg border border-primary/20">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm">🔗</span>
                      <span className="font-medium text-sm text-primary">
                        SNDR (Sender Reference)
                      </span>
                    </div>
                    <p className="font-mono text-sm bg-primary/10 px-3 py-2 rounded border border-primary/20 text-primary font-bold">
                      {result.result.refund_instruction!.sender_ref_on_debit}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Audit Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-info/80 to-info/60 flex items-center justify-center">
                    <span className="text-xs font-bold text-info-foreground">
                      🛡️
                    </span>
                  </div>
                  <h3 className="font-semibold text-base text-card-foreground">
                    Policy Gates
                  </h3>
                </div>

                <div className="space-y-3">
                  {gateItems.map(({ gate, status }) => (
                    <div
                      key={gate}
                      className="flex items-center justify-between p-3 bg-background/40 backdrop-blur-sm rounded-lg border border-card-border/30"
                    >
                      <span className="text-sm font-medium text-card-foreground capitalize">
                        {gate.replace("_", " ")}
                      </span>
                      <Badge
                        variant={status === "PASS" ? "default" : "destructive"}
                        className={`font-medium ${
                          status === "PASS"
                            ? "bg-success/20 text-success border-success/30"
                            : status === "NOT_APPLICABLE"
                            ? "bg-red-100 text-red-700 border-red-200"
                            : "bg-destructive/20 text-destructive border-destructive/30"
                        }`}
                      >
                        {status === "PASS"
                          ? "✓ Pass"
                          : status === "NOT_APPLICABLE"
                          ? "○ Skipped/Not applicable"
                          : "✗ Fail"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-warning/80 to-warning/60 flex items-center justify-center">
                    <span className="text-xs font-bold text-warning-foreground">
                      💱
                    </span>
                  </div>
                  <h3 className="font-semibold text-base text-card-foreground">
                    FX Audit
                  </h3>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      label: "Loss AUD",
                      value: result.audit.fx.loss_aud.toFixed(2),
                      type: "warning",
                      highlight: true,
                    },
                    {
                      label: "Original AUD",
                      value: result.audit.fx.original_aud.toLocaleString(),
                      type: "neutral",
                    },
                    {
                      label: "Refund Now AUD",
                      value: result.audit.fx.refund_now_aud.toLocaleString(),
                      type: "success",
                    },
                    {
                      label: "Threshold",
                      value: result.audit.fx.threshold.toLocaleString(),
                      type: "info",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`flex items-center justify-between p-3 backdrop-blur-sm rounded-lg border ${
                        item.highlight
                          ? "bg-warning-light/50 border-warning/30"
                          : "bg-background/40 border-card-border/30"
                      }`}
                    >
                      <span className="text-sm font-medium text-card-foreground">
                        {item.label}
                      </span>
                      <span
                        className={`font-mono text-sm font-bold ${
                          item.type === "warning"
                            ? "text-warning"
                            : item.type === "success"
                            ? "text-success"
                            : item.type === "info"
                            ? "text-info-foreground"
                            : "text-card-foreground"
                        }`}
                      >
                        ${item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function validateWorkflowData(data: any): string[] {
  const errors: string[] = [];

  if (!data.case?.status || data.case.status !== "Ready to refund") {
    errors.push('Case status must be "Ready to refund"');
  }

  if (data.case?.channel === "Branch") {
    errors.push("Branch channel not allowed");
  }

  const email = data.case?.customer?.email;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("Invalid email format");
  }

  if (!data.fx?.rate || data.fx.rate <= 0) {
    errors.push("FX rate must be greater than 0");
  }

  const returnCcy = data.case?.return?.returned_amount?.currency;
  const fxPair = data.fx?.pair;
  if (returnCcy && fxPair && !fxPair.startsWith(returnCcy + "/AUD")) {
    errors.push(`FX pair must be "${returnCcy}/AUD"`);
  }

  const amounts = [
    data.case?.original_payment?.amount,
    data.case?.return?.returned_amount?.value,
  ];

  if (amounts.some((amt) => !amt || amt <= 0)) {
    errors.push("All amounts must be greater than 0");
  }

  return errors;
}
