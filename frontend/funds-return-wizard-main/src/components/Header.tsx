import { Card } from "@/components/ui/card";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-card-border/50 bg-card/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">
                RF
              </span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Return of Funds
              </h1>
              <p className="text-xs text-muted-foreground">
                Scenario A Processing
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
