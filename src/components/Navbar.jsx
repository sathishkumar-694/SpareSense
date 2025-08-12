import { Button } from "@/components/ui/button";
import { Factory, RefreshCcw } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function Navbar({ onRefresh }) {
  return (
    <header className="sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
      <nav className="container mx-auto flex items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary shadow" aria-hidden>
            <Factory className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground leading-none">Acme Manufacturing</span>
            <span className="text-base font-semibold leading-tight">CNC Machine Monitoring</span>
          </div>
        </div>
        <Button onClick={() => { onRefresh(); toast({ title: "Data refreshed", description: "Latest machine status and utilization loaded." }); }} variant="secondary">
          <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
        </Button>
      </nav>
    </header>
  );
}