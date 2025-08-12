import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";



export default function Toolbar({ search, onSearch, type, onType, row, onRow, sort, onSort, view, onView, rowsAvailable }) {
  return (
    <div className="w-full rounded-lg border bg-card p-3 md:p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:gap-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex-1">
            <Input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search by machine ID or name"
              aria-label="Search machines"
            />
          </div>
          <Select value={type} onValueChange={(v) => onType(v)}>
            <SelectTrigger className="w-full md:w-48"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All types</SelectItem>
              <SelectItem value="Lathe">Lathe</SelectItem>
              <SelectItem value="Milling">Milling</SelectItem>
              <SelectItem value="Grinding">Grinding</SelectItem>
              <SelectItem value="Drill">Drill</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          <Select value={String(row)} onValueChange={(v) => onRow(v === "All" ? "All" : Number(v))}>
            <SelectTrigger className="w-full md:w-40"><SelectValue placeholder="Row" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All rows</SelectItem>
              {rowsAvailable.map((r) => (
                <SelectItem key={r} value={String(r)}>Row {r}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => onSort(v)}>
            <SelectTrigger className="w-full md:w-48"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ID">ID</SelectItem>
              <SelectItem value="Name">Name</SelectItem>
              <SelectItem value="Utilization">Utilization %</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">View</span>
          <Tabs value={view} onValueChange={(v) => onView(v)} className="">
            <TabsList>
              <TabsTrigger value="grid">Grid</TabsTrigger>
              <TabsTrigger value="row">Row</TabsTrigger>
              <TabsTrigger value="list">List</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </div>
  );
}