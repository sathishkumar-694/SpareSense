import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Clock3, Repeat, Gauge, Package, CalendarDays, Bell, CheckCircle2, AlertTriangle, MapPin, Hash, ChevronRight, History } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip as ReTooltip, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

interface SpareStatus {
  name: string;
  usage: string; // Hours or Cycles
  remainingPercent: number;
  lastReplacement: string;
  threshold: string;
  source: "Manual" | "Sensor";
}

interface AlertItem {
  type: "Life Threshold" | "Overload" | "Replacement Due";
  datetime: string;
  status: "Sent" | "Pending";
}

const sampleSpares: SpareStatus[] = [
  { name: "Ball Screw", usage: "2,340 h", remainingPercent: 62, lastReplacement: "2024-11-12", threshold: ">= 30%", source: "Sensor" },
  { name: "LM Guideway", usage: "48,120 cycles", remainingPercent: 28, lastReplacement: "2024-08-03", threshold: ">= 25%", source: "Sensor" },
  { name: "Spindle Bearing", usage: "1,120 h", remainingPercent: 78, lastReplacement: "2025-01-22", threshold: ">= 20%", source: "Manual" },
  { name: "Coupling", usage: "10,240 cycles", remainingPercent: 15, lastReplacement: "2024-06-10", threshold: ">= 15%", source: "Sensor" },
];

const sampleAlerts: AlertItem[] = [
  { type: "Life Threshold", datetime: "2025-08-07 14:12", status: "Sent" },
  { type: "Overload", datetime: "2025-08-06 10:03", status: "Pending" },
  { type: "Replacement Due", datetime: "2025-08-03 08:41", status: "Sent" },
];

const trendDataBase = [
  { date: "2025-07-01", ballScrew: 20, lmGuide: 15, spindle: 8 },
  { date: "2025-07-08", ballScrew: 32, lmGuide: 26, spindle: 14 },
  { date: "2025-07-15", ballScrew: 46, lmGuide: 38, spindle: 20 },
  { date: "2025-07-22", ballScrew: 55, lmGuide: 49, spindle: 26 },
  { date: "2025-07-29", ballScrew: 68, lmGuide: 60, spindle: 34 },
  { date: "2025-08-05", ballScrew: 80, lmGuide: 72, spindle: 41 },
];

const statusToBadge = (status: "Active" | "Under Maintenance" | "Offline") => {
  switch (status) {
    case "Active":
      return { className: "bg-success text-success-foreground", label: "Active" };
    case "Under Maintenance":
      return { className: "bg-warning text-warning-foreground", label: "Under Maintenance" };
    case "Offline":
      return { className: "bg-destructive text-destructive-foreground", label: "Offline" };
  }
};

const RemainingBar = ({ value }: { value: number }) => {
  const colorCls = value >= 50 ? "[&>div]:bg-success" : value >= 20 ? "[&>div]:bg-warning" : "[&>div]:bg-destructive";
  return <Progress value={value} className={cn("h-2", colorCls)} />;
};

