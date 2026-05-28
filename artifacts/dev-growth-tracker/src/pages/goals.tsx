import { useListGoals, useGetTechNews } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Target, TrendingUp, ExternalLink, ThumbsUp, MessageSquare } from "lucide-react";

export default function Goals() {
  const { data: goals, isLoading } = useListGoals();
  const { data: news, isLoading: loadingNews } = useGetTechNews({ limit: 8 }, { query: { staleTime: 5 * 60 * 1000 } });

  const sorted = news ? [...news].sort((a, b) => b.score - a.score) : [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">STRATEGIC GOALS</h1>
        <p className="text-muted-foreground font-mono text-sm">CAREER ROADMAP</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-mono flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            ACTIVE OBJECTIVES
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground font-mono text-sm">Loading goals...</div>
          ) : goals?.map((goal) => (
            <div key={goal.id} className="p-4 border border-border rounded-lg mb-4">
              <h3 className="text-lg font-bold text-white mb-1">{goal.title}</h3>
              <p className="text-sm text-muted-foreground font-mono">{goal.targetRole}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* HackerNews Tech Feed */}
      <Card className="bg-card/50 border-border/50 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent pointer-events-none" />
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-mono text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-400" />
              HACKER NEWS — TOP TECH STORIES
            </CardTitle>
            <span className="text-xs font-mono text-orange-400/70 bg-orange-400/10 border border-orange-400/20 px-2 py-1 rounded">
              LIVE FEED
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {loadingNews ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-4 w-8 bg-muted/20 shrink-0 mt-1" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full bg-muted/20" />
                    <Skeleton className="h-3 w-1/3 bg-muted/20" />
                  </div>
                </div>
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <p className="text-muted-foreground font-mono text-sm">No stories available.</p>
          ) : (
            <div className="space-y-0">
              {sorted.map((story, idx) => (
                <div
                  key={story.id}
                  className="flex gap-4 py-3 border-b border-border/30 last:border-0 group hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-xs font-mono font-bold text-muted-foreground/50 w-5 shrink-0 mt-0.5 text-right">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <a
                      href={story.url ?? `https://news.ycombinator.com/item?id=${story.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-white/90 font-mono leading-snug hover:text-primary transition-colors flex items-start gap-1.5 group/link"
                    >
                      <span className="flex-1 line-clamp-2">{story.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 opacity-0 group-hover/link:opacity-100 transition-opacity text-primary" />
                    </a>
                    <div className="flex items-center gap-4 mt-1.5">
                      <span className="flex items-center gap-1 text-xs font-mono text-orange-400/80">
                        <ThumbsUp className="w-3 h-3" />
                        {story.score}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-mono text-muted-foreground/60">
                        <MessageSquare className="w-3 h-3" />
                        {story.descendants}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground/50">{story.by}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
