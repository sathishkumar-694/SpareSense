import { useParams, Link } from "react-router-dom";
import { 
  Button,
  Card,
  CardHeader,
  CardContent,
  Typography,
  LinearProgress,
  IconButton,
  Box,
  Grid,
  Divider,
  Tooltip,
  Snackbar,
  Alert,
  AlertTitle
} from "@mui/material";
import RefreshIcon from '@mui/icons-material/Refresh';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import AlertCircleIcon from '@mui/icons-material/Error';
import ThermometerIcon from '@mui/icons-material/AcUnit';
import ActivityIcon from '@mui/icons-material/ShowChart';
import PackageIcon from '@mui/icons-material/Inventory';
import React, { useEffect, useState } from "react";
import { db, ref, onValue, set } from "@/firebase";
import emailjs from '@emailjs/browser';
import {
  Chart as ChartJS,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  CategoryScale,
  Tooltip as ChartTooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  CategoryScale,
  ChartTooltip,
  Filler,
  Legend
);

// Global alert context
const AlertContext = React.createContext();

export const AlertProvider = ({ children }) => {
  const [alert, setAlert] = useState(null);

  const showAlert = (severity, title, message) => {
    setAlert({ severity, title, message });
  };

  const handleClose = () => {
    setAlert(null);
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <Snackbar
        open={!!alert}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleClose} 
          severity={alert?.severity || 'warning'} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          <AlertTitle>{alert?.title}</AlertTitle>
          {alert?.message}
        </Alert>
      </Snackbar>
    </AlertContext.Provider>
  );
};

export const useAlert = () => React.useContext(AlertContext);

// Sample data with updated vibration threshold to 0.07
const sampleSpares = [
  {
    id: "ball-screw",
    name: "Ball Screw",
    usage: "2,340 h",
    remainingPercent: 62,
    lastReplacement: "2024-11-12",
    threshold: ">= 30%",
    source: "Sensor",
    tempThreshold: 50,  // 50°C threshold
    vibrationThreshold: 0.07  // 0.07 mm/s threshold
  },
  {
    id: "lm-guideway",
    name: "LM Guideway",
    usage: "48,120 cycles",
    remainingPercent: 28,
    lastReplacement: "2024-08-03",
    threshold: ">= 25%",
    source: "Sensor",
    tempThreshold: 45,
    vibrationThreshold: 0.07
  },
  {
    id: "spindle-bearing",
    name: "Spindle Bearing",
    usage: "1,120 h",
    remainingPercent: 78,
    lastReplacement: "2025-01-22",
    threshold: ">= 20%",
    source: "Manual",
    tempThreshold: 55,
    vibrationThreshold: 0.07
  },
  {
    id: "coupling",
    name: "Coupling",
    usage: "10,240 cycles",
    remainingPercent: 15,
    lastReplacement: "2024-06-10",
    threshold: ">= 15%",
    source: "Sensor",
    tempThreshold: 40,
    vibrationThreshold: 0.07
  },
];

// Simulate hourly data for charts
const generateHourlyData = (baseValue, fluctuation) => {
  const now = new Date();
  return Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(now);
    hour.setHours(now.getHours() - 23 + i);
    const variation = (Math.random() - 0.5) * fluctuation;
    const value = (baseValue * (1 + variation)).toFixed(3);
    return {
      time: hour.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      hour: hour.getHours(),
      value: parseFloat(value),
    };
  });
};

