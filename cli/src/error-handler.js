import chalk from 'chalk';

export class FatalError extends Error {
  constructor(message, code = 'UNKNOWN', details = {}) {
    super(message);
    this.name = 'FatalError';
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

export class BootkitDetectionError extends FatalError {
  constructor(message, details = {}) {
    super(message, 'BOOTKIT_DETECTION_FAILED', details);
    this.name = 'BootkitDetectionError';
  }
}

export class SecurityMonitorError extends FatalError {
  constructor(message, details = {}) {
    super(message, 'SECURITY_MONITOR_FAILED', details);
    this.name = 'SecurityMonitorError';
  }
}

export class NetworkVisualizerError extends FatalError {
  constructor(message, details = {}) {
    super(message, 'NETWORK_VISUALIZER_FAILED', details);
    this.name = 'NetworkVisualizerError';
  }
}

export class APIConnectionError extends FatalError {
  constructor(message, details = {}) {
    super(message, 'API_CONNECTION_FAILED', details);
    this.name = 'APIConnectionError';
  }
}

export function displayFatalError(error) {
  console.error(chalk.red.bold('\n╔════════════════════════════════════════════════════════════╗'));
  console.error(chalk.red.bold('║                  🚨 FATAL ERROR OCCURRED 🚨                   ║'));
  console.error(chalk.red.bold('╚════════════════════════════════════════════════════════════╝\n'));

  // Error Name and Code
  console.error(chalk.red.bold(`Error Type:  ${error.name}`));
  console.error(chalk.red.bold(`Error Code:  ${error.code || 'UNKNOWN'}\n`));

  // Main Error Message
  console.error(chalk.red(`Message:\n  ${error.message}\n`));

  // Timestamp
  console.error(chalk.gray(`Timestamp: ${error.timestamp || new Date().toISOString()}`));

  // Stack Trace
  if (error.stack) {
    console.error(chalk.gray('\nStack Trace:'));
    error.stack.split('\n').forEach((line, index) => {
      if (index > 0) {
        console.error(chalk.gray(`  ${line}`));
      }
    });
  }

  // Details if available
  if (error.details && Object.keys(error.details).length > 0) {
    console.error(chalk.yellow('\nDetailed Information:'));
    Object.entries(error.details).forEach(([key, value]) => {
      const displayValue = typeof value === 'object' ? JSON.stringify(value, null, 2) : value;
      console.error(chalk.yellow(`  ${key}: ${displayValue}`));
    });
  }

  // Recovery suggestions
  console.error(chalk.cyan('\n💡 Suggestions:'));
  suggestRecovery(error);

  // Footer
  console.error(chalk.red.bold('\n╚════════════════════════════════════════════════════════════╝\n'));

  // Log to file
  logErrorToFile(error);
}

function suggestRecovery(error) {
  const suggestions = {
    BOOTKIT_DETECTION_FAILED: [
      'Ensure you have administrator/root privileges',
      'Verify UEFI/BIOS is accessible on this system',
      'Check system kernel integrity with: getsum --deep-scan',
      'Review system logs: dmesg | grep -i uefi'
    ],
    SECURITY_MONITOR_FAILED: [
      'Check system resources (memory, CPU)',
      'Verify network connectivity',
      'Ensure no other monitoring tools are conflicting',
      'Try reducing the monitoring scope with: getsum --mode bootkit'
    ],
    NETWORK_VISUALIZER_FAILED: [
      'Verify network interface availability',
      'Check network connectivity',
      'Ensure you have proper network permissions',
      'Try specifying a target IP: getsum --ip <address>'
    ],
    API_CONNECTION_FAILED: [
      'Verify remote API server is running',
      'Check network connectivity to API endpoint',
      'Verify API authentication key: getsum --api-key <key>',
      'Check API endpoint configuration'
    ]
  };

  const errorSuggestions = suggestions[error.code] || [
    'Check system logs for more details',
    'Verify all dependencies are installed: npm install',
    'Try running with verbose mode for more information',
    'Contact support or check documentation'
  ];

  errorSuggestions.forEach((suggestion, index) => {
    console.error(chalk.cyan(`  ${index + 1}. ${suggestion}`));
  });
}

function logErrorToFile(error) {
  try {
    const fs = await import('fs').then(m => m.promises);
    const path = await import('path').then(m => m.default);
    
    const logsDir = path.join(process.cwd(), '.getsum-logs');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const errorLog = {
      timestamp: error.timestamp,
      name: error.name,
      code: error.code,
      message: error.message,
      stack: error.stack,
      details: error.details,
      systemInfo: {
        platform: process.platform,
        nodeVersion: process.version,
        cwd: process.cwd()
      }
    };

    // Log to console for reference
    console.log(chalk.gray(`\n📋 Error log would be saved to: ${logsDir}/error-${timestamp}.json`));
  } catch (err) {
    // Silent fail for logging
  }
}

export default {
  FatalError,
  BootkitDetectionError,
  SecurityMonitorError,
  NetworkVisualizerError,
  APIConnectionError,
  displayFatalError
};
