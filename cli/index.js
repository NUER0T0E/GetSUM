#!/usr/bin/env node

import chalk from 'chalk';
import SecurityMonitor from './src/security-monitor.js';
import NetworkVisualizer from './src/network-visualizer.js';
import BootkitDetector from './src/bootkit-detector.js';
import { parseArgs } from './src/utils/cli-parser.js';

const VERSION = '1.0.0';

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    showHelp();
    process.exit(0);
  }

  if (args.version) {
    console.log(`GetSUM CLI v${VERSION}`);
    process.exit(0);
  }

  console.log(chalk.cyan.bold('\n╔════════════════════════════════════════╗'));
  console.log(chalk.cyan.bold('║   GetSUM - Security & Network Monitor   ║'));
  console.log(chalk.cyan.bold('║   UEFI Bootkit Detection & Analysis     ║'));
  console.log(chalk.cyan.bold('╚════════════════════════════════════════╝\n'));

  try {
    if (args.mode === 'bootkit' || args.mode === 'all') {
      console.log(chalk.yellow('🔍 Initializing Bootkit Detection System...'));
      const detector = new BootkitDetector();
      await detector.initialize();
      await detector.scan();
    }

    if (args.mode === 'security' || args.mode === 'all') {
      console.log(chalk.yellow('🛡️  Starting Security Monitoring...'));
      const monitor = new SecurityMonitor();
      await monitor.initialize();
      await monitor.startMonitoring();
    }

    if (args.mode === 'network' || args.mode === 'all') {
      console.log(chalk.yellow('📡 Launching Network Flow Visualization...'));
      const visualizer = new NetworkVisualizer();
      await visualizer.initialize();
      visualizer.render();
    }

  } catch (error) {
    console.error(chalk.red(`\n✗ Error: ${error.message}`));
    process.exit(1);
  }
}

function showHelp() {
  console.log(`
${chalk.bold('GetSUM CLI - Security & Network Monitoring Tool')}

${chalk.bold('USAGE:')}
  getsum [options]

${chalk.bold('OPTIONS:')}
  -m, --mode <type>        Monitoring mode: bootkit, security, network, or all (default: all)
  -r, --report             Generate security report and exit
  -i, --ip <address>       Monitor specific IP address
  -p, --port <port>        Remote API port (default: 3000)
  -t, --timeout <ms>       Scan timeout in milliseconds (default: 30000)
  --api-key <key>          API authentication key
  --deep-scan              Perform deep UEFI firmware analysis
  --watch                  Continuous monitoring mode
  -v, --version            Show version
  -h, --help               Show this help message

${chalk.bold('EXAMPLES:')}
  getsum --mode bootkit                    # Bootkit detection only
  getsum --mode all --deep-scan            # Full scan with deep analysis
  getsum --mode network --ip 192.168.1.1   # Monitor specific IP
  getsum --watch --report                  # Continuous monitoring with reports
  `);
}

main().catch(error => {
  console.error(chalk.red(`Fatal error: ${error.message}`));
  process.exit(1);
});
