import { useState, useMemo } from "react";
import { useTheme } from "@mui/material/styles";
import {
  AppBar,
  Toolbar,
  IconButton,
  Avatar ,
  Badge,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardHeader,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Divider,
  Tabs,
  Tab,
  Typography,
  styled
} from "@mui/material";
import {
  Search as SearchIcon,
  Bell as NotificationsIcon,
  Factory as FactoryIcon,
  LayoutGrid as GridViewIcon,
  List as ViewListIcon,
  Table as TableRowsIcon,
  RefreshCw as RefreshCwIcon,
  Cog,
  Disc,
  Hammer,
  Package,
  AlertTriangle
} from "lucide-react";
import { Link } from "react-router-dom";

// Custom styled components
const CustomCard = styled(Card)(({ theme }) => ({
  borderRadius: '0.5rem',
  border: '1px solid',
  borderColor: theme.palette.divider,
  backgroundColor: theme.palette.background.paper,
  color: theme.palette.text.primary,
  boxShadow: theme.shadows[1],
  transition: 'all 0.3s',
  '&:hover': {
    boxShadow: theme.shadows[4],
    transform: 'scale(1.02)'
  },
  overflow: 'hidden'
}));

const CustomProgress = styled(LinearProgress)(({ theme, value }) => ({
  height: '0.5rem',
  borderRadius: '9999px',
  backgroundColor: theme.palette.action.disabledBackground,
  '& .MuiLinearProgress-bar': {
    borderRadius: '9999px',
    backgroundColor: value > 75 ? theme.palette.success.main : 
                   value > 40 ? theme.palette.warning.main : 
                   theme.palette.error.main
  }
}));

const CustomTabs = styled(Tabs)(({ theme }) => ({
  '& .MuiTabs-indicator': {
    display: 'none'
  }
}));

const CustomTab = styled(Tab)(({ theme }) => ({
  textTransform: 'capitalize',
  minHeight: 'auto',
  padding: '0.25rem 0.75rem',
  fontSize: '0.875rem',
  '&.Mui-selected': {
    backgroundColor: theme.palette.background.default,
    color: theme.palette.text.primary,
    boxShadow: theme.shadows[1]
  }
}));

// Sample data with critical status
const sampleData = [
  { id: "M-101", name: "Alpha Lathe", row: 1, type: "Lathe", status: "Running", utilization: 78, lastMaintenance: "2025-07-10", issues: ["Overheating"] },
  { id: "M-102", name: "Miller Pro", row: 1, type: "Milling", status: "Idle", utilization: 32, lastMaintenance: "2025-06-18", issues: [] },
  { id: "M-103", name: "Grinder X", row: 1, type: "Grinding", status: "Maintenance", utilization: 0, lastMaintenance: "2025-08-01", issues: ["Bearing failure", "Motor issue"] },
  { id: "M-201", name: "Lathe Nova", row: 2, type: "Lathe", status: "Running", utilization: 90, lastMaintenance: "2025-07-28", issues: [] },
  { id: "M-202", name: "Precision Drill", row: 2, type: "Drill", status: "Idle", utilization: 45, lastMaintenance: "2025-05-30", issues: ["Coolant leak"] },
  { id: "M-203", name: "Mill Master", row: 2, type: "Milling", status: "Running", utilization: 66, lastMaintenance: "2025-07-05", issues: [] },
  { id: "M-301", name: "Surface Grind", row: 3, type: "Grinding", status: "Running", utilization: 54, lastMaintenance: "2025-06-20", issues: ["Alignment issue"] },
  { id: "M-302", name: "Lathe Pro", row: 3, type: "Lathe", status: "Idle", utilization: 22, lastMaintenance: "2025-06-02", issues: [] },
  { id: "M-303", name: "Micro Mill", row: 3, type: "Milling", status: "Running", utilization: 71, lastMaintenance: "2025-07-17", issues: [] },
  { id: "M-401", name: "Heavy Drill", row: 4, type: "Drill", status: "Running", utilization: 83, lastMaintenance: "2025-07-22", issues: ["Hydraulic pressure low"] },
  { id: "M-402", name: "Lathe Edge", row: 4, type: "Lathe", status: "Maintenance", utilization: 0, lastMaintenance: "2025-08-02", issues: ["Controller fault"] },
  { id: "M-403", name: "Grind Max", row: 4, type: "Grinding", status: "Idle", utilization: 18, lastMaintenance: "2025-06-14", issues: [] },
];

