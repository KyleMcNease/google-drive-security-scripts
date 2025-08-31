/**
 * Google Drive Comprehensive Security Audit Script
 * Performs detailed analysis of file permissions and sharing
 * Temperature: 0.2 for security-critical code
 */

// Configuration
const AUDIT_CONFIG = {
  // Name of the audit spreadsheet
  AUDIT_SHEET_NAME: "Drive_Security_Audit_Detailed",
  
  // Maximum files to audit per run
  MAX_FILES_PER_RUN: 1000,
  
  // Include file content analysis
  DEEP_SCAN: true,
  
  // Folder to focus on (leave empty for all Drive)
  TARGET_FOLDER: "",
  
  // Alert thresholds
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 5,      // Alert if more than 5 public files
    EXTERNAL_SHARES: 10,  // Alert if more than 10 files shared externally
    ANONYMOUS_ACCESS: 1   // Alert if any files have anonymous access
  }
};

/**
 * Main comprehensive audit function
 */
function runComprehensiveSecurityAudit() {
  console.log("🔍 Starting comprehensive Google Drive security audit");
  
  const startTime = new Date();
  const auditSheet = createDetailedAuditSheet();
  
  // Initialize counters
  const stats = {
    totalFiles: 0,
    privateFiles: 0,
    publicFiles: 0,
    sharedFiles: 0,
    externalShares: 0,
    anonymousAccess: 0,
    suspiciousFiles: [],
    errors: []
  };
  
  // Get files to audit
  const files = getFilesToAudit();
  
  console.log(`📁 Found ${files.length} files to audit`);
  
  // Process each file
  for (let i = 0; i < files.length && i < AUDIT_CONFIG.MAX_FILES_PER_RUN; i++) {
    const file = files[i];
    
    try {
      const auditResult = auditSingleFile(file);
      
      // Update statistics
      updateStats(stats, auditResult);
      
      // Log to audit sheet
      logDetailedAudit(auditSheet, auditResult);
      
      // Progress indicator
      if ((i + 1) % 100 === 0) {
        console.log(`📊 Audited ${i + 1} of ${files.length} files`);
      }
      
    } catch (error) {
      stats.errors.push({
        fileName: file.getName(),
        fileId: file.getId(),
        error: error.message
      });
      console.error(`❌ Error auditing ${file.getName()}: ${error.message}`);
    }
  }
  
  // Generate summary report
  const endTime = new Date();
  const summary = generateAuditSummary(stats, startTime, endTime);
  
  // Add summary to sheet
  addSummaryToSheet(auditSheet, summary);
  
  // Check for security alerts
  checkSecurityAlerts(stats);
  
  console.log("✅ Comprehensive security audit complete!");
  console.log(`📋 Detailed report: ${auditSheet.getParent().getUrl()}`);
  
  return summary;
}

/**
 * Audit a single file in detail
 */
