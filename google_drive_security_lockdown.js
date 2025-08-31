/**
 * Google Drive Security Lockdown Script - CORRECTED VERSION
 * CRITICAL: Makes ALL files private and removes sharing permissions
 * Temperature: 0.2 for security-critical code
 */

// Configuration - MODIFY THESE SETTINGS
const CONFIG = {
  // Set to true to actually make changes (false = dry run)
  EXECUTE_CHANGES: false,
  
  // Folder to exclude from lockdown (your new Claude Workspace)
  EXCLUDE_FOLDER_NAME: "Claude Workspace",
  
  // Maximum files to process per run (to avoid timeout)
  MAX_FILES_PER_RUN: 500,
  
  // Audit sheet name
  AUDIT_SHEET_NAME: "Drive_Security_Audit"
};

/**
 * Main function to lock down all Google Drive files
 */
function lockdownAllDriveFiles() {
  console.log("🔒 Starting Google Drive Security Lockdown");
  
  if (!CONFIG.EXECUTE_CHANGES) {
    console.log("⚠️  DRY RUN MODE - No changes will be made");
  }
  
  // Get or create audit sheet
  const auditSheet = getOrCreateAuditSheet();
  
  // Get all files in Drive (excluding excluded folder)
  const files = getAllDriveFiles();
  
  console.log(`📁 Found ${files.length} files to process`);
  
  let processedCount = 0;
  let modifiedCount = 0;
  
  for (const file of files) {
    if (processedCount >= CONFIG.MAX_FILES_PER_RUN) {
      console.log(`⏸️  Reached max files per run (${CONFIG.MAX_FILES_PER_RUN})`);
      break;
    }
    
    try {
      const result = secureFile(file);
      
      // Log to audit sheet
      logToAuditSheet(auditSheet, file, result);
      
      if (result.modified) {
        modifiedCount++;
      }
      
      processedCount++;
      
      // Brief pause to avoid rate limits
      if (processedCount % 50 === 0) {
        Utilities.sleep(1000);
        console.log(`📊 Processed ${processedCount} files...`);
      }
      
    } catch (error) {
      console.error(`❌ Error processing file ${file.getName()}: ${error.message}`);
      
      // Log error to audit sheet
      logToAuditSheet(auditSheet, file, {
        modified: false,
        error: error.message,
        permissionsRemoved: []
      });
    }
  }
  
  console.log(`✅ Security lockdown complete!`);
  console.log(`📊 Processed: ${processedCount} files`);
  console.log(`🔒 Modified: ${modifiedCount} files`);
  console.log(`📋 Audit log: ${auditSheet.getUrl()}`);
}

/**
 * Check if file type can be safely processed
 */
function isSafeFileType(file) {
  try {
    // Get MIME type safely
    const mimeType = file.getBlob().getContentType();
    
    // Skip problematic Google Workspace file types
    const unsafeTypes = [
      'application/vnd.google-apps.script',      // Google Apps Script
      'application/vnd.google-apps.sites',       // Google Sites
      'application/vnd.google-apps.form',        // Google Forms
      'application/vnd.google-apps.map'          // Google My Maps
    ];
    
    if (unsafeTypes.includes(mimeType)) {
      console.log(`⏭️  Skipping problematic file type: ${file.getName()} (${mimeType})`);
      return false;
    }
    
    return true;
    
  } catch (error) {
    // If we can't even get the MIME type, skip it
    console.log(`⏭️  Skipping inaccessible file: ${file.getName()} (${error.message})`);
    return false;
  }
}

/**
 * Get all files in Drive, excluding the workspace folder
 */
function getAllDriveFiles() {
  const allFiles = [];
  const excludeFolder = getExcludeFolder();
  
  // Get all files
  const files = DriveApp.getFiles();
  
  while (files.hasNext()) {
    const file = files.next();
    
    // Skip files in excluded folder
    if (excludeFolder && isFileInFolder(file, excludeFolder)) {
      console.log(`⏭️  Skipping file in excluded folder: ${file.getName()}`);
      continue;
    }
    
    // Skip files we know will cause problems
    if (!isSafeFileType(file)) {
      continue; // Already logged in isSafeFileType function
    }
    
    allFiles.push(file);
  }
  
  console.log(`📊 Found ${allFiles.length} safe files to process`);
  return allFiles;
}

/**
 * Secure a single file by removing all sharing permissions
 */
