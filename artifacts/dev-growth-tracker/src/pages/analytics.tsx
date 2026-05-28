import { useGetDashboardAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart } from "lucide-react";

export default function Analytics() {
  const { data: analytics, isLoading } = useGetDashboardAnalytics({});

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">TELEMETRY</h1>
        <p className="text-muted-foreground font-mono text-sm">PERFORMANCE ANALYTICS</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-mono flex items-center gap-2">
            <LineChart className="w-5 h-5 text-primary" />
            DATA VISUALIZATION
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="text-muted-foreground">Loading telemetry...</div>
          ) : (
             <div className="h-64 flex items-center justify-center border border-dashed border-border/50 rounded-lg text-muted-foreground font-mono text-sm">
                [ CHART RENDERER ]
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
