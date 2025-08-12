import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Simple icon fallback - returns the first letter of the machine type
const getMachineTypeIcon = (type) => {
  return ({ className }) => (
    <span className={`${className} inline-flex items-center justify-center rounded-full bg-gray-200 text-gray-700`}>
      {type.charAt(0).toUpperCase()}
    </span>
  );
};

export default function ListView({ machines }) {
  return (
    <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Row</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Utilization</TableHead>
            <TableHead>Last maintenance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {machines.map((m) => {
            const Icon = getMachineTypeIcon(m.type);
            return (
              <TableRow key={m.id} className="hover:bg-muted/50">
                <TableCell className="font-medium">{m.id}</TableCell>
                <TableCell>{m.name}</TableCell>
                <TableCell>Row {m.row}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-xs" />
                    <span>{m.type}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className={
                    m.status === "Running" ? "text-green-600" : 
                    m.status === "Idle" ? "text-yellow-600" : 
                    "text-red-600"
                  }>
                    {m.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">{m.utilization}%</TableCell>
                <TableCell className="text-muted-foreground">{m.lastMaintenance}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}