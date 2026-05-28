import { useListHabits, getListHabitsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

export default function Habits() {
  const { data: habits, isLoading } = useListHabits();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h1 className="text-4xl font-black font-mono tracking-tight text-white mb-2">HABIT LOG</h1>
        <p className="text-muted-foreground font-mono text-sm">DAILY CONSISTENCY</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-mono flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" />
            RECENT LOGS
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground">Loading habits...</div>
          ) : (
            <div className="space-y-4">
              {habits?.map((habit) => (
                <div key={habit.id} className="flex justify-between items-center p-4 rounded-lg bg-muted/10 border border-border">
                  <div className="font-mono text-primary font-bold">{new Date(habit.date).toLocaleDateString()}</div>
                  <div className="flex gap-6 text-sm font-mono text-muted-foreground">
                    <div>CODING: <span className="text-white">{habit.codingHours}h</span></div>
                    <div>PROBLEMS: <span className="text-white">{habit.problemsSolved}</span></div>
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
