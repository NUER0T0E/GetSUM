import chalk from 'chalk';
import { EventEmitter } from 'events';
import { NetworkVisualizerError } from './error-handler.js';

export class NetworkVisualizer extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.options = {
      updateInterval: options.updateInterval || 1000,
      width: options.width || 80,
      height: options.height || 24,
      maxDataPoints: options.maxDataPoints || 100,
      verbose: options.verbose || false,
      targetIP: options.targetIP || null,
      showRegions: options.showRegions !== false,
      ...options
    };

    this.isRendering = false;
    this.networkData = {
      inbound: [],
      outbound: [],
      connections: [],
      bandwidth: {
        current: 0,
        average: 0,
        peak: 0
      }
    };

    this.regions = [
      { name: 'US-East', latency: 15, packets: 0, status: 'online' },
      { name: 'US-West', latency: 45, packets: 0, status: 'online' },
      { name: 'EU-Central', latency: 85, packets: 0, status: 'online' },
      { name: 'APAC', latency: 120, packets: 0, status: 'online' },
      { name: 'SA-South', latency: 95, packets: 0, status: 'online' }
    ];

    this.flowHistory = [];
    this.renderInterval = null;
  }

  async initialize() {
    this.log(chalk.cyan('🔧 Initializing Network Visualizer...'));
    
    try {
      this.validateTerminalSize();
      this.log(chalk.green('✓ Network Visualizer initialized'));
      this.log(chalk.gray(`Terminal Size: ${this.options.width}x${this.options.height}`));
      this.log(chalk.gray(`Update Interval: ${this.options.updateInterval}ms\n`));
    } catch (error) {
      throw new NetworkVisualizerError(
        `Failed to initialize Network Visualizer: ${error.message}`,
        { terminalWidth: this.options.width, terminalHeight: this.options.height }
      );
    }
  }

  validateTerminalSize() {
    if (this.options.width < 60 || this.options.height < 20) {
      throw new Error('Terminal too small. Minimum 60x20 required');
    }
  }

  render() {
    if (this.isRendering) {
      this.log(chalk.yellow('⚠ Visualizer already rendering'));
      return;
    }

    this.isRendering = true;
    
    console.clear();
    console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║     📡 NETWORK FLOW VISUALIZATION & BANDWIDTH MONITOR 📡    ║'));
    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));

    this.renderInterval = setInterval(() => {
      this.updateNetworkData();
      this.displayVisualization();
    }, this.options.updateInterval);

    this.setupExitHandler();
  }

  updateNetworkData() {
    try {
      // Simulate network data collection
      const currentBandwidth = Math.random() * 1000; // Mbps
      const currentConnections = Math.floor(Math.random() * 50) + 10;

      // Update bandwidth data
      this.networkData.inbound.push(Math.random() * 500);
      this.networkData.outbound.push(Math.random() * 500);

      if (this.networkData.inbound.length > this.options.maxDataPoints) {
        this.networkData.inbound.shift();
        this.networkData.outbound.shift();
      }

      // Update bandwidth metrics
      this.networkData.bandwidth.current = currentBandwidth;
      this.networkData.bandwidth.average = 
        this.networkData.inbound.reduce((a, b) => a + b, 0) / this.networkData.inbound.length;
      this.networkData.bandwidth.peak = Math.max(...this.networkData.inbound, ...this.networkData.outbound);

      // Update connections
      this.networkData.connections = Array.from({ length: currentConnections }, (_, i) => ({
        id: i,
        sourceIP: this.generateIP(),
        destIP: this.generateIP(),
        protocol: Math.random() > 0.5 ? 'TCP' : 'UDP',
        dataRate: Math.random() * 100,
        status: Math.random() > 0.1 ? 'established' : 'closing'
      }));

      // Update regional data
      this.updateRegionalData();

      this.emit('network-updated', this.networkData);
    } catch (error) {
      this.log(chalk.yellow(`⚠ Network update failed: ${error.message}`));
    }
  }

  updateRegionalData() {
    this.regions.forEach(region => {
      region.packets = Math.floor(Math.random() * 1000);
      region.latency = region.latency + (Math.random() - 0.5) * 10;
      region.status = Math.random() > 0.05 ? 'online' : 'degraded';
    });
  }

  displayVisualization() {
    console.clear();
    console.log(chalk.cyan.bold('╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║     📡 NETWORK FLOW VISUALIZATION & BANDWIDTH MONITOR 📡    ║'));
    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));

    // Display bandwidth chart
    this.displayBandwidthChart();

    // Display flow indicators
    this.displayFlowIndicators();

    // Display active connections
    this.displayActiveConnections();

    // Display regional status
    if (this.options.showRegions) {
      this.displayRegionalStatus();
    }

    // Display current metrics
    this.displayCurrentMetrics();
  }

  displayBandwidthChart() {
    console.log(chalk.bold('Bandwidth Usage (Mbps):\n'));

    const inbound = this.networkData.inbound;
    const outbound = this.networkData.outbound;

    if (inbound.length === 0) {
      console.log(chalk.gray('  [No data yet...]\n'));
      return;
    }

    // Normalize values for display
    const maxBandwidth = Math.max(...inbound, ...outbound) || 100;
    const chartHeight = 8;
    const chartWidth = 60;

    // Draw inbound chart
    console.log(chalk.green('  Inbound ↓'));
    for (let y = chartHeight; y > 0; y--) {
      let line = '  │';
      for (let x = 0; x < chartWidth; x++) {
        const index = Math.floor((x / chartWidth) * inbound.length);
        const value = inbound[index] || 0;
        const normalized = Math.ceil((value / maxBandwidth) * chartHeight);
        line += normalized >= y ? '█' : ' ';
      }
      line += '│';
      console.log(chalk.green(line));
    }
    console.log(chalk.green('  └' + '─'.repeat(chartWidth) + '┘'));
    console.log();

    // Draw outbound chart
    console.log(chalk.yellow('  Outbound ↑'));
    for (let y = chartHeight; y > 0; y--) {
      let line = '  │';
      for (let x = 0; x < chartWidth; x++) {
        const index = Math.floor((x / chartWidth) * outbound.length);
        const value = outbound[index] || 0;
        const normalized = Math.ceil((value / maxBandwidth) * chartHeight);
        line += normalized >= y ? '█' : ' ';
      }
      line += '│';
      console.log(chalk.yellow(line));
    }
    console.log(chalk.yellow('  └' + '─'.repeat(chartWidth) + '┘\n'));
  }

  displayFlowIndicators() {
    console.log(chalk.bold('Real-Time Network Flow:\n'));

    // Animated flow arrows
    const flowStates = ['←', '↖', '↑', '↗', '→', '↘', '↓', '↙'];
    const flowIndex = Math.floor((Date.now() / 100) % flowStates.length);

    console.log(chalk.cyan(`  Internet ${flowStates[flowIndex]} Local Network`));
    console.log(chalk.gray('  ' + Array.from({ length: 45 }, (_, i) => {
      if (Math.random() > 0.7) return '●';
      return '·';
    }).join('')));
    console.log();

    // Directional flow display
    console.log(chalk.blue('  Inbound Traffic:  ') + this.generateFlowBar(this.networkData.inbound));
    console.log(chalk.magenta('  Outbound Traffic: ') + this.generateFlowBar(this.networkData.outbound));
    console.log();
  }

  generateFlowBar(data) {
    if (data.length === 0) return chalk.gray('[No data]');

    const chars = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
    const maxVal = Math.max(...data);
    
    return data.slice(-20).map(val => {
      const index = Math.floor((val / maxVal) * (chars.length - 1));
      return chars[index];
    }).join('');
  }

  displayActiveConnections() {
    console.log(chalk.bold('Active Connections:\n'));

    const connections = this.networkData.connections.slice(0, 5);
    
    if (connections.length === 0) {
      console.log(chalk.gray('  [No active connections]\n'));
      return;
    }

    console.log(chalk.gray('  ┌────────────────────────────────────────────────────────────┐'));
    console.log(chalk.gray('  │ Source          │ Destination     │ Proto │ Rate   │ Status  │'));
    console.log(chalk.gray('  ├────────────────────────────────────────────────────────────┤'));

    connections.forEach(conn => {
      const statusColor = conn.status === 'established' ? chalk.green : chalk.yellow;
      const line = `  │ ${conn.sourceIP.padEnd(15)} │ ${conn.destIP.padEnd(15)} │ ${conn.protocol.padEnd(5)} │ ${(conn.dataRate.toFixed(1) + ' Mb/s').padEnd(6)} │ ${statusColor(conn.status.padEnd(7))} │`;
      console.log(chalk.gray(line));
    });

    console.log(chalk.gray('  └────────────────────────────────────────────────────────────┘\n'));
  }

  displayRegionalStatus() {
    console.log(chalk.bold('Regional Network Status:\n'));

    console.log(chalk.gray('  ��──────────────────────────────────────────────────────────────┐'));
    console.log(chalk.gray('  │ Region        │ Latency  │ Packets  │ Status                  │'));
    console.log(chalk.gray('  ├──────────────────────────────────────────────────────────────┤'));

    this.regions.forEach(region => {
      const statusColor = region.status === 'online' ? chalk.green : chalk.yellow;
      const statusIcon = region.status === 'online' ? '●' : '⚠';
      const latencyColor = region.latency > 100 ? chalk.yellow : chalk.green;
      
      const line = `  │ ${region.name.padEnd(13)} │ ${latencyColor((region.latency.toFixed(0) + ' ms').padEnd(8))} │ ${(region.packets.toString().padEnd(8))} │ ${statusIcon} ${statusColor(region.status.padEnd(20))} │`;
      console.log(chalk.gray(line));
    });

    console.log(chalk.gray('  └──────────────────────────────────────────────────────────────┘\n'));
  }

  displayCurrentMetrics() {
    console.log(chalk.bold('Current Metrics:\n'));

    const metrics = this.networkData.bandwidth;
    const connections = this.networkData.connections.length;

    console.log(chalk.cyan(`  Current Bandwidth: ${metrics.current.toFixed(2)} Mbps`));
    console.log(chalk.cyan(`  Average Bandwidth: ${metrics.average.toFixed(2)} Mbps`));
    console.log(chalk.cyan(`  Peak Bandwidth:    ${metrics.peak.toFixed(2)} Mbps`));
    console.log(chalk.cyan(`  Active Connections: ${connections}`));
    console.log(chalk.gray(`  Timestamp: ${new Date().toLocaleTimeString()}`));
    console.log(chalk.gray('\n  Press Ctrl+C to exit\n'));
  }

  generateIP() {
    return Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join('.');
  }

  stopVisualization() {
    if (!this.isRendering) {
      this.log(chalk.yellow('⚠ Visualizer not rendering'));
      return;
    }

    clearInterval(this.renderInterval);
    this.isRendering = false;

    console.clear();
    console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║          📡 NETWORK VISUALIZATION SESSION ENDED 📡         ║'));
    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));

    this.displaySessionStatistics();
  }

  displaySessionStatistics() {
    console.log(chalk.cyan('Session Statistics:\n'));
    
    console.log(chalk.gray(`  Total Data Points Collected: ${this.networkData.inbound.length}`));
    console.log(chalk.gray(`  Peak Bandwidth: ${this.networkData.bandwidth.peak.toFixed(2)} Mbps`));
    console.log(chalk.gray(`  Average Bandwidth: ${this.networkData.bandwidth.average.toFixed(2)} Mbps`));
    console.log(chalk.gray(`  Regions Monitored: ${this.regions.length}`));
    
    const healthyRegions = this.regions.filter(r => r.status === 'online').length;
    console.log(chalk.gray(`  Healthy Regions: ${healthyRegions}/${this.regions.length}`));
    
    console.log(chalk.gray(`\n  Session ended at: ${new Date().toISOString()}\n`));
  }

  setupExitHandler() {
    const exitHandler = () => {
      this.stopVisualization();
      process.exit(0);
    };

    process.on('SIGINT', exitHandler);
    process.on('SIGTERM', exitHandler);
  }

  getNetworkData() {
    return this.networkData;
  }

  getRegionalStatus() {
    return this.regions;
  }

  log(message) {
    if (this.options.verbose) {
      console.log(message);
    }
  }
}

export default NetworkVisualizer;