const SpareDetails = () => {
  const { id, spareId } = useParams();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [firebaseData, setFirebaseData] = useState({
    temperature: 0,
    vibration_std_dev: 0,
    control: 0
  });
  const [tempHistory, setTempHistory] = useState([]);
  const [vibrationHistory, setVibrationHistory] = useState([]);
  const [hourlyTempData, setHourlyTempData] = useState(generateHourlyData(30, 0.1));
  const [hourlyVibrationData, setHourlyVibrationData] = useState(generateHourlyData(0.2, 0.5));
  const [lastAlertTime, setLastAlertTime] = useState({ temp: null, vibration: null });
  const [alertSent, setAlertSent] = useState({ temp: false, vibration: false });
  const { showAlert } = useAlert();

  const spare = sampleSpares.find(s => s.id === spareId) || sampleSpares[0];
  const machineName = `CNC Lathe Machine #${id}`;

  // Initialize EmailJS
  useEffect(() => {
    emailjs.init('vZS3B-Kmva3uiMkqZ');
  }, []);

  // Firebase realtime data listener
  useEffect(() => {
    const machineRef = ref(db, 'machine');
    
    const unsubscribe = onValue(machineRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setFirebaseData(data);
        
        // Update history (keep last 20 readings)
        setTempHistory(prev => {
          const newHistory = [...prev, { 
            time: new Date().toLocaleTimeString(), 
            value: data.temperature 
          }];
          return newHistory.slice(-20);
        });
        
        setVibrationHistory(prev => {
          const newHistory = [...prev, { 
            time: new Date().toLocaleTimeString(), 
            value: data.vibration_std_dev 
          }];
          return newHistory.slice(-20);
        });

        // Temperature alert and control logic
        if (data.temperature > spare.tempThreshold) {
          const now = new Date();
          
          // Set control to 0 if threshold exceeded
          if (data.control !== 0) {
            set(ref(db, 'machine/control'), 0);
          }
          
          // Send alert only once per threshold breach
          if (!alertSent.temp) {
            const severity = data.temperature > spare.tempThreshold * 1.2 ? "error" : "warning";
            const message = `Temperature (${data.temperature}°C) exceeded threshold (${spare.tempThreshold}°C). Machine control set to 0.`;
            
            showAlert(
              severity,
              `${spare.name} Alert - ${machineName}`,
              message
            );
            
            sendAlertEmail(
              spare.name,
              'Temperature',
              data.temperature,
              spare.tempThreshold,
              '°C'
            );
            
            setAlertSent(prev => ({ ...prev, temp: true }));
            setLastAlertTime(prev => ({ ...prev, temp: now }));
          }
        } else {
          // Reset alert sent flag when temperature is back to normal
          if (alertSent.temp) {
            setAlertSent(prev => ({ ...prev, temp: false }));
          }
        }
        
        // Vibration alert and control logic
        if (data.vibration_std_dev > spare.vibrationThreshold) {
          const now = new Date();
          
          // Set control to 0 if threshold exceeded
          if (data.control !== 0) {
            set(ref(db, 'machine/control'), 0);
          }
          
          // Send alert only once per threshold breach
          if (!alertSent.vibration) {
            const severity = data.vibration_std_dev > spare.vibrationThreshold * 1.2 ? "error" : "warning";
            const message = `Vibration (${data.vibration_std_dev.toFixed(3)} mm/s) exceeded threshold (${spare.vibrationThreshold} mm/s). Machine control set to 0.`;
            
            showAlert(
              severity,
              `${spare.name} Alert - ${machineName}`,
              message
            );
            
            sendAlertEmail(
              spare.name,
              'Vibration',
              data.vibration_std_dev,
              spare.vibrationThreshold,
              'mm/s'
            );
            
            setAlertSent(prev => ({ ...prev, vibration: true }));
            setLastAlertTime(prev => ({ ...prev, vibration: now }));
          }
        } else {
          // Reset alert sent flag when vibration is back to normal
          if (alertSent.vibration) {
            setAlertSent(prev => ({ ...prev, vibration: false }));
          }
        }
      }
    });

    return () => unsubscribe();
  }, [spare, alertSent, showAlert, id]);

  // Email alert function matching your template
  const sendAlertEmail = (spareName, metric, currentValue, threshold, unit) => {
    const severity = currentValue > threshold * 1.2 ? "CRITICAL" : "WARNING";
    
    const templateParams = {
      to_email: "prasad.rangaraj@gmail.com",
      from_name: "Machine Monitoring System",
      reply_to: "prasad.ec23@bitsathy.ac.in",
      subject: `Alert from ${machineName} in ${spareName}`,
      machine_name: machineName,
      spare_part: spareName,
      alert_message: `${metric} level (${currentValue}${unit}) has exceeded threshold (${threshold}${unit}). Machine control has been set to 0.`,
      time: new Date().toLocaleString(),
      severity: severity,
      recommended_action: metric === 'Temperature' 
        ? '1. Reduce machine load\n2. Check cooling system\n3. Inspect for blockages'
        : '1. Check alignment\n2. Inspect bearings\n3. Verify mounting bolts'
    };

    emailjs.send(
      'service_xb4lpwo',
      'template_wudy8r7', 
      templateParams
    ).then(
      () => {
        console.log(`${severity} ${metric} alert for ${spareName} sent`);
      },
      (error) => {
        console.error(`Failed to send ${metric} alert email.`);
      }
    );
  };

  // Update hourly data every hour
  useEffect(() => {
    const now = new Date();
    if (now.getMinutes() === 0) {
      setHourlyTempData(generateHourlyData(firebaseData.temperature, 0.1));
      setHourlyVibrationData(generateHourlyData(firebaseData.vibration_std_dev, 0.5));
    }
  }, [firebaseData]);

  const refreshData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  const formatChartData = (history, threshold, label, backgroundColor, borderColor) => {
    return {
      labels: history.map(entry => entry.time.split(':').slice(0, 2).join(':')),
      datasets: [
        {
          label: label,
          data: history.map(entry => entry.value),
          borderColor: borderColor,
          backgroundColor: backgroundColor,
          tension: 0.4,
          fill: false,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderWidth: 2,
        },
        {
          label: 'Threshold',
          data: Array(history.length).fill(threshold),
          borderColor: 'red',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          borderWidth: 1,
          pointRadius: 0,
        }
      ]
    };
  };

  const formatAreaChartData = (hourlyData, threshold, label, backgroundColor, borderColor) => {
    return {
      labels: hourlyData.map(entry => `${entry.hour}:00`),
      datasets: [
        {
          label: label,
          data: hourlyData.map(entry => entry.value),
          borderColor: borderColor,
          backgroundColor: backgroundColor,
          tension: 0.4,
          fill: true,
          pointRadius: 2,
          pointHoverRadius: 5,
          borderWidth: 2,
        },
        {
          label: 'Threshold',
          data: Array(hourlyData.length).fill(threshold),
          borderColor: 'red',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          borderWidth: 1,
          pointRadius: 0,
        }
      ]
    };
  };

  if (!spare) return <div>Spare not found</div>;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Box component="header" sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ py: 6, px: 2, maxWidth: 'lg', mx: 'auto' }}>
          <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
            <div>
              <Box display="flex" alignItems="center" gap={1}>
                <Button
                  component={Link}
                  to={`/machine/${id}`}
                  startIcon={<ChevronLeftIcon />}
                  sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
                >
                  Back to Machine
                </Button>
              </Box>
              <Typography variant="h4" sx={{ mt: 2 }}>
                {spare.name} Details
              </Typography>
            </div>
            <Button 
              size="small" 
              variant="text" 
              onClick={refreshData}
              disabled={isRefreshing}
              startIcon={<RefreshIcon className={isRefreshing ? 'animate-spin' : ''} />}
            >
              Refresh
            </Button>
          </Box>
        </Box>
      </Box>

      <Box component="main" sx={{ py: 6, px: 2, maxWidth: 'lg', mx: 'auto', '& > * + *': { mt: 8 } }}>
        {/* Status Cards */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <StatusCard 
              title="Temperature"
              icon={
                firebaseData.temperature > spare.tempThreshold ? (
                  <AlertCircleIcon color="error" fontSize="small" />
                ) : (
                  <ThermometerIcon fontSize="small" />
                )
              }
              currentValue={`${firebaseData.temperature}°C`}
              threshold={spare.tempThreshold}
              unit="°C"
              progressValue={(firebaseData.temperature / spare.tempThreshold) * 100}
              progressColor="warning"
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <StatusCard 
              title="Vibration"
              icon={
                firebaseData.vibration_std_dev > spare.vibrationThreshold ? (
                  <AlertCircleIcon color="error" fontSize="small" />
                ) : (
                  <ActivityIcon fontSize="small" />
                )
              }
              currentValue={`${firebaseData.vibration_std_dev.toFixed(3)} mm/s`}
              threshold={spare.vibrationThreshold}
              unit="mm/s"
              progressValue={(firebaseData.vibration_std_dev / spare.vibrationThreshold) * 100}
              progressColor="secondary"
            />
          </Grid>
        </Grid>

        {/* Real-time Charts */}
        <Box sx={{ '& > * + *': { mt: 6 } }}>
          <ChartCard 
            title="Temperature Trend (Last 20 Readings)"
            chartData={formatChartData(
              tempHistory, 
              spare.tempThreshold,
              'Temperature',
              'rgba(99, 102, 241, 0.2)',
              'rgba(99, 102, 241, 1)'
            )}
            yAxisLabel="°C"
          />
          
          <ChartCard 
            title="Vibration Trend (Last 20 Readings)"
            chartData={formatChartData(
              vibrationHistory, 
              spare.vibrationThreshold,
              'Vibration',
              'rgba(236, 72, 153, 0.2)',
              'rgba(236, 72, 153, 1)'
            )}
            yAxisLabel="mm/s"
          />
        </Box>

        {/* Hourly Detailed Charts */}
        <Box sx={{ '& > * + *': { mt: 6 } }}>
          <Card>
            <CardHeader
              title={
                <Typography variant="h6">
                  Temperature - Hourly Details (Last 24 Hours)
                </Typography>
              }
            />
            <CardContent sx={{ height: 300 }}>
              <Line 
                data={formatAreaChartData(
                  hourlyTempData,
                  spare.tempThreshold,
                  'Temperature',
                  'rgba(99, 102, 241, 0.2)',
                  'rgba(99, 102, 241, 1)'
                )}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      grid: {
                        color: 'rgba(0, 0, 0, 0.1)',
                      },
                    },
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: '°C',
                      },
                      grid: {
                        color: 'rgba(0, 0, 0, 0.1)',
                      },
                    },
                  },
                  plugins: {
                    tooltip: {
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      titleColor: 'rgba(0, 0, 0, 0.87)',
                      bodyColor: 'rgba(0, 0, 0, 0.87)',
                      borderColor: 'rgba(0, 0, 0, 0.1)',
                      borderWidth: 1,
                      padding: 12,
                      callbacks: {
                        label: function(context) {
                          return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} °C`;
                        }
                      }
                    },
                    legend: {
                      position: 'top',
                    },
                  },
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title={
                <Typography variant="h6">
                  Vibration - Hourly Details (Last 24 Hours)
                </Typography>
              }
            />
            <CardContent sx={{ height: 300 }}>
              <Line 
                data={formatAreaChartData(
                  hourlyVibrationData,
                  spare.vibrationThreshold,
                  'Vibration',
                  'rgba(236, 72, 153, 0.2)',
                  'rgba(236, 72, 153, 1)'
                )}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      grid: {
                        color: 'rgba(0, 0, 0, 0.1)',
                      },
                    },
                    y: {
                      beginAtZero: true,
                      max: 0.15, // Adjusted for the new threshold
                      ticks: {
                        stepSize: 0.02,
                        callback: function(value) {
                          return value.toFixed(2);
                        }
                      },
                      title: {
                        display: true,
                        text: 'mm/s',
                      },
                      grid: {
                        color: 'rgba(0, 0, 0, 0.1)',
                      },
                    },
                  },
                  plugins: {
                    tooltip: {
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      titleColor: 'rgba(0, 0, 0, 0.87)',
                      bodyColor: 'rgba(0, 0, 0, 0.87)',
                      borderColor: 'rgba(0, 0, 0, 0.1)',
                      borderWidth: 1,
                      padding: 12,
                      callbacks: {
                        label: function(context) {
                          return `${context.dataset.label}: ${context.parsed.y.toFixed(3)} mm/s`;
                        }
                      }
                    },
                    legend: {
                      position: 'top',
                    },
                  },
                }}
              />
            </CardContent>
          </Card>
        </Box>

        {/* Statistics */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <StatisticsCard 
              title="Temperature Statistics"
              items={[
                { label: "Current", value: `${firebaseData.temperature}°C` },
                { label: "Average (24h)", value: `${(hourlyTempData.reduce((sum, d) => sum + d.value, 0) / hourlyTempData.length).toFixed(2)}°C` },
                { label: "Max (24h)", value: `${Math.max(...hourlyTempData.map(d => d.value)).toFixed(2)}°C` },
                { label: "Threshold", value: `${spare.tempThreshold}°C` }
              ]}
            />
          </Grid>
          
          <Grid item xs={12} md={4}>
            <StatisticsCard 
              title="Vibration Statistics"
              items={[
                { label: "Current", value: `${firebaseData.vibration_std_dev.toFixed(3)} mm/s` },
                { label: "Average (24h)", value: `${(hourlyVibrationData.reduce((sum, d) => sum + d.value, 0) / hourlyVibrationData.length).toFixed(3)} mm/s` },
                { label: "Max (24h)", value: `${Math.max(...hourlyVibrationData.map(d => d.value)).toFixed(3)} mm/s` },
                { label: "Threshold", value: `${spare.vibrationThreshold} mm/s` }
              ]}
            />
          </Grid>
          
          <Grid item xs={12} md={4}>
            <StatisticsCard 
              title="Maintenance Info"
              items={[
                { label: "Last Replacement", value: spare.lastReplacement },
                { label: "Usage", value: spare.usage },
                { label: "Remaining Life", value: `${spare.remainingPercent}%` }
              ]}
            />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

// Status Card Component
const StatusCard = ({ title, icon, currentValue, threshold, unit, progressValue, progressColor }) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader
      title={
        <Box display="flex" alignItems="center" gap={1}>
          {icon}
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
            Updated: {new Date().toLocaleTimeString()}
          </Typography>
        </Box>
      }
      sx={{ pb: 1 }}
    />
    <CardContent>
      <Box display="flex" alignItems="flex-end" gap={3}>
        <Typography variant="h4" fontWeight="bold">
          {currentValue}
        </Typography>
        <Box flexGrow={1}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="caption" color="text.secondary">
              Threshold
            </Typography>
            <Typography variant="caption" fontWeight="medium">
              {threshold}{unit}
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={progressValue} 
            color={progressColor}
            sx={{
              height: 8,
              borderRadius: 4,
              '& .MuiLinearProgress-bar': {
                borderRadius: 4,
              }
            }}
          />
          <Box display="flex" justifyContent="space-between" mt={1}>
            <Typography variant="caption" color="text.secondary">
              0{unit}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {threshold}{unit}
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

// Chart Card Component
const ChartCard = ({ title, chartData, yAxisLabel }) => {
  return (
    <Card>
      <CardHeader
        title={
          <Typography variant="h6">
            {title}
          </Typography>
        }
      />
      <CardContent sx={{ height: 300 }}>
        <Line 
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                grid: {
                  color: 'rgba(0, 0, 0, 0.1)',
                },
              },
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: yAxisLabel,
                },
                grid: {
                  color: 'rgba(0, 0, 0, 0.1)',
                },
              },
            },
            plugins: {
              tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                titleColor: 'rgba(0, 0, 0, 0.87)',
                bodyColor: 'rgba(0, 0, 0, 0.87)',
                borderColor: 'rgba(0, 0, 0, 0.1)',
                borderWidth: 1,
                padding: 12,
              },
              legend: {
                position: 'top',
              },
            },
          }}
        />
      </CardContent>
    </Card>
  );
};

// Statistics Card Component
const StatisticsCard = ({ title, items }) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader
      title={
        <Typography variant="body1">
          {title}
        </Typography>
      }
    />
    <CardContent>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map((item, index) => (
          <Box key={index} display="flex" justifyContent="space-between">
            <Typography variant="body2" color="text.secondary">
              {item.label}
            </Typography>
            <Typography variant="body2" fontWeight="medium">
              {item.value}
            </Typography>
          </Box>
        ))}
      </Box>
    </CardContent>
  </Card>
);

export default SpareDetails;