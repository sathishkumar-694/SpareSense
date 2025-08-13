import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { usePDF } from 'react-to-pdf';
import { useTheme } from '@mui/material/styles';

import { 
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  InputAdornment,
  Tooltip,
  IconButton,
  Avatar,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  AccessTime as ClockIcon,
  Loop as RepeatIcon,
  Speed as GaugeIcon,
  Inventory as PackageIcon,
  CalendarToday as CalendarIcon,
  Notifications as BellIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Room as MapIcon,
  Tag as HashIcon,
  ChevronRight as ChevronRightIcon,
  History as HistoryIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Report as ReportIcon,
  Download as DownloadIcon,
  PowerSettingsNew as PowerIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import emailjs from '@emailjs/browser';
import { db, ref, onValue, set } from "@/firebase";

// Initialize EmailJS
emailjs.init('vZS3B-Kmva3uiMkqZ');

// Spare parts backup data
const spareBackupData = [
  {
    name: "Ball Screw",
    currentStatus: "In Use",
    remainingLife: 62,
    backupAvailable: true,
    backupLocation: "Warehouse A",
    backupQuantity: 3,
    lastChecked: "2025-08-01",
  },
  {
    name: "LM Guideway",
    currentStatus: "In Use",
    remainingLife: 28,
    backupAvailable: false,
    backupLocation: "N/A",
    backupQuantity: 0,
    lastChecked: "2025-08-05",
  },
  {
    name: "Spindle Bearing",
    currentStatus: "In Use",
    remainingLife: 78,
    backupAvailable: true,
    backupLocation: "On-site Storage",
    backupQuantity: 2,
    lastChecked: "2025-07-28",
  },
  {
    name: "Coupling",
    currentStatus: "In Use",
    remainingLife: 15,
    backupAvailable: false,
    backupLocation: "N/A",
    backupQuantity: 0,
    lastChecked: "2025-08-07",
  },
];

const sampleSpares = [
  {
    id: "ball-screw",
    name: "Ball Screw",
    usage: "2,340 h",
    remainingPercent: 62,
    lastReplacement: "2024-11-12",
    threshold: ">= 30%",
    source: "Sensor",
  },
  {
    id: "lm-guideway",
    name: "LM Guideway",
    usage: "48,120 cycles",
    remainingPercent: 28,
    lastReplacement: "2024-08-03",
    threshold: ">= 25%",
    source: "Sensor",
  },
  {
    id: "spindle-bearing",
    name: "Spindle Bearing",
    usage: "1,120 h",
    remainingPercent: 78,
    lastReplacement: "2025-01-22",
    threshold: ">= 20%",
    source: "Manual",
  },
  {
    id: "coupling",
    name: "Coupling",
    usage: "10,240 cycles",
    remainingPercent: 15,
    lastReplacement: "2024-06-10",
    threshold: ">= 15%",
    source: "Sensor",
  },
];

const sampleAlerts = [
  { type: "Life Threshold", datetime: "2025-08-07 14:12", status: "Sent" },
  { type: "Overload", datetime: "2025-08-06 10:03", status: "Pending" },
  { type: "Replacement Due", datetime: "2025-08-03 08:41", status: "Sent" },
];

const statusToBadge = (status) => {
  switch (status) {
    case "Active":
      return {
        color: "success",
        label: "Active",
      };
    case "Under Maintenance":
      return {
        color: "warning",
        label: "Under Maintenance",
      };
    case "Offline":
      return {
        color: "error",
        label: "Offline",
      };
    default:
      return { color: "default", label: String(status) };
  }
};

const RemainingBar = ({ value }) => {
  const theme = useTheme();
  
  const getColor = () => {
    if (value >= 50) return theme.palette.success.main;
    if (value >= 20) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  return (
    <LinearProgress 
      variant="determinate" 
      value={value} 
      sx={{
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.palette.action.disabledBackground,
        '& .MuiLinearProgress-bar': {
          borderRadius: 4,
          backgroundColor: getColor(),
        }
      }}
    />
  );
};

export default function MachineDetails() {
  const theme = useTheme();
  const { id } = useParams();
  const [machineStatus, setMachineStatus] = useState("Active");
  const [search, setSearch] = useState("");
  const [historySpare, setHistorySpare] = useState("All");
  const [requestNote, setRequestNote] = useState("");
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [requestingSpare, setRequestingSpare] = useState("");
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState("");
  const [firebaseData, setFirebaseData] = useState({ control: 1 });
  
  const machineName = "CNC Lathe Machine #3";
  const machineId = id ?? "CNC-003";
  const location = "Bay 2 — Line A";
  const lastUpdated = new Date().toLocaleString();

  // PDF generation ref and options
  const historyTableRef = useRef();
  const { toPDF, targetRef } = usePDF({
    filename: `${machineName}_Maintenance_History.pdf`,
    page: {
      margin: 20,
      format: 'a4',
      orientation: 'landscape'
    }
  });

  useEffect(() => {
    document.title = `${machineName} | Machine Details`;
    
    // Listen to Firebase for control changes
    const machineRef = ref(db, 'machine');
    const unsubscribe = onValue(machineRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setFirebaseData(data);
        // Update machine status based on control value
        setMachineStatus(data.control === 1 ? "Active" : "Offline");
      }
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = (event) => {
    const newStatus = event.target.checked ? "Active" : "Offline";
    setPendingStatus(newStatus);
    setConfirmDialogOpen(true);
  };

  const confirmStatusChange = async () => {
    try {
      const newControlValue = pendingStatus === "Active" ? 1 : 0;
      await set(ref(db, 'machine/control'), newControlValue);
      setMachineStatus(pendingStatus);
      setConfirmDialogOpen(false);
      
      // Send notification email
      const templateParams = {
        to_email: "prasad.rangaraj@gmail.com",
        from_name: "Machine Monitoring System",
        reply_to: "prasad.ec23@bitsathy.ac.in",
        subject: `Machine ${pendingStatus === "Active" ? "Started" : "Stopped"}`,
        machine_name: machineName,
        alert_message: `Machine has been ${pendingStatus === "Active" ? "started" : "stopped"}`,
        time: new Date().toLocaleString(),
        severity: "INFO",
        recommended_action: pendingStatus === "Active" 
          ? '1. Monitor initial operation\n2. Check all safety systems' 
          : '1. Perform safety checks\n2. Document shutdown reason'
      };

      await emailjs.send('service_xb4lpwo', 'template_wudy8r7', templateParams);
    } catch (error) {
      console.error("Error updating machine status:", error);
    }
  };

  const badgeMeta = statusToBadge(machineStatus);

  const maintenanceHistory = [
    {
      date: "2025-08-01",
      spare: "Ball Screw",
      action: "Lubrication",
      tech: "A. Mehta",
      remarks: "Routine",
    },
    {
      date: "2025-07-18",
      spare: "LM Guideway",
      action: "Alignment",
      tech: "K. Rao",
      remarks: "Minor deviation corrected",
    },
    {
      date: "2025-07-02",
      spare: "Spindle Bearing",
      action: "Replacement",
      tech: "P. Singh",
      remarks: "End of life reached",
    },
    {
      date: "2025-06-20",
      spare: "Coupling",
      action: "Tightening",
      tech: "S. Verma",
      remarks: "Vibration reduced",
    },
  ];

  const filteredHistory = maintenanceHistory.filter((h) => {
    const q = search.toLowerCase();
    const matchText =
      h.spare.toLowerCase().includes(q) ||
      h.action.toLowerCase().includes(q) ||
      h.tech.toLowerCase().includes(q) ||
      h.remarks.toLowerCase().includes(q);
    const matchSpare = historySpare === "All" || h.spare === historySpare;
    return matchText && matchSpare;
  });

  const handleRequestBackup = (spareName) => {
    setRequestingSpare(spareName);
    setRequestDialogOpen(true);
  };

  const sendEmail = () => {
    const templateParams = {
      to_email: "prasad.rangaraj@gmail.com",
      from_name: "Machine Maintenance System",
      reply_to: "prasad.ec23@bitsathy.ac.in",
      subject: `Backup Request for ${requestingSpare}`,
      name: "Prasad R",
      title: requestingSpare,
      message: requestNote || "No additional notes provided.",
      company_name: "Machine Maintenance Team"
    };

    emailjs.send('service_xb4lpwo', 'template_we6apmc', templateParams)
      .then((response) => {
        console.log('SUCCESS!', response.status, response.text);
      }, (error) => {
        console.log('FAILED...', error);
      });
  };

  const submitBackupRequest = () => {
    sendEmail();
    setRequestDialogOpen(false);
    setRequestNote("");
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: theme.palette.background.default,
    }}>
      {/* Header */}
      <Box 
        component="header" 
        sx={{ 
          borderBottom: `1px solid ${theme.palette.divider}`,
          py: 3,
          px: 4,
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            maxWidth: theme.breakpoints.values.xl,
            mx: 'auto',
          }}
        >
          <Box>
            <Typography 
              variant="h4" 
              component="h1" 
              sx={{ 
                fontWeight: 'bold',
                color: theme.palette.text.primary,
              }}
            >
              {machineName}
            </Typography>
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                mt: 1,
                color: theme.palette.text.secondary,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <HashIcon fontSize="small" />
                <Typography variant="body2">{machineId}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <MapIcon fontSize="small" />
                <Typography variant="body2">{location}</Typography>
              </Box>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={machineStatus === "Active"}
                    onChange={handleStatusChange}
                    color="primary"
                  />
                }
                label={
                  <Chip 
                    label={badgeMeta.label} 
                    color={badgeMeta.color} 
                    size="small" 
                    sx={{ 
                      fontWeight: 'medium',
                      px: 1,
                    }}
                  />
                }
                labelPlacement="start"
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              Last updated: {lastUpdated}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box 
        component="main" 
        sx={{ 
          py: 4,
          px: 4,
          maxWidth: theme.breakpoints.values.xl,
          mx: 'auto',
        }}
      >
        {/* Summary Cards */}
        <Box 
          sx={{ 
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(5, 1fr)' },
            gap: 3,
            mb: 4,
          }}
        >
          {[
            { icon: <ClockIcon />, title: "Running Hours", value: "3,420 h" },
            { icon: <RepeatIcon />, title: "Cycles", value: "82,510" },
            { icon: <GaugeIcon />, title: "Current Load", value: "68%" },
            { icon: <PackageIcon />, title: "Spares Installed", value: "12" },
            { icon: <CalendarIcon />, title: "Next Maintenance", value: "2025-08-21" },
          ].map((item, index) => (
            <Card 
              key={index} 
              sx={{ 
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: theme.shadows[4],
                  transform: 'translateY(-2px)',
                }
              }}
            >
              <CardHeader
                avatar={item.icon}
                title={item.title}
                titleTypographyProps={{ 
                  variant: 'body2',
                  color: 'text.secondary',
                }}
                sx={{ pb: 0 }}
              />
              <CardContent>
                <Typography variant="h5" fontWeight="bold">
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Main Grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { md: '2fr 1fr' }, gap: 4, mb: 4 }}>
          {/* Critical Spares Table */}
          <Card>
            <CardHeader
              title="Critical Spares Status"
              titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
              avatar={<HistoryIcon color="primary" />}
            />
            <TableContainer>
              <Table>
                <TableHead sx={{ backgroundColor: theme.palette.action.hover }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Spare Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Current Usage</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Remaining Life</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Last Replacement</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sampleSpares.map((spare) => (
                    <TableRow key={spare.id} hover>
                      <TableCell sx={{ fontWeight: 'medium' }}>{spare.name}</TableCell>
                      <TableCell>{spare.usage}</TableCell>
                      <TableCell sx={{ minWidth: 160 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <RemainingBar value={spare.remainingPercent} />
                          <Typography variant="body2" color="text.secondary">
                            {spare.remainingPercent}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{spare.lastReplacement}</TableCell>
                      <TableCell>
                        <Button
                          component={Link}
                          to={`/machine/${id}/spare/${spare.id}`}
                          variant="outlined"
                          size="small"
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          {/* Alerts Section */}
          <Card>
            <CardHeader
              title="Alerts & Notifications"
              titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
              avatar={<BellIcon color="primary" />}
            />
            <CardContent sx={{ p: 0 }}>
              {sampleAlerts.map((alert, index) => (
                <Box 
                  key={index} 
                  sx={{ 
                    p: 2, 
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    '&:last-child': {
                      borderBottom: 'none',
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {alert.type === "Overload" ? (
                        <WarningIcon color="error" />
                      ) : (
                        <BellIcon color="warning" />
                      )}
                      <Box>
                        <Typography variant="subtitle2">{alert.type}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {alert.datetime}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip 
                        label={alert.status} 
                        size="small"
                        color={alert.status === "Sent" ? "success" : "warning"}
                        sx={{ fontWeight: 'medium' }}
                      />
                      <Tooltip title="Acknowledge">
                        <IconButton size="small">
                          <CheckCircleIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Box>

        {/* Spare Parts Backup Status */}
        <Card sx={{ mb: 4 }}>
          <CardHeader
            title="Spare Parts Backup Status"
            titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
          />
          <TableContainer>
            <Table>
              <TableHead sx={{ backgroundColor: theme.palette.action.hover }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Spare Part</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Current Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Remaining Life</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Backup Available</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {spareBackupData.map((spare, index) => (
                  <TableRow key={index} hover>
                    <TableCell sx={{ fontWeight: 'medium' }}>{spare.name}</TableCell>
                    <TableCell>
                      <Chip label={spare.currentStatus} variant="outlined" size="small" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <RemainingBar value={spare.remainingLife} />
                        <Typography variant="body2" color="text.secondary">
                          {spare.remainingLife}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {spare.backupAvailable ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}>
                          <CheckIcon fontSize="small" />
                          <Typography variant="body2">Available</Typography>
                        </Box>
                      ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'error.main' }}>
                          <CloseIcon fontSize="small" />
                          <Typography variant="body2">Not Available</Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>
                      {!spare.backupAvailable ? (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleRequestBackup(spare.name)}
                        >
                          Request Backup
                        </Button>
                      ) : (
                        <Button variant="text" size="small" disabled>
                          No Action Needed
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        {/* Maintenance History */}
        <Card sx={{ mb: 4 }} ref={targetRef}>
          <CardHeader
            title="Maintenance History"
            titleTypographyProps={{ variant: 'h6', fontWeight: 'bold' }}
            action={
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  placeholder="Search history..."
                  size="small"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: 250 }}
                />
                <Select
                  value={historySpare}
                  onChange={(e) => setHistorySpare(e.target.value)}
                  size="small"
                  sx={{ minWidth: 150 }}
                >
                  <MenuItem value="All">All Spares</MenuItem>
                  <MenuItem value="Ball Screw">Ball Screw</MenuItem>
                  <MenuItem value="LM Guideway">LM Guideway</MenuItem>
                  <MenuItem value="Spindle Bearing">Spindle Bearing</MenuItem>
                  <MenuItem value="Coupling">Coupling</MenuItem>
                </Select>
                <Button 
                  variant="outlined" 
                  startIcon={<DownloadIcon />}
                  onClick={() => toPDF()}
                >
                  Export PDF
                </Button>
              </Box>
            }
          />
          <TableContainer>
            <Table>
              <TableHead sx={{ backgroundColor: theme.palette.action.hover }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Spare Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Action Taken</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Technician</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Remarks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredHistory.map((history, index) => (
                  <TableRow key={index} hover>
                    <TableCell>{history.date}</TableCell>
                    <TableCell sx={{ fontWeight: 'medium' }}>{history.spare}</TableCell>
                    <TableCell>{history.action}</TableCell>
                    <TableCell>{history.tech}</TableCell>
                    <TableCell>{history.remarks}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
          <Button variant="contained">Log Manual Reading</Button>
          <Button variant="outlined">Add Replacement Record</Button>
        </Box>

        {/* Back Link */}
        <Box>
          <Button
            component={Link}
            to="/"
            startIcon={<ChevronRightIcon sx={{ transform: 'rotate(180deg)' }} />}
            sx={{ color: 'text.secondary' }}
          >
            Back to Dashboard
          </Button>
        </Box>
      </Box>

      {/* Request Backup Dialog */}
      <Dialog 
        open={requestDialogOpen} 
        onClose={() => setRequestDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Request Backup for {requestingSpare}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This spare part currently has no backup available. Please provide details for your request:
          </Typography>
          <TextField
            label="Additional Notes"
            multiline
            rows={4}
            fullWidth
            value={requestNote}
            onChange={(e) => setRequestNote(e.target.value)}
            variant="outlined"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRequestDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitBackupRequest}>
            Submit Request
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Status Change Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        maxWidth="xs"
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningIcon color="warning" />
            Confirm Machine {pendingStatus === "Active" ? "Start" : "Shutdown"}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to {pendingStatus === "Active" ? "start" : "stop"} the machine?
          </Typography>
          {pendingStatus === "Offline" && (
            <Typography variant="body2" color="text.secondary">
              This will set the control to 0 and immediately stop the machine operation.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            color={pendingStatus === "Active" ? "success" : "error"}
            onClick={confirmStatusChange}
            startIcon={<PowerIcon />}
          >
            Confirm {pendingStatus === "Active" ? "Start" : "Stop"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}