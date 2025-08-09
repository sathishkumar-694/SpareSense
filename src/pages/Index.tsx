import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Index = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold">CNC Spare Monitoring</h1>
        <p className="text-lg text-muted-foreground">Track machine spares health, alerts, and maintenance at a glance.</p>
        <div>
          <Link to="/machine/CNC-003">
            <Button className="group">View Machine Details <span className="ml-1 transition-transform group-hover:translate-x-0.5">→</span></Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Index;
