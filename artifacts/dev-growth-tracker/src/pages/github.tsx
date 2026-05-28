import { useGetGithubActivity } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Github as GithubIcon } from "lucide-react";

export default function Github() {
  const { data: activity, isLoading } = useGetGithubActivity();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">GITHUB SYNC</h1>
        <p className="text-muted-foreground font-mono text-sm">VERSION CONTROL ACTIVITY</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-mono flex items-center gap-2">
            <GithubIcon className="w-5 h-5 text-primary" />
            ACTIVITY METRICS
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground">Loading Github data...</div>
          ) : activity ? (
             <div className="space-y-4 font-mono text-sm">
               <div>Total Commits: <span className="text-white">{activity.totalCommits}</span></div>
               <div>Current Streak: <span className="text-primary">{activity.currentStreak} days</span></div>
             </div>
          ) : (
            <div className="text-muted-foreground">No Github activity found. Connect an account.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