function auditSingleFile(file) {
  const result = {
    timestamp: new Date().toISOString(),
    fileName: file.getName(),
    fileId: file.getId(),
    fileUrl: '',
    mimeType: 'unknown',
    size: 0,
    dateCreated: '',
    lastUpdated: '',
    owner: 'Unknown',
    
    // Sharing analysis
    sharingAccess: 'UNKNOWN',
    sharingPermission: 'UNKNOWN',
    
    // People with access
    editors: [],
    viewers: [],
    
    // Security flags
    isPublic: false,
    hasExternalShares: false,
    hasAnonymousAccess: false,
    riskLevel: 'LOW',
    
    // Additional metadata
    folders: [],
    
    // Error tracking
    errors: []
  };
  
  try {
    // Get basic file info with error handling
    try {
      result.fileUrl = file.getUrl();
    } catch (e) { result.errors.push('URL access failed'); }
    
    try {
      result.mimeType = file.getBlob().getContentType();
    } catch (e) { 
      result.mimeType = 'inaccessible';
      result.errors.push('MIME type access failed');
    }
    
    try {
      result.size = file.getSize();
    } catch (e) { 
      result.size = -1;
      result.errors.push('Size access failed');
    }
    
    try {
      result.dateCreated = file.getDateCreated().toISOString();
      result.lastUpdated = file.getLastUpdated().toISOString();
    } catch (e) { result.errors.push('Date access failed'); }
    
    try {
      result.owner = file.getOwner() ? file.getOwner().getEmail() : 'Unknown';
    } catch (e) { result.errors.push('Owner access failed'); }
    
    // Skip problematic Google Workspace file types
    const problematicTypes = [
      'application/vnd.google-apps.script',
      'application/vnd.google-apps.sites',
      'application/vnd.google-apps.form',
      'application/vnd.google-apps.map'
    ];
    
    if (problematicTypes.includes(result.mimeType)) {
      result.errors.push('SKIPPED_PROBLEMATIC_FILE_TYPE');
      result.riskLevel = 'SKIPPED';
      return result;
    }
    
    // Get sharing settings with error handling
    try {
      result.sharingAccess = file.getSharingAccess().toString();
      result.sharingPermission = file.getSharingPermission().toString();
    } catch (e) { 
      result.errors.push('Sharing settings access failed');
      return result; // Can't assess security without sharing info
    }
    
    // Analyze editors with error handling
    try {
      const editors = file.getEditors();
      for (const editor of editors) {
        try {
          const editorInfo = {
            email: editor.getEmail(),
            domain: editor.getEmail().split('@')[1],
            isExternal: !isInternalDomain(editor.getEmail())
          };
          result.editors.push(editorInfo);
          
          if (editorInfo.isExternal) {
            result.hasExternalShares = true;
          }
        } catch (e) {
          result.errors.push(`Editor access failed: ${e.message}`);
        }
      }
    } catch (e) { result.errors.push('Editors list access failed'); }
    
    // Analyze viewers with error handling
    try {
      const viewers = file.getViewers();
      for (const viewer of viewers) {
        try {
          const viewerInfo = {
            email: viewer.getEmail(),
            domain: viewer.getEmail().split('@')[1],
            isExternal: !isInternalDomain(viewer.getEmail())
          };
          result.viewers.push(viewerInfo);
          
          if (viewerInfo.isExternal) {
            result.hasExternalShares = true;
          }
        } catch (e) {
          result.errors.push(`Viewer access failed: ${e.message}`);
        }
      }
    } catch (e) { result.errors.push('Viewers list access failed'); }
    
    // Check for public access
    result.isPublic = result.sharingAccess !== 'PRIVATE';
    
    // Check for anonymous access
    result.hasAnonymousAccess = result.sharingAccess === 'ANYONE' || 
                                result.sharingAccess === 'ANYONE_WITH_LINK';
    
    // Get folder information with error handling
    try {
      const parents = file.getParents();
      while (parents.hasNext()) {
        const parent = parents.next();
        result.folders.push({
          name: parent.getName(),
          id: parent.getId()
        });
      }
    } catch (e) { result.errors.push('Folder access failed'); }
    
    // Calculate risk level
    result.riskLevel = calculateRiskLevel(result);
    
    // Deep scan if enabled and file is accessible
    if (AUDIT_CONFIG.DEEP_SCAN && result.errors.length === 0) {
      try {
        result.deepScan = performDeepScan(file);
      } catch (e) {
        result.errors.push(`Deep scan failed: ${e.message}`);
      }
    }
    
  } catch (error) {
    result.errors.push(`General audit error: ${error.message}`);
    result.riskLevel = 'ERROR';
  }
  
  return result;
}

/**
 * Calculate risk level based on sharing settings
 */
function calculateRiskLevel(auditResult) {
  let riskScore = 0;
  
  // Public access = high risk
  if (auditResult.isPublic) riskScore += 30;
  
  // Anonymous access = very high risk
  if (auditResult.hasAnonymousAccess) riskScore += 50;
  
  // External shares = medium risk
  if (auditResult.hasExternalShares) riskScore += 20;
  
  // Multiple editors = low risk
  if (auditResult.editors.length > 3) riskScore += 10;
  
  // File type risks
  if (auditResult.mimeType.includes('spreadsheet') || 
      auditResult.mimeType.includes('document')) {
    riskScore += 5; // Documents are more sensitive
  }
  
  // Determine risk level
  if (riskScore >= 50) return 'CRITICAL';
  if (riskScore >= 30) return 'HIGH';
  if (riskScore >= 15) return 'MEDIUM';
  return 'LOW';
}

