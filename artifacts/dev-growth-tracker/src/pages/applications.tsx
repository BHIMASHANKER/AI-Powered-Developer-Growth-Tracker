import { useListApplications, useGetDevJobs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, MapPin, ExternalLink, Building2, Banknote } from "lucide-react";

export default function Applications() {
  const { data: apps, isLoading } = useListApplications();
  const { data: jobs, isLoading: loadingJobs } = useGetDevJobs({ limit: 8 }, { query: { staleTime: 5 * 60 * 1000 } });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">APPLICATIONS</h1>
        <p className="text-muted-foreground font-mono text-sm">JOB PIPELINE</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-mono flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary" />
            PIPELINE
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground font-mono text-sm">Loading applications...</div>
          ) : (
            <div className="space-y-4">
              {apps?.map(app => (
                <div key={app.id} className="flex justify-between items-center p-4 rounded-lg bg-muted/10 border border-border">
                  <div>
                    <h3 className="font-bold text-white">{app.company}</h3>
                    <p className="text-sm text-muted-foreground">{app.role}</p>
                  </div>
                  <div className="font-mono text-primary text-sm">{app.status}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live Job Listings */}
      <Card className="bg-card/50 border-border/50 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-mono text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              LIVE JOB LISTINGS
            </CardTitle>
            <span className="text-xs font-mono text-primary/70 bg-primary/10 border border-primary/20 px-2 py-1 rounded">
              LIVE LISTINGS
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {loadingJobs ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 rounded-lg border border-border/30 space-y-2">
                  <Skeleton className="h-4 w-2/3 bg-muted/20" />
                  <Skeleton className="h-3 w-1/3 bg-muted/20" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16 bg-muted/20 rounded-full" />
                    <Skeleton className="h-5 w-20 bg-muted/20 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : !jobs || jobs.length === 0 ? (
            <p className="text-muted-foreground font-mono text-sm">No listings available.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-4 rounded-lg bg-muted/10 border border-border/50 hover:border-primary/40 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-white font-mono text-sm leading-snug">{job.title}</h3>
                      <p className="text-xs text-primary/80 font-mono mt-0.5">{job.company}</p>
                    </div>
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 p-1.5 rounded border border-border/50 hover:border-primary/50 hover:text-primary text-muted-foreground transition-colors"
                      title="View job"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground mb-3">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                    {job.salary && (
                      <span className="flex items-center gap-1 text-green-400">
                        <Banknote className="w-3 h-3" />
                        {job.salary}
                      </span>
                    )}
                  </div>

                  {job.tags && job.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.tags.slice(0, 4).map((tag) => (
                        <Badge
                          key={tag}
                          variant="outline"
                          className="text-xs font-mono text-primary/70 border-primary/20 bg-primary/5 px-2 py-0"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