function secureFile(file) {
  const result = {
    fileName: file.getName(),
    fileId: file.getId(),
    modified: false,
    permissionsRemoved: [],
    error: null
  };
  
  try {
    // Skip problematic file types
    if (!isSafeFileType(file)) {
      result.error = 'SKIPPED_UNSAFE_FILE_TYPE';
      return result;
    }
    
    // Get current sharing settings
    const access = file.getSharingAccess();
    const permission = file.getSharingPermission();
    
    console.log(`🔍 Checking: ${file.getName()} (${access}/${permission})`);
    
    // Remove all editors (with error handling)
    try {
      const editors = file.getEditors();
      for (const editor of editors) {
        try {
          if (CONFIG.EXECUTE_CHANGES) {
            file.removeEditor(editor);
          }
          result.permissionsRemoved.push({
            type: 'editor',
            email: editor.getEmail()
          });
          result.modified = true;
        } catch (editorError) {
          console.warn(`⚠️  Could not remove editor ${editor.getEmail()}: ${editorError.message}`);
        }
      }
    } catch (editorsError) {
      console.warn(`⚠️  Could not get editors for ${file.getName()}: ${editorsError.message}`);
    }
    
    // Remove all viewers (with error handling)
    try {
      const viewers = file.getViewers();
      for (const viewer of viewers) {
        try {
          if (CONFIG.EXECUTE_CHANGES) {
            file.removeViewer(viewer);
          }
          result.permissionsRemoved.push({
            type: 'viewer',
            email: viewer.getEmail()
          });
          result.modified = true;
        } catch (viewerError) {
          console.warn(`⚠️  Could not remove viewer ${viewer.getEmail()}: ${viewerError.message}`);
        }
      }
    } catch (viewersError) {
      console.warn(`⚠️  Could not get viewers for ${file.getName()}: ${viewersError.message}`);
    }
    
    // Make file private (remove public access)
    try {
      if (access !== DriveApp.Access.PRIVATE) {
        if (CONFIG.EXECUTE_CHANGES) {
          file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
        }
        result.permissionsRemoved.push({
          type: 'public_access',
          previous: `${access}/${permission}`
        });
        result.modified = true;
      }
    } catch (sharingError) {
      console.warn(`⚠️  Could not modify sharing for ${file.getName()}: ${sharingError.message}`);
    }
    
    if (result.modified) {
      console.log(`🔒 Secured: ${file.getName()}`);
    } else {
      console.log(`✅ Already secure: ${file.getName()}`);
    }
    
  } catch (error) {
    result.error = error.message;
    console.error(`❌ Error securing ${file.getName()}: ${error.message}`);
  }
  
  return result;
}

/**
 * Get the excluded folder (Claude Workspace)
 */
function getExcludeFolder() {
  try {
    const folders = DriveApp.getFoldersByName(CONFIG.EXCLUDE_FOLDER_NAME);
    if (folders.hasNext()) {
      return folders.next();
    }
  } catch (error) {
    console.log(`⚠️  Excluded folder '${CONFIG.EXCLUDE_FOLDER_NAME}' not found`);
  }
  return null;
}

/**
 * Check if file is in a specific folder
 */
function isFileInFolder(file, folder) {
  const parents = file.getParents();
  while (parents.hasNext()) {
    const parent = parents.next();
    if (parent.getId() === folder.getId()) {
      return true;
    }
    // Check recursively for nested folders
    if (isFileInFolder(file, parent)) {
      return true;
    }
  }
  return false;
}

/**
 * Get or create audit sheet
 */
function getOrCreateAuditSheet() {
  let spreadsheet;
  
  try {
    // Try to find existing audit sheet
    const files = DriveApp.getFilesByName(CONFIG.AUDIT_SHEET_NAME);
    if (files.hasNext()) {
      const file = files.next();
      spreadsheet = SpreadsheetApp.open(file);
      console.log(`📋 Using existing audit sheet: ${spreadsheet.getUrl()}`);
    } else {
      throw new Error("Audit sheet not found");
    }
  } catch (error) {
    // Create new audit sheet
    spreadsheet = SpreadsheetApp.create(CONFIG.AUDIT_SHEET_NAME);
    console.log(`📋 Created new audit sheet: ${spreadsheet.getUrl()}`);
  }
  
  // Setup headers if needed
  const sheet = spreadsheet.getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 8).setValues([[
      'Timestamp',
      'File Name', 
      'File ID',
      'Modified',
      'Permissions Removed',
      'Error',
      'Run Mode',
      'File URL'
    ]]);
    
    // Format header row
    sheet.getRange(1, 1, 1, 8).setFontWeight('bold');
    sheet.getRange(1, 1, 1, 8).setBackground('#4285f4');
    sheet.getRange(1, 1, 1, 8).setFontColor('#ffffff');
  }
  
  return sheet;
}

