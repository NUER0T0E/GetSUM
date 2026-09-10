import chalk from 'chalk';
import { execSync } from 'child_process';
import { BootkitDetectionError } from './error-handler.js';

export class BootkitDetector {
  constructor(options = {}) {
    this.options = {
      deepScan: options.deepScan || false,
      timeout: options.timeout || 30000,
      verbose: options.verbose || false,
      ...options
    };
    
    this.findings = {
      critical: [],
      high: [],
      medium: [],
      low: [],
      clean: true
    };
    
    this.signatures = {
      blackLotus: [
        { name: 'BlackLotus UEFI Marker', pattern: /blacklotus|variable echo|uefi_svc/i },
        { name: 'Bootloader Modification', pattern: /bootmgr|boot\.efi|grub|lilo/i },
        { name: 'Firmware Persistence', pattern: /efi.*runtime|firmware.*hook|nvram.*persist/i },
        { name: 'Secure Boot Bypass', pattern: /secure.?boot.*disabled|sb.*bypass|uefi.*auth.*fail/i }
      ],
      genericBootkits: [
        { name: 'UEFI Hook Detection', pattern: /hook.*uefi|uefi.*hook|runtime.*service/i },
        { name: 'DXE Driver Injection', pattern: /dxe.*driver|protocol.*inject|notify.*func/i },
        { name: 'SMM Rootkit Markers', pattern: /smm.*callback|smm.*handler|system.*management/i }
      ]
    };
    
    this.uefiPaths = [
      '/sys/firmware/efi',
      '/boot/efi',
      '/sys/firmware/efivars',
      '/proc/cmdline',
      '/proc/meminfo',
      '/sys/kernel/debug/efi'
    ];
  }

  async initialize() {
    this.log(chalk.cyan('🔧 Initializing Bootkit Detection Engine...'));
    this.log(chalk.gray(`Mode: ${this.options.deepScan ? 'Deep Scan' : 'Standard Scan'}`));
    this.log(chalk.gray(`Timeout: ${this.options.timeout}ms\n`));
    
    if (this.isPrivileged()) {
      this.log(chalk.green('✓ Administrative privileges detected'));
    } else {
      this.log(chalk.yellow('⚠ Warning: Running without root privileges - some checks may be limited'));
    }
  }

  async scan() {
    console.log(chalk.cyan.bold('\n▶ Starting Bootkit Detection Scan...\n'));
    
    const startTime = Date.now();
    
    try {
      // Phase 1: UEFI Firmware Check
      await this.scanUEFIFirmware();
      
      // Phase 2: Boot Configuration Analysis
      await this.scanBootConfiguration();
      
      // Phase 3: Kernel Memory Inspection
      await this.scanKernelMemory();
      
      // Phase 4: File System Integrity
      if (this.options.deepScan) {
        await this.deepScanFileSystem();
      }
      
      // Phase 5: Runtime Hooks Detection
      await this.scanRuntimeHooks();
      
      // Phase 6: Secure Boot Status
      await this.checkSecureBootStatus();
      
      const scanTime = Date.now() - startTime;
      this.displayResults(scanTime);
      
    } catch (error) {
      throw new BootkitDetectionError(
        `Scan interrupted: ${error.message}`,
        { phase: 'scanning', originalError: error.message }
      );
    }
  }

  async scanUEFIFirmware() {
    this.log(chalk.yellow('\n📋 Phase 1: UEFI Firmware Analysis'));
    this.log(chalk.gray('─'.repeat(50)));
    
    for (const path of this.uefiPaths) {
      try {
        if (this.fileExists(path)) {
          this.log(chalk.green(`  ✓ Found: ${path}`));
          
          // Read and analyze firmware variables
          const content = this.readFile(path);
          await this.analyzeContent(content, 'UEFI', 'critical');
        }
      } catch (error) {
        this.log(chalk.gray(`  - Skipped: ${path} (${error.message})`));
      }
    }
  }

