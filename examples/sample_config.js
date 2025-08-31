/**
 * Sample Configuration Examples for Google Drive Security Scripts
 * Copy and modify these configurations based on your needs
 */

// ========================================
// AUDIT SCRIPT CONFIGURATIONS
// ========================================

// Basic audit configuration
const BASIC_AUDIT_CONFIG = {
  AUDIT_SHEET_NAME: "Drive_Security_Audit_Detailed",
  MAX_FILES_PER_RUN: 1000,
  DEEP_SCAN: true,
  TARGET_FOLDER: "",
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 5,
    EXTERNAL_SHARES: 10,
    ANONYMOUS_ACCESS: 1
  }
};

// Quick scan configuration (faster, less detailed)
const QUICK_SCAN_CONFIG = {
  AUDIT_SHEET_NAME: "Drive_Quick_Audit",
  MAX_FILES_PER_RUN: 500,
  DEEP_SCAN: false,  // Disabled for speed
  TARGET_FOLDER: "",
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 10,
    EXTERNAL_SHARES: 20,
    ANONYMOUS_ACCESS: 1
  }
};

// Folder-specific audit configuration
const FOLDER_SPECIFIC_CONFIG = {
  AUDIT_SHEET_NAME: "Sensitive_Folder_Audit",
  MAX_FILES_PER_RUN: 200,
  DEEP_SCAN: true,
  TARGET_FOLDER: "Confidential Documents", // Focus on specific folder
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 1,    // Stricter thresholds
    EXTERNAL_SHARES: 2,
    ANONYMOUS_ACCESS: 0 // No anonymous access allowed
  }
};

// Large drive configuration (optimized for performance)
const LARGE_DRIVE_CONFIG = {
  AUDIT_SHEET_NAME: "Large_Drive_Audit",
  MAX_FILES_PER_RUN: 200,  // Smaller batches
  DEEP_SCAN: false,        // Skip deep scan for speed
  TARGET_FOLDER: "",
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 20,
    EXTERNAL_SHARES: 50,
    ANONYMOUS_ACCESS: 5
  }
};

// ========================================
// LOCKDOWN SCRIPT CONFIGURATIONS
// ========================================

// Safe testing configuration
const TESTING_CONFIG = {
  EXECUTE_CHANGES: false,  // DRY RUN MODE
  EXCLUDE_FOLDER_NAME: "Claude Workspace",
  MAX_FILES_PER_RUN: 10,   // Very small for testing
  AUDIT_SHEET_NAME: "Lockdown_Test_Audit"
};

// Standard lockdown configuration
const STANDARD_LOCKDOWN_CONFIG = {
  EXECUTE_CHANGES: false,  // Start with false!
  EXCLUDE_FOLDER_NAME: "Claude Workspace",
  MAX_FILES_PER_RUN: 500,
  AUDIT_SHEET_NAME: "Drive_Security_Lockdown_Audit"
};

// Conservative lockdown (excludes multiple folders)
const CONSERVATIVE_CONFIG = {
  EXECUTE_CHANGES: false,
  EXCLUDE_FOLDER_NAMES: [  // Note: You'd need to modify script for multiple folders
    "Claude Workspace",
    "Shared Projects",
    "Public Resources"
  ],
  MAX_FILES_PER_RUN: 300,
  AUDIT_SHEET_NAME: "Conservative_Lockdown_Audit"
};

// Aggressive lockdown (processes everything)
const AGGRESSIVE_CONFIG = {
  EXECUTE_CHANGES: false,  // Still start with false!
  EXCLUDE_FOLDER_NAME: "",  // No exclusions
  MAX_FILES_PER_RUN: 1000,
  AUDIT_SHEET_NAME: "Full_Drive_Lockdown_Audit"
};

// ========================================
// DOMAIN-SPECIFIC CONFIGURATIONS
// ========================================

// Corporate environment
const CORPORATE_CONFIG = {
  // Audit settings
  AUDIT_SHEET_NAME: "Corporate_Security_Audit",
  MAX_FILES_PER_RUN: 500,
  DEEP_SCAN: true,
  TARGET_FOLDER: "",
  
  // Custom company domain
  COMPANY_DOMAIN: "yourcompany.com",
  
  // Strict thresholds for corporate environment
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 2,      // Very low tolerance
    EXTERNAL_SHARES: 5,
    ANONYMOUS_ACCESS: 0   // Zero tolerance
  },
  
  // Lockdown settings
  EXECUTE_CHANGES: false,
  EXCLUDE_FOLDER_NAME: "Approved Public Resources"
};

// Educational institution
const EDUCATION_CONFIG = {
  AUDIT_SHEET_NAME: "Education_Drive_Audit",
  MAX_FILES_PER_RUN: 800,
  DEEP_SCAN: false,  // Many files, skip deep scan
  TARGET_FOLDER: "",
  COMPANY_DOMAIN: "university.edu",
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 20,     // More lenient for education
    EXTERNAL_SHARES: 30,
    ANONYMOUS_ACCESS: 5
  }
};

// Personal use
const PERSONAL_CONFIG = {
  AUDIT_SHEET_NAME: "Personal_Drive_Audit",
  MAX_FILES_PER_RUN: 1000,
  DEEP_SCAN: true,
  TARGET_FOLDER: "",
  ALERT_THRESHOLDS: {
    PUBLIC_FILES: 10,
    EXTERNAL_SHARES: 20,
    ANONYMOUS_ACCESS: 2
  }
};

// ========================================
// HOW TO USE THESE CONFIGURATIONS
// ========================================

/*
1. Choose the configuration that best matches your needs
2. Copy the relevant configuration object
3. Replace the default CONFIG or AUDIT_CONFIG in your script
4. Modify values as needed for your specific situation

Example usage:
// Replace this line in your script:
const CONFIG = { ... }

// With this:
const CONFIG = TESTING_CONFIG;  // For testing
// or
const CONFIG = STANDARD_LOCKDOWN_CONFIG;  // For production

// Same for audit configurations:
const AUDIT_CONFIG = CORPORATE_CONFIG;  // For corporate use
*/

// ========================================
// CONFIGURATION GUIDELINES
// ========================================

/*
CHOOSING MAX_FILES_PER_RUN:
- Small drives (< 1,000 files): 500-1000
- Medium drives (1,000-10,000 files): 200-500
- Large drives (> 10,000 files): 100-300
- If you get timeouts: Reduce by 50%

CHOOSING DEEP_SCAN:
- Enable (true) for: Security-focused audits, small drives, detailed analysis
- Disable (false) for: Quick scans, large drives, performance priority

CHOOSING ALERT_THRESHOLDS:
- Conservative (strict): Lower numbers (0-5)
- Balanced: Medium numbers (5-20)  
- Lenient: Higher numbers (20+)

EXCLUDE_FOLDER_NAME:
- Always exclude shared workspaces
- Consider excluding: "Public Resources", "Shared Projects"
- Leave empty ("") for no exclusions
*/