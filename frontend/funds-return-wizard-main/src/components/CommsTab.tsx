import * as React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE || "http://127.0.0.1:8000";

interface CommsContext {
  case_id: string;
  fcy_ccy: string;
  original_amt: number;
  sent_date: string;
  returned_amt: number;
  reason: string;
  aud_bsb: string;
  aud_number: string;
  aud_amount: number;
  nostro_ref: string;
}

interface CommsTabProps {
  initialFromWorkflow?: any;
}

export function CommsTab({ initialFromWorkflow }: CommsTabProps) {
  const [context, setContext] = useState<CommsContext>({
    case_id: "PI-2025-00918",
    fcy_ccy: "USD",
    original_amt: 6500.0,
    sent_date: "2025-08-14",
    returned_amt: 6470.0,
    reason: "Unable to apply (AC01)",
    aud_bsb: "062-000",
    aud_number: "12345678",
    aud_amount: 9656.48,
    nostro_ref: "NOSTRO_CR_2025-09-22_993311",
  });

  const [preview, setPreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync from Workflow Configuration input
  React.useEffect(() => {
    try {
      if (!initialFromWorkflow) return;
      const wf = initialFromWorkflow;
      const c = wf.case || {};
      const fx = wf.fx || {};
      const returnedCcy = c.return?.returned_amount?.currency;
      const returnedVal = Number(c.return?.returned_amount?.value ?? 0);
      const rate = Number(fx.rate ?? 0);
      const pairOk =
        typeof fx.pair === "string" &&
        fx.pair.startsWith((returnedCcy || "") + "/AUD");

      const mapped: CommsContext = {
        case_id: c.case_id || context.case_id,
        fcy_ccy: returnedCcy || context.fcy_ccy,
        original_amt: Number(
          c.original_payment?.amount ?? context.original_amt
        ),
        sent_date: c.original_payment?.sent_date || context.sent_date,
        returned_amt: returnedVal || context.returned_amt,
        reason: c.return?.reason_code
          ? (() => {
              const code = String(c.return.reason_code);
              const desc = code === "AC01" ? "Incorrect account number" : "";
              return desc ? `${code} - ${desc}` : code;
            })()
          : context.reason,
        aud_bsb: context.aud_bsb,
        aud_number: context.aud_number,
        aud_amount:
          pairOk && rate > 0
            ? Number((returnedVal * rate).toFixed(2))
            : context.aud_amount,
        nostro_ref: c.return?.nostro_credit_ref || context.nostro_ref,
      };
      setContext(mapped);
    } catch (e) {
      // ignore mapping errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFromWorkflow]);

  const handleInputChange = (
    field: keyof CommsContext,
    value: string | number
  ) => {
    setContext({ ...context, [field]: value });
  };

  const handlePreview = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/comms/preview/a`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context }),
      });

      if (response.ok) {
        const data = await response.text();
        setPreview(data);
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

  return (
    <div className="space-y-8">
      {/* Enhanced Form */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">
                📧
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-card-foreground">
                Communication Context
              </h3>
              <p className="text-sm text-muted-foreground">
                Configure customer communication details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                id: "case_id",
                label: "Case ID",
                type: "text",
                value: context.case_id,
                icon: "📄",
              },
              {
                id: "fcy_ccy",
                label: "Foreign Currency",
                type: "text",
                value: context.fcy_ccy,
                icon: "💰",
              },
              {
                id: "original_amt",
                label: "Original Amount",
                type: "number",
                value: context.original_amt,
                icon: "💵",
              },
              {
                id: "sent_date",
                label: "Sent Date",
                type: "date",
                value: context.sent_date,
                icon: "📅",
              },
              {
                id: "returned_amt",
                label: "Returned Amount",
                type: "number",
                value: context.returned_amt,
                icon: "💸",
              },
              {
                id: "reason",
                label: "Return Reason",
                type: "text",
                value: context.reason,
                icon: "❓",
              },
              {
                id: "aud_bsb",
                label: "AUD BSB",
                type: "text",
                value: context.aud_bsb,
                icon: "🏦",
              },
              {
                id: "aud_number",
                label: "AUD Account Number",
                type: "text",
                value: context.aud_number,
                icon: "🔢",
              },
              {
                id: "aud_amount",
                label: "AUD Amount",
                type: "number",
                value: context.aud_amount,
                icon: "🇦🇺",
              },
              {
                id: "nostro_ref",
                label: "Nostro Reference",
                type: "text",
                value: context.nostro_ref,
                icon: "🔗",
              },
            ].map((field) => (
              <div key={field.id} className="space-y-2">
                <Label
                  htmlFor={field.id}
                  className="flex items-center space-x-2 text-sm font-medium text-card-foreground"
                >
                  <span>{field.icon}</span>
                  <span>{field.label}</span>
                </Label>
                <Input
                  id={field.id}
                  type={field.type}
                  step={field.type === "number" ? "0.01" : undefined}
                  value={field.value}
                  onChange={(e) =>
                    handleInputChange(
                      field.id as keyof CommsContext,
                      field.type === "number"
                        ? parseFloat(e.target.value) || 0
                        : e.target.value
                    )
                  }
                  className="bg-background/80 backdrop-blur-sm border-card-border/50 focus:border-primary/50 transition-all duration-200"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end mt-8">
            <Button
              onClick={handlePreview}
              disabled={loading}
              className="bg-gradient-primary hover:opacity-90 text-primary-foreground font-medium px-6 py-2 shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              <div className="flex items-center space-x-2">
                {loading && (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                )}
                <span>{loading ? "Generating..." : "✨ Generate Preview"}</span>
              </div>
            </Button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-destructive-light border border-destructive/20 rounded-lg text-sm text-destructive animate-fade-in">
              <div className="flex items-center space-x-2">
                <span className="text-destructive">❌</span>
                <span className="font-medium">Generation Error:</span>
              </div>
              <p className="mt-1">{error}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Enhanced Preview */}
      {preview && (
        <Card className="border-0 shadow-xl bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md animate-fade-in">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-success flex items-center justify-center">
                  <span className="text-sm font-bold text-success-foreground">
                    ✉️
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-card-foreground">
                    Communication Preview
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Generated customer communication
                  </p>
                </div>
              </div>

              <div className="flex space-x-3">
                <Badge
                  variant="outline"
                  className="bg-success-light text-success border-success/30 font-medium"
                >
                  ✓ Generated
                </Badge>
              </div>
            </div>

            {/* Email Preview Container */}
            <div className="bg-white border-2 border-gray-300 rounded-lg shadow-lg overflow-hidden max-w-4xl mx-auto">
              {/* Email Header */}
              <div className="bg-gradient-to-r from-blue-50 to-gray-50 border-b-2 border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-md">
                      <span className="text-white text-lg font-bold">C</span>
                    </div>
                    <div>
                      <div className="text-base font-semibold text-gray-900">
                        Commonwealth Bank
                      </div>
                      <div className="text-sm text-gray-600">
                        noreply@commbank.com.au
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 font-medium">
                    {new Date().toLocaleDateString("en-AU", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>

              {/* Email Content */}
              <div className="px-8 py-8">
                <div className="space-y-6">
                  {/* Subject Line Section */}
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <div className="text-sm text-yellow-600 font-semibold mb-2">
                      SUBJECT LINE
                    </div>
                    <div className="text-xl font-semibold text-gray-900">
                      {preview.split("\n")[0]?.replace("Subject: ", "") ||
                        "Your payment refund has been processed"}
                    </div>
                  </div>

                  {/* To Field */}
                  <div className="border-b border-gray-100 pb-4">
                    <div className="text-sm text-gray-500 mb-1">To:</div>
                    <div className="text-base text-gray-800">
                      customer@example.com
                    </div>
                  </div>

                  {/* Email Body - Structured Format */}
                  <div className="space-y-6">
                    {/* Greeting Section */}
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <div className="text-sm text-blue-600 font-semibold mb-2">
                        GREETING
                      </div>
                      <div className="text-gray-800 text-base">
                        Dear Valued Customer,
                      </div>
                    </div>

                    {/* Body Section */}
                    <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="text-sm text-gray-600 font-semibold mb-4">
                        BODY
                      </div>
                      <div className="text-gray-800 leading-relaxed space-y-4 text-base">
                        {preview
                          .split("\n")
                          .slice(1)
                          .join("\n")
                          .trim()
                          .split("\n")
                          .filter(
                            (line) =>
                              !line.includes("Dear Valued Customer") &&
                              !line.includes("Thank you for banking") &&
                              !line.includes("Best regards") &&
                              !line.includes("International Payments Team") &&
                              !line.includes(
                                "Commonwealth Bank of Australia"
                              ) &&
                              !line.startsWith("---") &&
                              !line.includes("This is an automated message") &&
                              !line.includes("For assistance, contact us")
                          )
                          .map((line, index) => {
                            // Handle different line types
                            if (line.startsWith("**") && line.endsWith("**")) {
                              return (
                                <div
                                  key={index}
                                  className="font-bold text-gray-900 mt-6 mb-3 text-lg"
                                >
                                  {line.replace(/\*\*/g, "")}
                                </div>
                              );
                            } else if (line.startsWith("•")) {
                              return (
                                <div
                                  key={index}
                                  className="ml-6 text-gray-700 flex items-start"
                                >
                                  <span className="text-blue-600 mr-2 mt-1">
                                    •
                                  </span>
                                  <span>{line.substring(1).trim()}</span>
                                </div>
                              );
                            } else if (line.trim() === "") {
                              return <div key={index} className="h-3"></div>;
                            } else {
                              return (
                                <div key={index} className="text-gray-800">
                                  {line}
                                </div>
                              );
                            }
                          })}
                      </div>
                    </div>

                    {/* Closing Section */}
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <div className="text-sm text-green-600 font-semibold mb-2">
                        CLOSING
                      </div>
                      <div className="text-gray-800 text-base space-y-2">
                        <div>Thank you for banking with Commonwealth Bank.</div>
                        <div className="mt-3">
                          <div>Best regards,</div>
                          <div>International Payments Team</div>
                          <div>Commonwealth Bank of Australia</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Email Footer */}
                  <div className="border-t-2 border-gray-200 pt-6 mt-8">
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <div className="text-sm text-gray-600 space-y-2">
                        <div className="font-semibold text-gray-800">
                          Commonwealth Bank of Australia ABN 48 123 123 124
                        </div>
                        <div>
                          This email was sent to you because you are a customer
                          of Commonwealth Bank.
                        </div>
                        <div className="flex space-x-4 text-blue-600">
                          <span className="hover:text-blue-800 cursor-pointer underline">
                            Privacy Policy
                          </span>
                          <span className="hover:text-blue-800 cursor-pointer underline">
                            Terms & Conditions
                          </span>
                          <span className="hover:text-blue-800 cursor-pointer underline">
                            Contact Us
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