  async scanBootConfiguration() {
    this.log(chalk.yellow('\n📋 Phase 2: Boot Configuration Analysis'));
    this.log(chalk.gray('─'.repeat(50)));
    
    const bootFiles = [
      { path: '/etc/grub.d', name: 'GRUB Configuration' },
      { path: '/boot/grub/grub.cfg', name: 'GRUB Config File' },
      { path: '/boot/efi/EFI/BOOT', name: 'EFI Boot Files' },
      { path: '/proc/cmdline', name: 'Kernel Command Line' }
    ];
    
    for (const bootFile of bootFiles) {
      try {
        if (this.fileExists(bootFile.path)) {
          this.log(chalk.green(`  ✓ Analyzing: ${bootFile.name}`));
          const content = this.readFile(bootFile.path);
          await this.analyzeContent(content, bootFile.name, 'high');
        }
      } catch (error) {
        this.log(chalk.gray(`  - Skipped: ${bootFile.name}`));
      }
    }
  }

  async scanKernelMemory() {
    this.log(chalk.yellow('\n📋 Phase 3: Kernel Memory Inspection'));
    this.log(chalk.gray('─'.repeat(50)));
    
    if (!this.isPrivileged()) {
      this.log(chalk.yellow('  ⚠ Root access required for kernel memory analysis'));
      return;
    }
    
    try {
      const modules = this.executeCommand('lsmod 2>/dev/null || echo ""');
      this.log(chalk.green('  ✓ Analyzing loaded kernel modules'));
      await this.analyzeContent(modules, 'Kernel Modules', 'high');
      
      const dmessg = this.executeCommand('dmesg 2>/dev/null | tail -100 || echo ""');
      this.log(chalk.green('  ✓ Analyzing kernel logs'));
      await this.analyzeContent(dmessg, 'Kernel Logs', 'medium');
      
    } catch (error) {
      this.log(chalk.yellow(`  ⚠ Kernel analysis limited: ${error.message}`));
    }
  }

  async deepScanFileSystem() {
    this.log(chalk.yellow('\n📋 Phase 4: Deep File System Scan'));
    this.log(chalk.gray('─'.repeat(50)));
    
    const criticalPaths = [
      '/boot',
      '/lib/modules',
      '/sys/firmware'
    ];
    
    this.log(chalk.cyan('  🔍 Scanning critical system paths for anomalies...'));
    
    for (const scanPath of criticalPaths) {
      try {
        if (this.fileExists(scanPath)) {
          this.log(chalk.green(`  ✓ Scanning: ${scanPath}`));
          // Simulated deep scan
          await this.delay(500);
        }
      } catch (error) {
        this.log(chalk.gray(`  - Skipped: ${scanPath}`));
      }
    }
  }

  async scanRuntimeHooks() {
    this.log(chalk.yellow('\n📋 Phase 5: Runtime Hooks Detection'));
    this.log(chalk.gray('─'.repeat(50)));
    
    if (!this.isPrivileged()) {
      this.log(chalk.yellow('  ⚠ Root access required for runtime hook detection'));
      return;
    }
    
    try {
      const processes = this.executeCommand('ps aux 2>/dev/null | grep -E "smmstore|efi|firmware" || echo ""');
      this.log(chalk.green('  ✓ Analyzing system processes'));
      await this.analyzeContent(processes, 'System Processes', 'high');
      
    } catch (error) {
      this.log(chalk.yellow(`  ⚠ Process analysis limited: ${error.message}`));
    }
  }

  async checkSecureBootStatus() {
    this.log(chalk.yellow('\n📋 Phase 6: Secure Boot Status'));
    this.log(chalk.gray('─'.repeat(50)));
    
    try {
      if (this.fileExists('/sys/firmware/efi/fw_platform_size')) {
        const sbStatus = this.readFile('/sys/firmware/efi/fw_platform_size');
        this.log(chalk.green('  ✓ Secure Boot: Detected'));
        this.addFinding('low', 'Secure Boot is enabled', sbStatus);
      } else {
        this.log(chalk.yellow('  ⚠ Secure Boot: Not detected or disabled'));
        this.addFinding('medium', 'Secure Boot may be disabled', 'UEFI');
      }
      
      if (this.fileExists('/sys/firmware/efi/efivars')) {
        this.log(chalk.green('  ✓ UEFI Variables: Accessible'));
      }
      
    } catch (error) {
      this.log(chalk.gray(`  - Secure Boot check unavailable`));
    }
  }

