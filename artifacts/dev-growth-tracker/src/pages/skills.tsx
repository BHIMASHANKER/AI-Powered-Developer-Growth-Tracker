import { useListSkills, useGetDevArticles } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Code2, Plus, BookOpen, ExternalLink, Clock, User } from "lucide-react";

export default function Skills() {
  const { data: skills, isLoading } = useListSkills();
  const { data: articles, isLoading: loadingArticles } = useGetDevArticles(
    { tag: "java", limit: 6 },
    { query: { staleTime: 10 * 60 * 1000 } }
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">SKILL MATRIX</h1>
          <p className="text-muted-foreground font-mono text-sm">COMPETENCY TRACKING</p>
        </div>
        <Button className="font-mono font-bold shadow-[0_0_15px_rgba(6,182,212,0.3)]">
          <Plus className="w-4 h-4 mr-2" /> ADD SKILL
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="text-muted-foreground font-mono text-sm">Loading skills...</div>
        ) : skills?.map((skill) => (
          <Card key={skill.id} className="bg-card border-border hover:border-primary/50 transition-colors">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start mb-2">
                <CardTitle className="font-mono text-lg">{skill.name}</CardTitle>
                <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">
                  {skill.category}
                </Badge>
              </div>
              <div className="flex justify-between items-end mt-4">
                <span className="text-3xl font-black text-white">{skill.currentLevel}<span className="text-lg text-muted-foreground">%</span></span>
                <span className="text-xs font-mono text-muted-foreground mb-1">TARGET: {skill.targetLevel}%</span>
              </div>
            </CardHeader>
            <CardContent>
              <Progress value={skill.currentLevel} className="h-2 bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Dev.to Learning Feed */}
      <Card className="bg-card/50 border-border/50 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-mono text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              JAVA LEARNING FEED
            </CardTitle>
            <a
              href="https://dev.to/t/java"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-indigo-400/70 hover:text-indigo-400 transition-colors flex items-center gap-1"
            >
              Powered by Dev.to
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </CardHeader>
        <CardContent>
          {loadingArticles ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 rounded-lg border border-border/30 space-y-2">
                  <Skeleton className="h-4 w-full bg-muted/20" />
                  <Skeleton className="h-3 w-2/3 bg-muted/20" />
                  <Skeleton className="h-3 w-1/3 bg-muted/20" />
                </div>
              ))}
            </div>
          ) : !articles || articles.length === 0 ? (
            <p className="text-muted-foreground font-mono text-sm">No articles available.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {articles.map((article) => (
                <a
                  key={article.id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block p-4 rounded-lg bg-muted/10 border border-border/50 hover:border-indigo-400/40 hover:bg-indigo-500/5 transition-all"
                >
                  <h3 className="text-sm font-bold text-white/90 font-mono leading-snug mb-2 group-hover:text-indigo-300 transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-xs text-muted-foreground/70 font-mono line-clamp-2 mb-3 leading-relaxed">
                    {article.description}
                  </p>
                  <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground/60 mb-3">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {article.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.readingTimeMinutes} min read
                    </span>
                  </div>
                  {article.tagList && article.tagList.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {article.tagList.slice(0, 3).map((tag) => (
                        <Badge
                          key={tag}
                          variant="outline"
                          className="text-xs font-mono text-indigo-400/70 border-indigo-400/20 bg-indigo-400/5 px-1.5 py-0"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
