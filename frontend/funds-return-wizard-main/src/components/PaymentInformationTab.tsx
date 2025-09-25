import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PaymentInformationTab() {
  const items = [
    {
      label: "Scenario",
      value: "A - Auto-refund to AUD (FX loss ≤ AUD 300)",
      icon: "🅰️",
    },
    { label: "Status required", value: "Ready to refund", icon: "✅" },
    { label: "Channel", value: "Non-branch (Online) only", icon: "🌐" },
    {
      label: "Reason example",
      value: "AC01 / AC04 / AC06 (clear)",
      icon: "📄",
    },
    {
      label: "Original MTs",
      value: "MT103 (+ MT202COV if used) canceled/returned",
      icon: "📨",
    },
    {
      label: "Nostro posted",
      value: "camt.054 / statement present",
      icon: "🏦",
    },
    {
      label: "FX check",
      value: "FCY→AUD loss ≤ 300 → refund; >300 → exception",
      icon: "💱",
    },
    { label: "Debit ledger", value: "Nostro in returned currency", icon: "🧾" },
    {
      label: "Credit account",
      value: "Client AUD account (BSB / Account)",
      icon: "🎯",
    },
    {
      label: "SNDR rule",
      value: "SNDR = Nostro credit ref on debit",
      icon: "🔗",
    },
    {
      label: "Maker–Checker",
      value: "Checker required; status PENDING",
      icon: "👥",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-md">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">
                📑
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-card-foreground">
                Payment Information
              </h3>
              <p className="text-sm text-muted-foreground">
                Scenario A specifics and execution rules
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((i) => (
              <div
                key={i.label}
                className="p-4 bg-background/40 backdrop-blur-sm rounded-lg border border-card-border/30"
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm">{i.icon}</span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {i.label}
                  </span>
                </div>
                <div className="text-sm text-card-foreground font-semibold">
                  {i.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Badge className="bg-success/20 text-success border-success/30">
              Eligible → refund_stager_aud
            </Badge>
            <Badge className="bg-warning-light/50 text-warning border-warning/30">
              FX loss &gt; 300 → scenario3
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
