/**
 * Default Settings for Google Drive Security Scripts
 * These are the recommended starting configurations
 */

// ========================================
// DEFAULT AUDIT CONFIGURATION
// ========================================

const DEFAULT_AUDIT_CONFIG = {
  // Name of the audit spreadsheet that will be created
  AUDIT_SHEET_NAME: "Drive_Security_Audit_Detailed",
  
  // Maximum files to audit per execution (adjust based on Drive size)
  MAX_FILES_PER_RUN: 1000,
  
  // Enable deep content analysis (slower but more thorough)
  DEEP_SCAN: true,
  
  // Specific folder to audit (leave empty for entire Drive)
  TARGET_FOLDER: "",
  
  // Your organization's domain for internal/external classification
  COMPANY_DOMAIN: "yourcompany.com", // CHANGE THIS
  
  // Security alert thresholds
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 5,      // Alert if more than 5 public files
    EXTERNAL_SHARES: 10,  // Alert if more than 10 files shared externally
    ANONYMOUS_ACCESS: 1   // Alert if any files have anonymous access
  }
};

// ========================================
// DEFAULT LOCKDOWN CONFIGURATION
// ========================================

const DEFAULT_LOCKDOWN_CONFIG = {
  // CRITICAL: Set to false for dry run, true for actual changes
  EXECUTE_CHANGES: false,
  
  // Folder to exclude from lockdown (important for shared workspaces)
  EXCLUDE_FOLDER_NAME: "Claude Workspace",
  
  // Maximum files to process per run (avoid timeouts)
  MAX_FILES_PER_RUN: 500,
  
  // Name for the audit spreadsheet
  AUDIT_SHEET_NAME: "Drive_Security_Audit"
};

// ========================================
// INTERNAL DOMAIN CONFIGURATION
// ========================================

// Default internal domains (customize for your organization)
const DEFAULT_INTERNAL_DOMAINS = [
  'gmail.com',        // Personal Gmail
  'googlemail.com',   // Gmail alternative domain
  // Add your organization's domains here:
  // 'yourcompany.com',
  // 'subsidiary.com',
  // 'university.edu'
];

// ========================================
// FILE TYPE CONFIGURATIONS
// ========================================

// File types that should be skipped (known to cause issues)
const PROBLEMATIC_FILE_TYPES = [
  'application/vnd.google-apps.script',      // Google Apps Script
  'application/vnd.google-apps.sites',       // Google Sites
  'application/vnd.google-apps.form',        // Google Forms
  'application/vnd.google-apps.map'          // Google My Maps
];

// Sensitive file types (higher risk priority)
const SENSITIVE_FILE_TYPES = [
  'application/vnd.google-apps.document',    // Google Docs
  'application/vnd.google-apps.spreadsheet', // Google Sheets
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // Word
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Excel
  'application/pdf'                          // PDF files
];

// ========================================
// PERFORMANCE CONFIGURATIONS
// ========================================

// Recommended settings based on Drive size
const PERFORMANCE_PRESETS = {
  SMALL_DRIVE: {  // < 1,000 files
    MAX_FILES_PER_RUN: 1000,
    DEEP_SCAN: true,
    BATCH_DELAY: 100
  },
  
  MEDIUM_DRIVE: { // 1,000 - 10,000 files
    MAX_FILES_PER_RUN: 500,
    DEEP_SCAN: true,
    BATCH_DELAY: 500
  },
  
  LARGE_DRIVE: {  // > 10,000 files
    MAX_FILES_PER_RUN: 200,
    DEEP_SCAN: false,
    BATCH_DELAY: 1000
  }
};

// ========================================
// SECURITY RISK SCORING
// ========================================

const RISK_SCORING_WEIGHTS = {
  PUBLIC_ACCESS: 30,        // Points for public file access
  ANONYMOUS_ACCESS: 50,     // Points for anonymous access
  EXTERNAL_SHARES: 20,      // Points for external domain shares
  MULTIPLE_EDITORS: 10,     // Points for many editors (>3)
  SENSITIVE_FILE_TYPE: 5    // Bonus points for sensitive file types
};

const RISK_LEVEL_THRESHOLDS = {
  CRITICAL: 50,   // 50+ points = CRITICAL
  HIGH: 30,       // 30-49 points = HIGH
  MEDIUM: 15,     // 15-29 points = MEDIUM
  LOW: 0          // 0-14 points = LOW
};

// ========================================
// LOGGING AND MONITORING
// ========================================

const LOGGING_CONFIG = {
  // How often to log progress during large operations
  PROGRESS_INTERVAL: 100,
  
  // Enable detailed error logging
  DETAILED_ERRORS: true,
  
  // Maximum number of errors to log before stopping
  MAX_ERROR_COUNT: 50,
  
  // Enable performance timing logs
  PERFORMANCE_LOGGING: true
};

// ========================================
// RATE LIMITING
// ========================================

const RATE_LIMIT_CONFIG = {
  // Delay between file operations (milliseconds)
  FILE_PROCESSING_DELAY: 50,
  
  // Delay between large batches
  BATCH_DELAY: 1000,
  
  // Number of operations before taking a longer break
  OPERATIONS_BEFORE_BREAK: 100,
  
  // Length of longer break (milliseconds)
  LONG_BREAK_DURATION: 2000
};

// ========================================
// EXPORT CONFIGURATIONS
// ========================================

// To use these configurations in your scripts, copy them to your main script file:

/*
// For Audit Script - Replace your AUDIT_CONFIG with:
const AUDIT_CONFIG = DEFAULT_AUDIT_CONFIG;

// For Lockdown Script - Replace your CONFIG with:
const CONFIG = DEFAULT_LOCKDOWN_CONFIG;

// Remember to update the COMPANY_DOMAIN in DEFAULT_AUDIT_CONFIG!
*/