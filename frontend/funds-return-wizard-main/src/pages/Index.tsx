import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/Header";
import { LeftPanel } from "@/components/LeftPanel";
import { WorkflowTab } from "@/components/WorkflowTab";
import { CommsTab } from "@/components/CommsTab";
import { VisualFlowTab } from "@/components/VisualFlowTab";
import { InputConversionTab } from "@/components/InputConversionTab";
import { PaymentInformationTab } from "@/components/PaymentInformationTab";

const Index = () => {
  const [sampleData, setSampleData] = useState(null);
  const [lastRunPayload, setLastRunPayload] = useState<any>(null);

  const handleSampleLoaded = (data: any) => {
    setSampleData(data);
  };

  return (
    <div className="min-h-screen bg-gradient-bg">
      <Header />

      <div className="flex">
        <LeftPanel
          onSampleLoaded={handleSampleLoaded}
          workflowInput={lastRunPayload}
        />

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <Tabs defaultValue="convert" className="space-y-8">
              <div className="flex items-center justify-between">
                <TabsList className="bg-card/50 backdrop-blur-sm border border-card-border/50 p-1 shadow-md">
                  <TabsTrigger
                    value="convert"
                    className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground font-medium px-6 py-2 transition-all duration-200"
                  >
                    Input Conversion
                  </TabsTrigger>
                  <TabsTrigger
                    value="workflow"
                    className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground font-medium px-6 py-2 transition-all duration-200"
                  >
                    Run Workflow
                  </TabsTrigger>
                  <TabsTrigger
                    value="comms"
                    className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground font-medium px-6 py-2 transition-all duration-200"
                  >
                    Comms Preview
                  </TabsTrigger>
                  <TabsTrigger
                    value="visual"
                    className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground font-medium px-6 py-2 transition-all duration-200"
                  >
                    Visual Flow
                  </TabsTrigger>
                  <TabsTrigger
                    value="paymentinfo"
                    className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground font-medium px-6 py-2 transition-all duration-200"
                  >
                    Payment Information
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent
                value="workflow"
                className="space-y-6 animate-fade-in"
              >
                <WorkflowTab
                  sampleData={sampleData}
                  onRun={setLastRunPayload}
                />
              </TabsContent>

              <TabsContent value="comms" className="space-y-6 animate-fade-in">
                <CommsTab
                  key={JSON.stringify(lastRunPayload || {})}
                  initialFromWorkflow={lastRunPayload}
                />
              </TabsContent>
              <TabsContent value="visual" className="space-y-6 animate-fade-in">
                <VisualFlowTab />
              </TabsContent>
              <TabsContent
                value="convert"
                className="space-y-6 animate-fade-in"
              >
                <InputConversionTab
                  onConverted={(obj: any) => {
                    const payload =
                      obj.case && obj.fx ? obj : { case: obj.case, fx: obj.fx };
                    setLastRunPayload(payload);
                  }}
                />
              </TabsContent>
              <TabsContent
                value="paymentinfo"
                className="space-y-6 animate-fade-in"
              >
                <PaymentInformationTab />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