const statusColors = {
  Running: "success",
  Idle: "warning",
  Maintenance: "error",
  Critical: "error"
};

const getMachineStatus = (machine) => {
  if (machine.issues && machine.issues.length > 0) {
    return "Critical";
  }
  return machine.status;
};

const getMachineTypeIcon = (type) => {
  switch (type) {
    case "Lathe": return Cog;
    case "Milling": return FactoryIcon;
    case "Grinding": return Disc;
    case "Drill": return Hammer;
    default: return Package;
  }
};

const MachineCard = ({ machine }) => {
  const theme = useTheme();
  const Icon = getMachineTypeIcon(machine.type);
  const status = getMachineStatus(machine);
  const isCritical = machine.issues && machine.issues.length > 0;
  
  return (
    <CustomCard sx={{
      borderLeft: isCritical ? `4px solid ${theme.palette.error.main}` : 'none'
    }}>
      <CardContent sx={{ p: '1rem' }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Box>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Typography variant="body2" color="text.secondary">{machine.id}</Typography>
              <Chip
                label={status}
                size="small"
                color={statusColors[status]}
                sx={{
                  fontSize: '0.75rem',
                  height: 'auto',
                  py: 0.5,
                  border: '1px solid',
                  borderColor: theme.palette[statusColors[status]]?.light || 'divider',
                  bgcolor: theme.palette[statusColors[status]]?.light || 'action.selected'
                }}
              />
              {isCritical && (
                <AlertTriangle size={16} color={theme.palette.error.main} />
              )}
            </Box>
            <Typography variant="h6" fontWeight="semibold" lineHeight="tight">{machine.name}</Typography>
            <Box display="flex" alignItems="center" gap={1} mt={1}>
              <Box
                sx={{
                  width: '1rem',
                  height: '1rem',
                  borderRadius: '50%',
                  bgcolor: 'action.selected',
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem'
                }}
              >
                <Icon size={12} />
              </Box>
              <Typography variant="body2" color="text.secondary">{machine.type}</Typography>
              <Box
                sx={{
                  width: '0.25rem',
                  height: '0.25rem',
                  borderRadius: '50%',
                  bgcolor: 'action.disabled'
                }}
              />
              <Typography variant="body2" color="text.secondary">Row {machine.row}</Typography>
            </Box>
          </Box>
        </Box>

        {isCritical && (
          <Box mt={1} mb={1}>
            <Typography variant="body2" color="error.main" fontWeight="medium">
              Issues: {machine.issues.join(", ")}
            </Typography>
          </Box>
        )}

        <Box mt={2} pt={2} borderTop="1px solid" borderColor="divider">
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" color="text.secondary">Utilization</Typography>
            <Typography variant="body1" fontWeight="medium">{machine.utilization}%</Typography>
          </Box>
          <CustomProgress variant="determinate" value={machine.utilization} />
        </Box>

        <Typography variant="body2" color="text.secondary" mt={1.5} fontSize="0.75rem">
          Last maintenance: {machine.lastMaintenance}
        </Typography>

        <Box mt={2}>
          <Button 
            component={Link}
            to={`/machine/${machine.id}`}
            variant="outlined"
            size="small"
            fullWidth
            color={isCritical ? "error" : "primary"}
          >
            View Details
          </Button>
        </Box>
      </CardContent>
    </CustomCard>
  );
};

const RowViewItem = ({ machine }) => {
  const theme = useTheme();
  const status = getMachineStatus(machine);
  const isCritical = machine.issues && machine.issues.length > 0;
  
  return (
    <Paper sx={{ 
      p: '1rem', 
      mb: '1rem', 
      borderRadius: '0.5rem', 
      border: '1px solid', 
      borderColor: 'divider', 
      bgcolor: 'background.paper',
      borderLeft: isCritical ? `4px solid ${theme.palette.error.main}` : 'none'
    }}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center" gap={2}>
          <Chip
            label={status}
            size="small"
            color={statusColors[status]}
            sx={{
              fontSize: '0.75rem',
              height: 'auto',
              py: 0.5,
              border: '1px solid',
              borderColor: theme.palette[statusColors[status]]?.light || 'divider',
              bgcolor: theme.palette[statusColors[status]]?.light || 'action.selected'
            }}
          />
          {isCritical && (
            <AlertTriangle size={16} color={theme.palette.error.main} />
          )}
          <Box>
            <Typography fontWeight="medium">{machine.id}</Typography>
            <Typography variant="body2" color="text.secondary">{machine.name}</Typography>
            {isCritical && (
              <Typography variant="body2" color="error.main" fontSize="0.75rem">
                Issues: {machine.issues.join(", ")}
              </Typography>
            )}
          </Box>
        </Box>
        <Box textAlign="right">
          <Typography variant="body2" color="text.secondary">
            {machine.type} • Row {machine.row}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last maintenance: {machine.lastMaintenance}
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box>
        <Box display="flex" justifyContent="space-between" mb={1}>
          <Typography variant="body2">Utilization</Typography>
          <Typography variant="body2" fontWeight="bold">
            {machine.utilization}%
          </Typography>
        </Box>
        <CustomProgress variant="determinate" value={machine.utilization} />
      </Box>
      <Box mt={2}>
        <Button 
          component={Link}
          to={`/machine/${machine.id}`}
          variant="outlined"
          size="small"
          fullWidth
          color={isCritical ? "error" : "primary"}
        >
          View Details
        </Button>
      </Box>
    </Paper>
  );
};

const RowView = ({ machines }) => {
  return (
    <Box>
      {machines.map((machine) => (
        <RowViewItem key={machine.id} machine={machine} />
      ))}
    </Box>
  );
};

const ListViewTable = ({ machines }) => {
  const theme = useTheme();
  
  return (
    <TableContainer component={Paper} sx={{ 
      borderRadius: '0.5rem', 
      border: '1px solid', 
      borderColor: 'divider', 
      bgcolor: 'background.paper',
      overflow: 'hidden'
    }}>
      <Table>
        <TableHead sx={{ bgcolor: 'action.selected' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>ID</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Name</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Type</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Row</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Utilization</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Issues</TableCell>
            <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem' }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {machines.map((machine) => {
            const Icon = getMachineTypeIcon(machine.type);
            const status = getMachineStatus(machine);
            const isCritical = machine.issues && machine.issues.length > 0;
            
            return (
              <TableRow 
                key={machine.id} 
                hover 
                sx={{ 
                  '&:hover': { bgcolor: 'action.hover' },
                  bgcolor: isCritical ? theme.palette.error.light + '20' : 'inherit'
                }}
              >
                <TableCell sx={{ fontWeight: 'medium' }}>{machine.id}</TableCell>
                <TableCell>{machine.name}</TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip
                      label={status}
                      size="small"
                      color={statusColors[status]}
                      sx={{
                        fontSize: '0.75rem',
                        height: 'auto',
                        py: 0.5,
                        border: '1px solid',
                        borderColor: theme.palette[statusColors[status]]?.light || 'divider',
                        bgcolor: theme.palette[statusColors[status]]?.light || 'action.selected'
                      }}
                    />
                    {isCritical && (
                      <AlertTriangle size={16} color={theme.palette.error.main} />
                    )}
                  </Box>
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: '1.25rem',
                        height: '1.25rem',
                        borderRadius: '50%',
                        bgcolor: 'action.selected',
                        color: 'text.secondary',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem'
                      }}
                    >
                      <Icon size={12} />
                    </Box>
                    <span>{machine.type}</span>
                  </Box>
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>Row {machine.row}</TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Typography>{machine.utilization}%</Typography>
                    <Box width="5rem">
                      <CustomProgress variant="determinate" value={machine.utilization} />
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  {isCritical ? (
                    <Typography variant="body2" color="error.main">
                      {machine.issues.join(", ")}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      None
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Button 
                    component={Link}
                    to={`/machine/${machine.id}`}
                    variant="outlined"
                    size="small"
                    color={isCritical ? "error" : "primary"}
                  >
                    Details
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const DashboardToolbar = ({ 
  search, 
  onSearch, 
  type, 
  onType, 
  row, 
  onRow, 
  sort, 
  onSort, 
  view, 
  onView,
  rowsAvailable,
  showCriticalOnly,
  onShowCriticalOnly
}) => {
  const machineTypes = ["All", "Lathe", "Milling", "Grinding", "Drill", "Other"];
  const sortOptions = ["ID", "Name", "Utilization", "Critical"];

  return (
    <Paper sx={{ 
      p: '1rem', 
      mb: '1.5rem', 
      borderRadius: '0.5rem', 
      border: '1px solid', 
      borderColor: 'divider', 
      bgcolor: 'background.paper',
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
    }}>
      <Box display="flex" flexDirection="column" gap={3}>
        <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2}>
          <TextField
            fullWidth
            placeholder="Search by machine ID or name"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon size={20} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: '0.5rem',
                bgcolor: 'background.default'
              }
            }}
            size="small"
          />
          
          <Box display="flex" gap={2} flexWrap="wrap">
            <Select
              value={type}
              onChange={(e) => onType(e.target.value)}
              size="small"
              sx={{ 
                minWidth: 120,
                borderRadius: '0.5rem',
                bgcolor: 'background.default'
              }}
            >
              {machineTypes.map((type) => (
                <MenuItem key={type} value={type}>{type}</MenuItem>
              ))}
            </Select>
            
            <Select
              value={String(row)}
              onChange={(e) => onRow(e.target.value === "All" ? "All" : Number(e.target.value))}
              size="small"
              sx={{ 
                minWidth: 120,
                borderRadius: '0.5rem',
                bgcolor: 'background.default'
              }}
            >
              <MenuItem value="All">All rows</MenuItem>
              {rowsAvailable.map((row) => (
                <MenuItem key={row} value={String(row)}>Row {row}</MenuItem>
              ))}
            </Select>
            
            <Select
              value={sort}
              onChange={(e) => onSort(e.target.value)}
              size="small"
              sx={{ 
                minWidth: 120,
                borderRadius: '0.5rem',
                bgcolor: 'background.default'
              }}
            >
              {sortOptions.map((option) => (
                <MenuItem key={option} value={option}>{option}</MenuItem>
              ))}
            </Select>

            <Button
              variant={showCriticalOnly ? "contained" : "outlined"}
              color="error"
              size="small"
              onClick={() => onShowCriticalOnly(!showCriticalOnly)}
              startIcon={<AlertTriangle size={16} />}
              sx={{
                borderRadius: '0.5rem',
                textTransform: 'none'
              }}
            >
              Critical Only
            </Button>
          </Box>
        </Box>
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" color="text.secondary">
            Showing {rowsAvailable.length} rows • {machineTypes.length - 1} machine types
          </Typography>
          
          <ButtonGroup
            sx={{ 
              bgcolor: 'action.selected',
              p: 0.5,
              borderRadius: '0.5rem'
            }}
          >
            {["grid", "row", "list"].map((v) => (
              <Button
                key={v}
                onClick={() => onView(v)}
                sx={{
                  px: 1.5,
                  py: 0.5,
                  textTransform: 'capitalize',
                  fontSize: '0.875rem',
                  borderRadius: '0.375rem',
                  ...(view === v ? {
                    bgcolor: 'background.default',
                    color: 'text.primary',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                  } : {
                    color: 'text.secondary'
                  })
                }}
              >
                {v}
              </Button>
            ))}
          </ButtonGroup>
        </Box>
      </Box>
    </Paper>
  );
};

const DashboardNavbar = ({ onRefresh }) => {
  return (
    <AppBar
      position="static"
      color="default"
      elevation={0}
      sx={{ 
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              width: '2.25rem',
              height: '2.25rem',
              borderRadius: '0.5rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
            }}
            aria-hidden
          >
            <FactoryIcon size={20} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight="bold">CNC Factory</Typography>
          </Box>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton color="inherit" size="small" onClick={onRefresh}>
            <Badge badgeContent={4} color="error">
              <NotificationsIcon size={20} />
            </Badge>
          </IconButton>
          <Avatar sx={{ 
            width: 32, 
            height: 32, 
            bgcolor: 'primary.main', 
            color: 'primary.contrastText',
            fontSize: '0.875rem'
          }}>
            OP
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

const Dashboard = () => {
  const [machines, setMachines] = useState(sampleData);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [row, setRow] = useState("All");
  const [sort, setSort] = useState("Critical");
  const [view, setView] = useState("grid");
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);

  const rowsAvailable = useMemo(() => 
    Array.from(new Set(machines.map(m => m.row))).sort((a,b) => a-b), 
    [machines]
  );

  const filteredMachines = useMemo(() => {
    let data = machines.filter((m) => {
      const q = search.toLowerCase();
      const matchesQuery = !q || m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
      const matchesType = type === "All" || m.type === type;
      const matchesRow = row === "All" || m.row === row;
      const matchesCritical = !showCriticalOnly || (m.issues && m.issues.length > 0);
      return matchesQuery && matchesType && matchesRow && matchesCritical;
    });
    
    return data.sort((a, b) => {
      const aIsCritical = a.issues && a.issues.length > 0;
      const bIsCritical = b.issues && b.issues.length > 0;
      
      // Critical machines first
      if (aIsCritical && !bIsCritical) return -1;
      if (!aIsCritical && bIsCritical) return 1;
      
      // Then sort by the selected criteria
      if (sort === "ID") return a.id.localeCompare(b.id);
      if (sort === "Name") return a.name.localeCompare(b.name);
      if (sort === "Utilization") return b.utilization - a.utilization;
      if (sort === "Critical") {
        // If both are critical, sort by number of issues
        if (aIsCritical && bIsCritical) {
          return b.issues.length - a.issues.length;
        }
        return 0;
      }
      return 0;
    });
  }, [machines, search, type, row, sort, showCriticalOnly]);

  const handleRefresh = () => {
    setMachines([...sampleData]);
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      bgcolor: 'background.default',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <DashboardNavbar onRefresh={handleRefresh} />
      
      <Box component="main" sx={{ 
        flexGrow: 1,
        p: 3,
        maxWidth: '100%',
        mx: 'auto',
        width: '100%'
      }}>
        <Box sx={{ 
          maxWidth: '1536px',
          mx: 'auto'
        }}>
          <Box mb={3}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              CNC Machine Monitoring Dashboard
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Track machine status, utilization, and maintenance across rows
            </Typography>
          </Box>

          <DashboardToolbar
            search={search}
            onSearch={setSearch}
            type={type}
            onType={setType}
            row={row}
            onRow={setRow}
            sort={sort}
            onSort={setSort}
            view={view}
            onView={setView}
            rowsAvailable={rowsAvailable}
            showCriticalOnly={showCriticalOnly}
            onShowCriticalOnly={setShowCriticalOnly}
          />

          {filteredMachines.length === 0 ? (
            <Paper sx={{ 
              p: 6, 
              textAlign: 'center',
              borderRadius: '0.5rem',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper'
            }}>
              <Typography variant="h6" gutterBottom>
                No machines found
              </Typography>
              <Typography color="text.secondary">
                Try adjusting your search or filter criteria
              </Typography>
            </Paper>
          ) : (
            <Box>
              {view === 'grid' && (
                <Box
                  display="grid"
                  gridTemplateColumns={{
                    xs: 'repeat(1, 1fr)',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(3, 1fr)',
                    lg: 'repeat(4, 1fr)'
                  }}
                  gap={3}
                >
                  {filteredMachines.map((machine) => (
                    <MachineCard key={machine.id} machine={machine} />
                  ))}
                </Box>
              )}
              
              {view === 'row' && (
                <RowView machines={filteredMachines} />
              )}
              
              {view === 'list' && (
                <ListViewTable machines={filteredMachines} />
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;