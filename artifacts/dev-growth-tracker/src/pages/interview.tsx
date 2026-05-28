import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquareWarning } from "lucide-react";

export default function Interview() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">WEAKNESS DETECTOR</h1>
        <p className="text-muted-foreground font-mono text-sm">INTERVIEW FEEDBACK ANALYSIS</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-mono flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-destructive" />
            ANALYSIS PIPELINE
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">
          Feature implementation placeholder.
        </CardContent>
      </Card>
    </div>
  );
}
