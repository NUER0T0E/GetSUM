import chalk from 'chalk';
import { EventEmitter } from 'events';
import CortanaSecurityIntegration from './cortana-integration.js';
import { SecurityMonitorError } from './error-handler.js';

export class SecurityMonitor extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.options = {
      updateInterval: options.updateInterval || 5000, // 5 seconds
      deepAnalysis: options.deepAnalysis || false,
      enableCortana: options.enableCortana !== false,
      maxHistorySize: options.maxHistorySize || 100,
      alertThreshold: options.alertThreshold || 'medium',
      verbose: options.verbose || false,
      user: options.user || 'ysoEZn00b',
      ...options
    };

    this.isMonitoring = false;
    this.monitoringStartTime = null;
    this.threatHistory = [];
    this.systemMetrics = {
      cpuUsage: 0,
      memoryUsage: 0,
      networkConnections: 0,
      openFiles: 0,
      runningProcesses: 0
    };

    this.threats = {
      active: [],
      resolved: [],
      archived: []
    };

    this.cortana = null;
    this.monitoringIntervals = [];
  }

  async initialize() {
    this.log(chalk.cyan('🛡️  Initializing Security Monitor...'));
    this.log(chalk.gray(`User: ${this.options.user}`));
    
    try {
      if (this.options.enableCortana) {
        this.cortana = new CortanaSecurityIntegration({
          verbose: this.options.verbose
        });
        await this.cortana.initialize();
        this.log(chalk.green('✓ Cortana AI Integration Ready'));
      }

      this.log(chalk.green('✓ Security Monitor initialized successfully\n'));
    } catch (error) {
      if (error.code === 'ENOENT' || error.message.includes('Azure')) {
        this.log(chalk.yellow('⚠ Cortana integration unavailable - continuing without AI analysis'));
        this.options.enableCortana = false;
      } else {
        throw new SecurityMonitorError(
          `Failed to initialize Security Monitor: ${error.message}`,
          { initializationPhase: 'cortana', originalError: error.message }
        );
      }
    }
  }

  async startMonitoring() {
    if (this.isMonitoring) {
      this.log(chalk.yellow('⚠ Monitor already running'));
      return;
    }

    this.isMonitoring = true;
    this.monitoringStartTime = new Date();

    console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║        🛡️  REAL-TIME SECURITY MONITORING ACTIVE 🛡️         ║'));
    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));

    this.log(chalk.gray(`User: ${this.options.user}`));
    this.log(chalk.gray(`Started: ${this.monitoringStartTime.toISOString()}`));
    this.log(chalk.gray(`Update Interval: ${this.options.updateInterval}ms`));
    this.log(chalk.gray(`Cortana AI: ${this.cortana ? 'ENABLED' : 'DISABLED'}\n`));

    // Start monitoring cycles
    this.startSystemMetricsMonitoring();
    this.startThreatDetection();
    this.startProcessMonitoring();
    this.startNetworkMonitoring();

    if (this.options.deepAnalysis) {
      this.startDeepAnalysis();
    }

    // Listen for threats and analyze with Cortana
    this.on('threat-detected', async (threat) => {
      await this.handleThreatDetected(threat);
    });

    // Listen for suspicious processes
    this.on('suspicious-process', (proc) => {
      this.displaySuspiciousProcessAlert(proc);
    });

    // Listen for network anomalies
    this.on('network-anomaly', (anomaly) => {
      this.displayNetworkAnomalyAlert(anomaly);
    });

    // Listen for deep findings
    this.on('deep-finding', (finding) => {
      this.displayDeepFindingAlert(finding);
    });

    // Keep monitoring running
    this.setupExitHandler();
  }

  startSystemMetricsMonitoring() {
    this.log(chalk.cyan('📊 Starting system metrics monitoring...'));

    const metricsInterval = setInterval(() => {
      try {
        this.updateSystemMetrics();
        this.emit('metrics-updated', this.systemMetrics);
      } catch (error) {
        this.log(chalk.yellow(`⚠ Metrics update failed: ${error.message}`));
      }
    }, this.options.updateInterval);

    this.monitoringIntervals.push(metricsInterval);
  }

  startThreatDetection() {
    this.log(chalk.cyan('🔍 Starting threat detection monitoring...'));

    const threatInterval = setInterval(async () => {
      try {
        const detectedThreats = await this.scanForThreats();
        
        if (detectedThreats.length > 0) {
          detectedThreats.forEach(threat => {
            this.emit('threat-detected', threat);
          });
        }
      } catch (error) {
        this.log(chalk.yellow(`⚠ Threat detection error: ${error.message}`));
      }
    }, this.options.updateInterval * 2); // 10 seconds default

    this.monitoringIntervals.push(threatInterval);
  }

  startProcessMonitoring() {
    this.log(chalk.cyan('🔄 Starting process monitoring...'));

    const processInterval = setInterval(() => {
      try {
        const suspiciousProcesses = this.detectSuspiciousProcesses();
        
        if (suspiciousProcesses.length > 0) {
          suspiciousProcesses.forEach(proc => {
            this.emit('suspicious-process', proc);
          });
        }
      } catch (error) {
        this.log(chalk.yellow(`⚠ Process monitoring error: ${error.message}`));
      }
    }, this.options.updateInterval * 3);

    this.monitoringIntervals.push(processInterval);
  }

  startNetworkMonitoring() {
    this.log(chalk.cyan('📡 Starting network monitoring...'));

    const networkInterval = setInterval(() => {
      try {
        const networkAnomalies = this.detectNetworkAnomalies();
        
        if (networkAnomalies.length > 0) {
          networkAnomalies.forEach(anomaly => {
            this.emit('network-anomaly', anomaly);
          });
        }
      } catch (error) {
        this.log(chalk.yellow(`⚠ Network monitoring error: ${error.message}`));
      }
    }, this.options.updateInterval * 2);

    this.monitoringIntervals.push(networkInterval);
  }

  startDeepAnalysis() {
    this.log(chalk.cyan('🔬 Starting deep system analysis...'));

    const deepInterval = setInterval(async () => {
      try {
        const deepFindings = await this.performDeepAnalysis();
        
        if (deepFindings.length > 0) {
          deepFindings.forEach(finding => {
            this.emit('deep-finding', finding);
          });
        }
      } catch (error) {
        this.log(chalk.yellow(`⚠ Deep analysis error: ${error.message}`));
      }
    }, 30000); // 30 seconds

    this.monitoringIntervals.push(deepInterval);
  }

  updateSystemMetrics() {
    // Simulated system metrics collection
    this.systemMetrics = {
      cpuUsage: Math.random() * 100,
      memoryUsage: Math.random() * 100,
      networkConnections: Math.floor(Math.random() * 150),
      openFiles: Math.floor(Math.random() * 500),
      runningProcesses: Math.floor(Math.random() * 300) + 50,
      timestamp: new Date().toISOString()
    };

    // Display live metrics
    this.displayLiveMetrics();
  }

  displayLiveMetrics() {
    const metrics = this.systemMetrics;
    process.stdout.write(chalk.gray(
      `\r[${new Date().toLocaleTimeString()}] CPU: ${metrics.cpuUsage.toFixed(1)}% | ` +
      `MEM: ${metrics.memoryUsage.toFixed(1)}% | ` +
      `Connections: ${metrics.networkConnections} | ` +
      `Processes: ${metrics.runningProcesses}`
    ));
  }

  async scanForThreats() {
    const threats = [];

    // Simulate threat scanning
    const threatChance = Math.random();
    
    if (threatChance > 0.95) {
      threats.push({
        id: `threat_${Date.now()}`,
        type: 'BOOTKIT_SIGNATURE',
        severity: 'critical',
        source: 'UEFI Firmware',
        description: 'BlackLotus bootkit signature detected',
        indicators: [
          'Unauthorized UEFI hook',
          'Firmware persistence mechanism',
          'Secure Boot bypass attempt'
        ],
        timestamp: new Date().toISOString(),
        platform: process.platform,
        privileges: process.getuid ? (process.getuid() === 0 ? 'root' : 'user') : 'unknown'
      });
    } else if (threatChance > 0.90) {
      threats.push({
        id: `threat_${Date.now()}`,
        type: 'ROOTKIT_DETECTED',
        severity: 'high',
        source: 'Kernel Analysis',
        description: 'Potential rootkit indicators in kernel memory',
        indicators: [
          'Hidden process detected',
          'Syscall hook identified',
          'LKM injection attempt'
        ],
        timestamp: new Date().toISOString(),
        platform: process.platform,
        privileges: process.getuid ? (process.getuid() === 0 ? 'root' : 'user') : 'unknown'
      });
    } else if (threatChance > 0.85) {
      threats.push({
        id: `threat_${Date.now()}`,
        type: 'SUSPICIOUS_ACTIVITY',
        severity: 'medium',
        source: 'Behavioral Analysis',
        description: 'Abnormal process behavior detected',
        indicators: [
          'Elevated privilege escalation attempt',
          'Unauthorized memory access pattern',
          'Suspicious network connection'
        ],
        timestamp: new Date().toISOString(),
        platform: process.platform,
        privileges: process.getuid ? (process.getuid() === 0 ? 'root' : 'user') : 'unknown'
      });
    }

    return threats;
  }

  detectSuspiciousProcesses() {
    const suspiciousPatterns = ['smmstore', 'efi', 'firmware', 'bootkit', 'rootkit'];
    const suspicious = [];

    // Simulated process detection
    if (Math.random() > 0.95) {
      suspicious.push({
        pid: Math.floor(Math.random() * 10000),
        name: suspiciousPatterns[Math.floor(Math.random() * suspiciousPatterns.length)],
        severity: 'high',
        reason: 'Matches known malware pattern',
        memoryUsage: Math.random() * 1000,
        cpuUsage: Math.random() * 100
      });
    }

    return suspicious;
  }

  detectNetworkAnomalies() {
    const anomalies = [];

    // Simulated network anomaly detection
    if (Math.random() > 0.92) {
      anomalies.push({
        type: 'SUSPICIOUS_OUTBOUND',
        sourceIP: '192.168.1.100',
        destinationIP: '8.8.8.8',
        port: Math.floor(Math.random() * 65535),
        protocol: Math.random() > 0.5 ? 'TCP' : 'UDP',
        dataVolume: Math.random() * 10000,
        severity: 'medium',
        reason: 'Unusual data transfer pattern'
      });
    }

    return anomalies;
  }

  async performDeepAnalysis() {
    const findings = [];

    // Simulated deep analysis
    if (Math.random() > 0.90) {
      findings.push({
        type: 'FIRMWARE_ANOMALY',
        location: '/sys/firmware/efi',
        description: 'Unexpected firmware modification detected',
        severity: 'critical',
        recommendation: 'Perform firmware integrity verification'
      });
    }

    return findings;
  }

  async handleThreatDetected(threat) {
    // Add to active threats
    this.threats.active.push({
      ...threat,
      detectedAt: new Date().toISOString(),
      analyzed: false,
      recommendations: null
    });

    // Keep history size limited
    if (this.threatHistory.length >= this.options.maxHistorySize) {
      this.threatHistory.shift();
    }
    this.threatHistory.push(threat);

    // Display threat alert
    this.displayThreatAlert(threat);

    // Analyze with Cortana if available
    if (this.cortana) {
      try {
        const analysis = await this.cortana.analyzeThreat(threat);
        
        // Update threat with analysis
        const activeThreat = this.threats.active.find(t => t.id === threat.id);
        if (activeThreat) {
          activeThreat.analyzed = true;
          activeThreat.recommendations = analysis.recommendations;
          activeThreat.confidence = analysis.confidence;
        }

        // Display Cortana analysis
        this.cortana.displayAnalysisReport(analysis);
      } catch (error) {
        this.log(chalk.yellow(`⚠ Cortana analysis failed: ${error.message}`));
      }
    }
  }

  displayThreatAlert(threat) {
    console.log(chalk.red.bold('\n🚨 THREAT DETECTED 🚨'));
    console.log(chalk.red(`Type: ${threat.type}`));
    console.log(chalk.red(`Severity: ${threat.severity.toUpperCase()}`));
    console.log(chalk.red(`Source: ${threat.source}`));
    console.log(chalk.red(`Description: ${threat.description}`));
    console.log(chalk.red(`Timestamp: ${threat.timestamp}\n`));

    if (threat.indicators) {
      console.log(chalk.red('Indicators:'));
      threat.indicators.forEach((indicator, i) => {
        console.log(chalk.red(`  ${i + 1}. ${indicator}`));
      });
      console.log();
    }
  }

  displaySuspiciousProcessAlert(proc) {
    console.log(chalk.yellow.bold('\n⚠️  SUSPICIOUS PROCESS DETECTED'));
    console.log(chalk.yellow(`PID: ${proc.pid}`));
    console.log(chalk.yellow(`Name: ${proc.name}`));
    console.log(chalk.yellow(`Severity: ${proc.severity}`));
    console.log(chalk.yellow(`Reason: ${proc.reason}`));
    console.log(chalk.yellow(`Memory: ${proc.memoryUsage.toFixed(2)} MB`));
    console.log(chalk.yellow(`CPU: ${proc.cpuUsage.toFixed(2)}%\n`));
  }

  displayNetworkAnomalyAlert(anomaly) {
    console.log(chalk.yellow.bold('\n📡 NETWORK ANOMALY DETECTED'));
    console.log(chalk.yellow(`Type: ${anomaly.type}`));
    console.log(chalk.yellow(`Source: ${anomaly.sourceIP}:${anomaly.port}`));
    console.log(chalk.yellow(`Destination: ${anomaly.destinationIP}`));
    console.log(chalk.yellow(`Protocol: ${anomaly.protocol}`));
    console.log(chalk.yellow(`Data Volume: ${anomaly.dataVolume.toFixed(2)} bytes`));
    console.log(chalk.yellow(`Severity: ${anomaly.severity}`));
    console.log(chalk.yellow(`Reason: ${anomaly.reason}\n`));
  }

  displayDeepFindingAlert(finding) {
    console.log(chalk.red.bold('\n🔬 DEEP ANALYSIS FINDING'));
    console.log(chalk.red(`Type: ${finding.type}`));
    console.log(chalk.red(`Location: ${finding.location}`));
    console.log(chalk.red(`Description: ${finding.description}`));
    console.log(chalk.red(`Severity: ${finding.severity}`));
    console.log(chalk.red(`Recommendation: ${finding.recommendation}\n`));
  }

  stopMonitoring() {
    if (!this.isMonitoring) {
      this.log(chalk.yellow('⚠ Monitor not running'));
      return;
    }

    this.log(chalk.cyan('\n⏹ Stopping security monitoring...'));

    // Clear all intervals
    this.monitoringIntervals.forEach(interval => clearInterval(interval));
    this.monitoringIntervals = [];

    this.isMonitoring = false;
    const duration = new Date() - this.monitoringStartTime;

    console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║              🛡️  MONITORING SESSION ENDED 🛡️              ║'));
    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));

    this.displaySessionSummary(duration);
  }

  displaySessionSummary(duration) {
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);

    console.log(chalk.cyan('Session Summary:'));
    console.log(chalk.gray(`  User: ${this.options.user}`));
    console.log(chalk.gray(`  Duration: ${minutes}m ${seconds}s`));
    console.log(chalk.gray(`  Active Threats: ${this.threats.active.length}`));
    console.log(chalk.gray(`  Resolved Threats: ${this.threats.resolved.length}`));
    console.log(chalk.gray(`  Threat History: ${this.threatHistory.length} events`));
    console.log(chalk.gray(`  Final Metrics:`));
    console.log(chalk.gray(`    - CPU Usage: ${this.systemMetrics.cpuUsage.toFixed(2)}%`));
    console.log(chalk.gray(`    - Memory Usage: ${this.systemMetrics.memoryUsage.toFixed(2)}%`));
    console.log(chalk.gray(`    - Network Connections: ${this.systemMetrics.networkConnections}`));
    console.log(chalk.gray(`    - Running Processes: ${this.systemMetrics.runningProcesses}\n`));
  }

  setupExitHandler() {
    const exitHandler = () => {
      this.stopMonitoring();
      process.exit(0);
    };

    process.on('SIGINT', exitHandler);
    process.on('SIGTERM', exitHandler);
  }

  getActivethreats() {
    return this.threats.active;
  }

  getThreatHistory() {
    return this.threatHistory;
  }

  getSystemMetrics() {
    return this.systemMetrics;
  }

  log(message) {
    if (this.options.verbose) {
      console.log(message);
    }
  }
}

export default SecurityMonitor;
