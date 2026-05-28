import { useGetDashboardSummary, useGetJobReadinessScore, getGetDashboardSummaryQueryKey, getGetJobReadinessScoreQueryKey, useGetProgrammingQuote, useGetProgrammingJoke } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Terminal, Crosshair, Flame, Clock, Award, Activity, MessageSquareQuote, Zap } from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: readiness, isLoading: loadingReadiness } = useGetJobReadinessScore();
  const { data: quote, isLoading: loadingQuote } = useGetProgrammingQuote({ query: { staleTime: 10 * 60 * 1000 } });
  const { data: joke, isLoading: loadingJoke } = useGetProgrammingJoke({ query: { staleTime: 10 * 60 * 1000 } });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">SYSTEM STATUS</h1>
        <p className="text-muted-foreground font-mono text-sm">DEVELOPER GROWTH COMMAND CENTER</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="CURRENT STREAK" value={summary?.currentStreak} suffix="DAYS" icon={Flame} loading={loadingSummary} color="text-orange-500" />
        <StatCard title="SKILLS TRACKED" value={summary?.skillsTracked} icon={Terminal} loading={loadingSummary} color="text-primary" />
        <StatCard title="PROJECTS ACTIVE" value={summary?.projectsInProgress} icon={Activity} loading={loadingSummary} color="text-green-500" />
        <StatCard title="WEEKLY HOURS" value={summary?.weeklyHoursLearned} suffix="HRS" icon={Clock} loading={loadingSummary} color="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="col-span-1 lg:col-span-2 bg-card/50 border-border/50 shadow-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader>
            <CardTitle className="font-mono text-lg flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-primary" />
              JOB READINESS ANALYSIS
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingReadiness ? (
              <Skeleton className="h-[300px] w-full bg-muted/20" />
            ) : readiness ? (
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="relative flex items-center justify-center w-64 h-64 shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" className="stroke-muted/30" strokeWidth="10" fill="none" />
                    <circle 
                      cx="50" cy="50" r="45" 
                      className="stroke-primary" 
                      strokeWidth="10" 
                      fill="none" 
                      strokeDasharray={`${readiness.overallScore * 2.827} 282.7`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-6xl font-black tracking-tighter text-white">{readiness.overallScore}</span>
                    <span className="text-xs font-mono text-primary font-semibold mt-1">READINESS</span>
                  </div>
                </div>
                
                <div className="flex-1 w-full space-y-4">
                  <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg">
                    <h4 className="text-sm font-bold text-primary font-mono mb-1">TARGET ROLE</h4>
                    <p className="text-white font-medium">{readiness.targetRole || "Not Set"}</p>
                  </div>
                  
                  <div className="space-y-3">
                    <BreakdownBar label="SKILLS" score={readiness.breakdown.skillsScore} />
                    <BreakdownBar label="PROJECTS" score={readiness.breakdown.projectsScore} />
                    <BreakdownBar label="DSA" score={readiness.breakdown.dsaScore} />
                    <BreakdownBar label="INTERVIEWS" score={readiness.breakdown.mockInterviewScore} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground p-8">No readiness data available.</div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-mono text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              RECOMMENDATION
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingReadiness ? (
              <Skeleton className="h-full w-full bg-muted/20" />
            ) : readiness ? (
              <div className="space-y-6">
                <p className="text-sm text-foreground/80 leading-relaxed font-mono">
                  {readiness.recommendation}
                </p>
                
                {readiness.areasToImprove && readiness.areasToImprove.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground font-mono mb-3 uppercase tracking-wider">Focus Areas</h4>
                    <ul className="space-y-2">
                      {readiness.areasToImprove.map((area, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-white/90">
                          <span className="text-primary mt-0.5">›</span> {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {/* Quote of the Day + Programming Joke */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-border/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardHeader>
            <CardTitle className="font-mono text-sm flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
              <MessageSquareQuote className="w-4 h-4 text-primary" />
              QUOTE OF THE DAY
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingQuote ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full bg-muted/20" />
                <Skeleton className="h-4 w-3/4 bg-muted/20" />
                <Skeleton className="h-3 w-1/3 bg-muted/20" />
              </div>
            ) : quote ? (
              <div className="space-y-3">
                <p className="text-base text-white/90 leading-relaxed font-mono italic border-l-2 border-primary pl-4">
                  "{quote.content}"
                </p>
                <p className="text-xs text-primary font-mono font-bold">— {quote.author}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent pointer-events-none" />
          <CardHeader>
            <CardTitle className="font-mono text-sm flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
              <Zap className="w-4 h-4 text-green-400" />
              PROGRAMMING HUMOR
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingJoke ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full bg-muted/20" />
                <Skeleton className="h-4 w-5/6 bg-muted/20" />
              </div>
            ) : joke ? (
              <div className="space-y-3">
                <p className="text-sm text-white/90 leading-relaxed font-mono">{joke.joke}</p>
                <span className="inline-block text-xs font-mono font-bold text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-0.5 rounded">
                  {joke.category}
                </span>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, suffix, icon: Icon, loading, color }: any) {
  return (
    <Card className="bg-card/50 border-border/50 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-mono font-bold tracking-wider text-muted-foreground">{title}</h3>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        {loading ? (
          <Skeleton className="h-10 w-24 bg-muted/20" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight text-white">{value ?? 0}</span>
            {suffix && <span className="text-sm font-bold text-muted-foreground font-mono">{suffix}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BreakdownBar({ label, score }: { label: string, score: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-mono font-bold">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-white">{score}/100</span>
      </div>
      <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-primary" 
        />
      </div>
    </div>
  );
}
