import { useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderGit2 } from "lucide-react";

export default function Projects() {
  const { data: projects, isLoading } = useListProjects();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">PROJECTS</h1>
        <p className="text-muted-foreground font-mono text-sm">PORTFOLIO TRACKER</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="text-muted-foreground">Loading projects...</div>
        ) : projects?.map((project) => (
          <Card key={project.id} className="bg-card border-border">
            <CardHeader>
              <CardTitle className="font-mono flex justify-between">
                <span>{project.name}</span>
                <span className="text-primary text-sm">{project.status}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">{project.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