/**
 * Log file processing result to audit sheet
 */
function logToAuditSheet(sheet, file, result) {
  const timestamp = new Date().toISOString();
  const fileUrl = file.getUrl();
  const runMode = CONFIG.EXECUTE_CHANGES ? 'LIVE' : 'DRY_RUN';
  
  const permissionsText = result.permissionsRemoved
    .map(p => `${p.type}: ${p.email || p.previous || 'removed'}`)
    .join('; ');
  
  sheet.appendRow([
    timestamp,
    result.fileName,
    result.fileId,
    result.modified,
    permissionsText,
    result.error || '',
    runMode,
    fileUrl
  ]);
}

/**
 * Quick function to test on a few files first
 */
function testSecurityLockdown() {
  console.log("🧪 Testing security lockdown on 5 files");
  
  // Temporarily reduce max files for testing
  const originalMax = CONFIG.MAX_FILES_PER_RUN;
  CONFIG.MAX_FILES_PER_RUN = 5;
  CONFIG.EXECUTE_CHANGES = false; // Force dry run for testing
  
  lockdownAllDriveFiles();
  
  // Restore original setting
  CONFIG.MAX_FILES_PER_RUN = originalMax;
  
  console.log("✅ Test complete. Check audit sheet for results.");
}

/**
 * Enable live mode (DANGEROUS - use with caution)
 */
function enableLiveMode() {
  console.log("⚠️  WARNING: Enabling LIVE mode will make actual changes!");
  console.log("💡 Run testSecurityLockdown() first to verify everything works");
  
  CONFIG.EXECUTE_CHANGES = true;
  console.log("🔥 LIVE mode enabled. Next run will make real changes.");
}

/**
 * Quick stats about your Drive
 */
function getDriveStats() {
  console.log("📊 Analyzing Google Drive...");
  
  let totalFiles = 0;
  let publicFiles = 0;
  let sharedFiles = 0;
  let problematicFiles = 0;
  let safeFiles = 0;
  
  const files = DriveApp.getFiles();
  
  while (files.hasNext()) {
    const file = files.next();
    totalFiles++;
    
    // Check if file type is safe to process
    if (!isSafeFileType(file)) {
      problematicFiles++;
      continue;
    }
    
    safeFiles++;
    
    try {
      const access = file.getSharingAccess();
      if (access !== DriveApp.Access.PRIVATE) {
        publicFiles++;
      }
      
      if (file.getEditors().length > 0 || file.getViewers().length > 0) {
        sharedFiles++;
      }
    } catch (error) {
      console.warn(`⚠️  Could not analyze sharing for: ${file.getName()}`);
    }
    
    if (totalFiles % 100 === 0) {
      console.log(`📈 Analyzed ${totalFiles} files...`);
    }
  }
  
  console.log(`📊 Drive Statistics:`);
  console.log(`   Total files: ${totalFiles}`);
  console.log(`   Safe to process: ${safeFiles}`);
  console.log(`   Problematic files (skipped): ${problematicFiles}`);
  console.log(`   Public files: ${publicFiles}`);
  console.log(`   Shared files: ${sharedFiles}`);
  console.log(`   Private files: ${safeFiles - publicFiles - sharedFiles}`);
  
  if (problematicFiles > 0) {
    console.log(`ℹ️  ${problematicFiles} files will be skipped (Google Apps Scripts, etc.)`);
  }
}

/**
 * Test function to identify problematic file types
 */
function identifyProblematicFiles() {
  console.log("🔍 Identifying problematic file types...");
  
  const problemFiles = [];
  const files = DriveApp.getFiles();
  let checked = 0;
  
  while (files.hasNext() && checked < 50) { // Check first 50 files
    const file = files.next();
    checked++;
    
    try {
      const mimeType = file.getBlob().getContentType();
      
      if (!isSafeFileType(file)) {
        problemFiles.push({
          name: file.getName(),
          type: mimeType,
          id: file.getId()
        });
      }
    } catch (error) {
      problemFiles.push({
        name: file.getName(),
        type: 'ERROR: ' + error.message,
        id: file.getId()
      });
    }
  }
  
  console.log(`🔍 Found ${problemFiles.length} problematic files in first ${checked} checked:`);
  problemFiles.forEach(f => console.log(`   ${f.name} (${f.type})`));
  
  return problemFiles;
}