/**
 * Perform deep content scan (if file is readable)
 */
function performDeepScan(file) {
  const deepScan = {
    containsSensitiveKeywords: false,
    suspiciousPatterns: [],
    fileHealthCheck: 'OK'
  };
  
  try {
    // Only scan text-based files under 1MB
    if (file.getSize() > 1024 * 1024) {
      deepScan.fileHealthCheck = 'SKIPPED_TOO_LARGE';
      return deepScan;
    }
    
    // Check for sensitive keywords (basic implementation)
    const sensitiveKeywords = [
      'password', 'secret', 'api key', 'private key',
      'confidential', 'proprietary', 'internal only'
    ];
    
    // This is a simplified check - would need more sophisticated analysis for real use
    const fileName = file.getName().toLowerCase();
    for (const keyword of sensitiveKeywords) {
      if (fileName.includes(keyword)) {
        deepScan.containsSensitiveKeywords = true;
        deepScan.suspiciousPatterns.push(`Filename contains: ${keyword}`);
      }
    }
    
  } catch (error) {
    deepScan.fileHealthCheck = `SCAN_ERROR: ${error.message}`;
  }
  
  return deepScan;
}

/**
 * Check if email domain is internal (customize this)
 */
function isInternalDomain(email) {
  const internalDomains = [
    'gmail.com',  // Add your internal domains here
    // 'yourcompany.com',
    // 'yourdomain.org'
  ];
  
  const domain = email.split('@')[1];
  return internalDomains.includes(domain.toLowerCase());
}

/**
 * Create detailed audit spreadsheet
 */
function createDetailedAuditSheet() {
  let spreadsheet;
  
  try {
    // Try to find existing sheet
    const files = DriveApp.getFilesByName(AUDIT_CONFIG.AUDIT_SHEET_NAME);
    if (files.hasNext()) {
      spreadsheet = SpreadsheetApp.open(files.next());
    } else {
      throw new Error("Not found");
    }
  } catch (error) {
    // Create new sheet
    spreadsheet = SpreadsheetApp.create(AUDIT_CONFIG.AUDIT_SHEET_NAME);
  }
  
  // Setup main audit sheet
  const auditSheet = spreadsheet.getActiveSheet();
  auditSheet.setName('Detailed_Audit');
  
  // Setup headers
  if (auditSheet.getLastRow() === 0) {
    const headers = [
      'Timestamp', 'File Name', 'File ID', 'File URL', 'MIME Type',
      'Size (bytes)', 'Date Created', 'Last Updated', 'Owner',
      'Sharing Access', 'Sharing Permission', 'Risk Level',
      'Is Public', 'Has External Shares', 'Has Anonymous Access',
      'Editor Count', 'Viewer Count', 'Editors List', 'Viewers List',
      'Folder Path', 'Deep Scan Results', 'Errors'
    ];
    
    auditSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format headers
    const headerRange = auditSheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1e3a8a');
    headerRange.setFontColor('#ffffff');
    
    // Auto-resize columns
    auditSheet.autoResizeColumns(1, headers.length);
  }
  
  return auditSheet;
}

/**
 * Log detailed audit result to sheet
 */