export default function MachineDetails() {
  const { id } = useParams();
  const [status] = useState<"Active" | "Under Maintenance" | "Offline">("Active");
  const [selectedSpare, setSelectedSpare] = useState<string>("Ball Screw");
  const [search, setSearch] = useState("");
  const [historySpare, setHistorySpare] = useState<string>("All");

  const machineName = "CNC Lathe Machine #3";
  const machineId = id ?? "CNC-003";
  const location = "Bay 2 — Line A";
  const lastUpdated = new Date().toLocaleString();

  useEffect(() => {
    document.title = `${machineName} | Machine Details`;
  }, []);

  const badgeMeta = statusToBadge(status);

  const trendKey = useMemo(() => {
    if (selectedSpare === "Ball Screw") return "ballScrew" as const;
    if (selectedSpare === "LM Guideway") return "lmGuide" as const;
    return "spindle" as const;
  }, [selectedSpare]);

  const trendData = trendDataBase.map((d) => ({ date: d.date, value: (d as any)[trendKey] }));

  const maintenanceHistory = [
    { date: "2025-08-01", spare: "Ball Screw", action: "Lubrication", tech: "A. Mehta", remarks: "Routine" },
    { date: "2025-07-18", spare: "LM Guideway", action: "Alignment", tech: "K. Rao", remarks: "Minor deviation corrected" },
    { date: "2025-07-02", spare: "Spindle Bearing", action: "Replacement", tech: "P. Singh", remarks: "End of life reached" },
    { date: "2025-06-20", spare: "Coupling", action: "Tightening", tech: "S. Verma", remarks: "Vibration reduced" },
  ];

  const filteredHistory = maintenanceHistory.filter((h) => {
    const q = search.toLowerCase();
    const matchText = h.spare.toLowerCase().includes(q) || h.action.toLowerCase().includes(q) || h.tech.toLowerCase().includes(q) || h.remarks.toLowerCase().includes(q);
    const matchSpare = historySpare === "All" || h.spare === historySpare;
    return matchText && matchSpare;
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container py-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-semibold tracking-tight">{machineName}</h1>
              <p className="text-sm text-muted-foreground mt-1 flex items-center gap-3">
                <span className="inline-flex items-center gap-1"><Hash className="h-4 w-4" /> {machineId}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {location}</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={cn("px-3 py-1.5 text-xs", badgeMeta.className)}>{badgeMeta.label}</Badge>
              <span className="text-xs text-muted-foreground">Last updated: {lastUpdated}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-8">
        {/* Summary Cards */}
        <section aria-labelledby="summary" className="animate-fade-in">
          <h2 id="summary" className="sr-only">Machine Summary</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="h-4 w-4" /> Running Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">3,420 h</div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground"><Repeat className="h-4 w-4" /> Cycles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">82,510</div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground"><Gauge className="h-4 w-4" /> Current Load</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">68%</div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground"><Package className="h-4 w-4" /> Spares Installed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">12</div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4" /> Next Maintenance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold">2025-08-21</div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Critical Spares Table */}
          <section aria-labelledby="spares" className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><History className="h-5 w-5" /> Critical Spares Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-hidden">
                  <Table>
                    <TableHeader className="sticky top-0 bg-card z-10">
                      <TableRow>
                        <TableHead>Spare Name</TableHead>
                        <TableHead>Current Usage</TableHead>
                        <TableHead>Remaining Life</TableHead>
                        <TableHead>Last Replacement</TableHead>
                        <TableHead>Life Threshold</TableHead>
                        <TableHead>Data Source</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sampleSpares.map((s) => (
                        <TableRow key={s.name} className="hover:bg-muted/40">
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell>{s.usage}</TableCell>
                          <TableCell className="min-w-[160px]">
                            <div className="flex items-center gap-2">
                              <RemainingBar value={s.remainingPercent} />
                              <span className="text-xs text-muted-foreground w-10 text-right">{s.remainingPercent}%</span>
                            </div>
                          </TableCell>
                          <TableCell>{s.lastReplacement}</TableCell>
                          <TableCell>{s.threshold}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{s.source}</Badge>
                          </TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline" className="group">
                              View History <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Alerts & Notifications */}
          <aside aria-labelledby="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Alerts & Notifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sampleAlerts.map((a, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 rounded-md border p-3">
                    <div className="flex items-center gap-3">
                      {a.type === "Overload" ? (
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      ) : (
                        <Bell className="h-5 w-5 text-warning" />
                      )}
                      <div>
                        <div className="font-medium text-sm">{a.type}</div>
                        <div className="text-xs text-muted-foreground">{a.datetime}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={cn("text-xs", a.status === "Sent" ? "bg-success text-success-foreground" : "bg-warning text-warning-foreground")}>{a.status}</Badge>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="icon" variant="ghost" onClick={() => toast({ title: "Acknowledged", description: `${a.type} marked as acknowledged.` })}>
                            <CheckCircle2 className="h-5 w-5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Quick acknowledge</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </aside>
        </div>

        {/* Usage Trend */}
        <section aria-labelledby="trend" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="trend" className="text-lg font-semibold">Spare Usage Trend</h2>
            <div className="flex items-center gap-2">
              <Select value={selectedSpare} onValueChange={setSelectedSpare}>
                <SelectTrigger className="w-[220px]"><SelectValue placeholder="Select spare" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ball Screw">Ball Screw</SelectItem>
                  <SelectItem value="LM Guideway">LM Guideway</SelectItem>
                  <SelectItem value="Spindle Bearing">Spindle Bearing</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Card className="p-4">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ left: 12, right: 12, top: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <ReTooltip />
                  <Legend />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--ring))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>

        {/* Maintenance History */}
        <section aria-labelledby="history" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <h2 id="history" className="text-lg font-semibold">Maintenance History</h2>
            <div className="flex items-center gap-2">
              <Input placeholder="Search by spare, action, technician" value={search} onChange={(e) => setSearch(e.target.value)} className="w-[280px]" />
              <Select value={historySpare} onValueChange={setHistorySpare}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Filter spare" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Ball Screw">Ball Screw</SelectItem>
                  <SelectItem value="LM Guideway">LM Guideway</SelectItem>
                  <SelectItem value="Spindle Bearing">Spindle Bearing</SelectItem>
                  <SelectItem value="Coupling">Coupling</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead className="min-w-[120px]">Date</TableHead>
                  <TableHead>Spare Name</TableHead>
                  <TableHead>Action Taken</TableHead>
                  <TableHead>Technician</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredHistory.map((h, idx) => (
                  <TableRow key={idx} className="hover:bg-muted/40">
                    <TableCell>{h.date}</TableCell>
                    <TableCell className="font-medium">{h.spare}</TableCell>
                    <TableCell>{h.action}</TableCell>
                    <TableCell>{h.tech}</TableCell>
                    <TableCell>{h.remarks}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* Actions */}
        <section aria-label="Actions" className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button>Log Manual Reading</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Log Manual Reading</DialogTitle>
              </DialogHeader>
              <div className="grid gap-3 py-2">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select Spare" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ball-screw">Ball Screw</SelectItem>
                    <SelectItem value="lm-guideway">LM Guideway</SelectItem>
                    <SelectItem value="spindle-bearing">Spindle Bearing</SelectItem>
                  </SelectContent>
                </Select>
                <Input placeholder="Enter value (hours or cycles)" />
                <Button onClick={() => toast({ title: "Saved", description: "Manual reading logged." })}>Save</Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">Add Replacement Record</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Replacement Record</DialogTitle>
              </DialogHeader>
              <div className="grid gap-3 py-2">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select Spare" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ball-screw">Ball Screw</SelectItem>
                    <SelectItem value="lm-guideway">LM Guideway</SelectItem>
                    <SelectItem value="spindle-bearing">Spindle Bearing</SelectItem>
                    <SelectItem value="coupling">Coupling</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="date" />
                <Input placeholder="Technician" />
                <Input placeholder="Remarks" />
                <Button onClick={() => toast({ title: "Added", description: "Replacement record added." })}>Add Record</Button>
              </div>
            </DialogContent>
          </Dialog>
        </section>

        {/* Back link */}
        <div className="pt-2">
          <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:underline">← Back to Dashboard</Link>
        </div>
      </main>
    </div>
  );
}