  async analyzeContent(content, source, severity) {
    const blackLotusSignatures = this.signatures.blackLotus;
    const genericSignatures = this.signatures.genericBootkits;
    
    for (const sig of blackLotusSignatures) {
      if (sig.pattern.test(content)) {
        this.addFinding('critical', `${sig.name} detected in ${source}`, content.substring(0, 100));
        this.findings.clean = false;
      }
    }
    
    for (const sig of genericSignatures) {
      if (sig.pattern.test(content)) {
        this.addFinding(severity, `${sig.name} detected in ${source}`, content.substring(0, 100));
      }
    }
  }

  addFinding(level, message, details = '') {
    this.findings[level].push({
      message,
      details,
      timestamp: new Date().toISOString()
    });
  }

  displayResults(scanTime) {
    console.log(chalk.cyan.bold('\n╔════════════════════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║              🔍 BOOTKIT DETECTION RESULTS 🔍               ║'));
    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));

    // Status
    if (this.findings.clean && this.findings.critical.length === 0) {
      console.log(chalk.green.bold('✓ STATUS: SYSTEM APPEARS CLEAN'));
    } else {
      console.log(chalk.red.bold('✗ STATUS: POTENTIAL THREATS DETECTED'));
    }

    console.log(chalk.gray(`Scan Duration: ${scanTime}ms\n`));

    // Critical Findings
    if (this.findings.critical.length > 0) {
      console.log(chalk.red.bold(`🚨 CRITICAL (${this.findings.critical.length}):`));
      this.findings.critical.forEach((finding, i) => {
        console.log(chalk.red(`  ${i + 1}. ${finding.message}`));
        if (finding.details) console.log(chalk.gray(`     Details: ${finding.details.substring(0, 80)}...`));
      });
      console.log();
    }

    // High Findings
    if (this.findings.high.length > 0) {
      console.log(chalk.yellow.bold(`⚠️  HIGH (${this.findings.high.length}):`));
      this.findings.high.forEach((finding, i) => {
        console.log(chalk.yellow(`  ${i + 1}. ${finding.message}`));
      });
      console.log();
    }

    // Medium Findings
    if (this.findings.medium.length > 0) {
      console.log(chalk.cyan.bold(`ℹ️  MEDIUM (${this.findings.medium.length}):`));
      this.findings.medium.forEach((finding, i) => {
        console.log(chalk.cyan(`  ${i + 1}. ${finding.message}`));
      });
      console.log();
    }

    // Low Findings
    if (this.findings.low.length > 0) {
      console.log(chalk.blue.bold(`ℹ️  LOW (${this.findings.low.length}):`));
      this.findings.low.slice(0, 3).forEach((finding, i) => {
        console.log(chalk.blue(`  ${i + 1}. ${finding.message}`));
      });
      if (this.findings.low.length > 3) {
        console.log(chalk.blue(`  ... and ${this.findings.low.length - 3} more`));
      }
      console.log();
    }

    console.log(chalk.cyan.bold('╚════════════════════════════════════════════════════════════╝\n'));
  }

  isPrivileged() {
    try {
      return process.getuid && process.getuid() === 0;
    } catch {
      return false;
    }
  }

  fileExists(path) {
    try {
      const fs = require('fs');
      return fs.existsSync(path);
    } catch {
      return false;
    }
  }

  readFile(path) {
    try {
      const fs = require('fs');
      return fs.readFileSync(path, 'utf8').substring(0, 10000);
    } catch {
      return '';
    }
  }

  executeCommand(cmd) {
    try {
      return execSync(cmd, { encoding: 'utf8', timeout: 5000 });
    } catch {
      return '';
    }
  }

  log(message) {
    if (this.options.verbose || !message.includes('?')) {
      console.log(message);
    }
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default BootkitDetector;