function logDetailedAudit(sheet, auditResult) {
  const row = [
    auditResult.timestamp,
    auditResult.fileName,
    auditResult.fileId,
    auditResult.fileUrl,
    auditResult.mimeType,
    auditResult.size,
    auditResult.dateCreated,
    auditResult.lastUpdated,
    auditResult.owner,
    auditResult.sharingAccess,
    auditResult.sharingPermission,
    auditResult.riskLevel,
    auditResult.isPublic,
    auditResult.hasExternalShares,
    auditResult.hasAnonymousAccess,
    auditResult.editors.length,
    auditResult.viewers.length,
    auditResult.editors.map(e => e.email).join('; '),
    auditResult.viewers.map(v => v.email).join('; '),
    auditResult.folders.map(f => f.name).join(' / '),
    auditResult.deepScan ? JSON.stringify(auditResult.deepScan) : 'N/A',
    auditResult.errors ? auditResult.errors.join('; ') : ''
  ];
  
  sheet.appendRow(row);
  
  // Color-code based on risk level
  const lastRow = sheet.getLastRow();
  const riskCell = sheet.getRange(lastRow, 12); // Risk Level column
  
  switch (auditResult.riskLevel) {
    case 'CRITICAL':
      riskCell.setBackground('#dc2626').setFontColor('#ffffff');
      break;
    case 'HIGH':
      riskCell.setBackground('#ea580c').setFontColor('#ffffff');
      break;
    case 'MEDIUM':
      riskCell.setBackground('#d97706').setFontColor('#ffffff');
      break;
    case 'SKIPPED':
      riskCell.setBackground('#6b7280').setFontColor('#ffffff');
      break;
    case 'ERROR':
      riskCell.setBackground('#dc2626').setFontColor('#ffffff');
      break;
    default:
      riskCell.setBackground('#16a34a').setFontColor('#ffffff');
  }
}

/**
 * Get files to audit based on configuration
 */
function getFilesToAudit() {
  if (AUDIT_CONFIG.TARGET_FOLDER) {
    // Audit specific folder
    const folders = DriveApp.getFoldersByName(AUDIT_CONFIG.TARGET_FOLDER);
    if (folders.hasNext()) {
      return getFolderFiles(folders.next());
    }
  }
  
  // Audit all Drive files
  const allFiles = [];
  const files = DriveApp.getFiles();
  
  while (files.hasNext()) {
    allFiles.push(files.next());
  }
  
  return allFiles;
}

/**
 * Get all files in a folder recursively
 */
function getFolderFiles(folder) {
  const files = [];
  
  // Get files in current folder
  const folderFiles = folder.getFiles();
  while (folderFiles.hasNext()) {
    files.push(folderFiles.next());
  }
  
  // Get files in subfolders
  const subFolders = folder.getFolders();
  while (subFolders.hasNext()) {
    const subFolder = subFolders.next();
    files.push(...getFolderFiles(subFolder));
  }
  
  return files;
}

/**
 * Update statistics
 */
function updateStats(stats, auditResult) {
  stats.totalFiles++;
  
  if (auditResult.isPublic) stats.publicFiles++;
  else stats.privateFiles++;
  
  if (auditResult.editors.length > 0 || auditResult.viewers.length > 0) {
    stats.sharedFiles++;
  }
  
  if (auditResult.hasExternalShares) stats.externalShares++;
  if (auditResult.hasAnonymousAccess) stats.anonymousAccess++;
  
  if (auditResult.riskLevel === 'HIGH' || auditResult.riskLevel === 'CRITICAL') {
    stats.suspiciousFiles.push({
      name: auditResult.fileName,
      id: auditResult.fileId,
      risk: auditResult.riskLevel,
      reason: auditResult.hasAnonymousAccess ? 'Anonymous Access' : 
              auditResult.hasExternalShares ? 'External Shares' : 'Public Access'
    });
  }
}

/**
 * Generate audit summary
 */
function generateAuditSummary(stats, startTime, endTime) {
  return {
    auditDate: startTime.toISOString(),
    duration: Math.round((endTime - startTime) / 1000) + ' seconds',
    totalFiles: stats.totalFiles,
    privateFiles: stats.privateFiles,
    publicFiles: stats.publicFiles,
    sharedFiles: stats.sharedFiles,
    externalShares: stats.externalShares,
    anonymousAccess: stats.anonymousAccess,
    highRiskFiles: stats.suspiciousFiles.length,
    errorCount: stats.errors.length,
    securityScore: calculateSecurityScore(stats)
  };
}

/**
 * Calculate overall security score (0-100)
 */
function calculateSecurityScore(stats) {
  let score = 100;
  
  // Deduct points for security issues
  score -= (stats.publicFiles / stats.totalFiles) * 30;
  score -= (stats.externalShares / stats.totalFiles) * 20;
  score -= (stats.anonymousAccess / stats.totalFiles) * 40;
  
  return Math.max(0, Math.round(score));
}

/**
 * Add summary to audit sheet
 */
function addSummaryToSheet(auditSheet, summary) {
  const summarySheet = auditSheet.getParent().insertSheet('Audit_Summary');
  
  // Add summary data
  const summaryData = [
    ['Audit Summary', ''],
    ['Audit Date', summary.auditDate],
    ['Duration', summary.duration],
    ['Total Files', summary.totalFiles],
    ['Private Files', summary.privateFiles],
    ['Public Files', summary.publicFiles],
    ['Shared Files', summary.sharedFiles],
    ['External Shares', summary.externalShares],
    ['Anonymous Access', summary.anonymousAccess],
    ['High Risk Files', summary.highRiskFiles],
    ['Errors', summary.errorCount],
    ['Security Score', summary.securityScore + '/100']
  ];
  
  summarySheet.getRange(1, 1, summaryData.length, 2).setValues(summaryData);
  
  // Format summary sheet
  summarySheet.getRange(1, 1).setFontSize(14).setFontWeight('bold');
  summarySheet.getRange(1, 1, summaryData.length, 2).setBorder(true, true, true, true, true, true);
  summarySheet.autoResizeColumns(1, 2);
}

/**
 * Check for security alerts
 */
function checkSecurityAlerts(stats) {
  const alerts = [];
  
  if (stats.publicFiles > AUDIT_CONFIG.ALERT_THRESHOLDS.PUBLIC_FILES) {
    alerts.push(`🚨 HIGH: ${stats.publicFiles} public files found`);
  }
  
  if (stats.externalShares > AUDIT_CONFIG.ALERT_THRESHOLDS.EXTERNAL_SHARES) {
    alerts.push(`⚠️  MEDIUM: ${stats.externalShares} files shared externally`);
  }
  
  if (stats.anonymousAccess > AUDIT_CONFIG.ALERT_THRESHOLDS.ANONYMOUS_ACCESS) {
    alerts.push(`🔥 CRITICAL: ${stats.anonymousAccess} files with anonymous access`);
  }
  
  if (alerts.length > 0) {
    console.log("🚨 SECURITY ALERTS:");
    alerts.forEach(alert => console.log(alert));
  } else {
    console.log("✅ No security alerts - your Drive looks secure!");
  }
  
  return alerts;
}

/**
 * Quick security check function
 */
function quickSecurityCheck() {
  console.log("🔍 Running quick security check...");
  
  // Set quick scan parameters
  const originalMax = AUDIT_CONFIG.MAX_FILES_PER_RUN;
  const originalDeep = AUDIT_CONFIG.DEEP_SCAN;
  
  AUDIT_CONFIG.MAX_FILES_PER_RUN = 100;
  AUDIT_CONFIG.DEEP_SCAN = false;
  
  const summary = runComprehensiveSecurityAudit();
  
  // Restore original settings
  AUDIT_CONFIG.MAX_FILES_PER_RUN = originalMax;
  AUDIT_CONFIG.DEEP_SCAN = originalDeep;
  
  console.log(`📊 Quick check complete - Security score: ${summary.securityScore}/100`);
  
  return summary;
}

/**
 * Test function for development
 */
function testAuditScript() {
  console.log("🧪 Running audit script test...");
  
  const originalMax = AUDIT_CONFIG.MAX_FILES_PER_RUN;
  AUDIT_CONFIG.MAX_FILES_PER_RUN = 5;
  
  const summary = runComprehensiveSecurityAudit();
  
  AUDIT_CONFIG.MAX_FILES_PER_RUN = originalMax;
  
  console.log("✅ Test complete");
  return summary;
}