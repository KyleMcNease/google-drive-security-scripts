# Google Apps Script Setup Guide

## Prerequisites
- Google Account with Google Drive access
- Basic understanding of Google Apps Script
- Google Drive files you want to audit/secure

## Step-by-Step Setup

### 1. Create a New Google Apps Script Project

1. Open [script.google.com](https://script.google.com)
2. Click **"+ New Project"**
3. Replace the default `myFunction()` with one of our scripts
4. Name your project (e.g., "Drive Security Manager")

### 2. Add Script Code

**Option A: Security Audit Script**
1. Copy the entire contents of `google_drive_audit_script.js`
2. Paste into the Code.gs file
3. Save the project (Ctrl/Cmd + S)

**Option B: Security Lockdown Script**
1. Copy the entire contents of `google_drive_security_lockdown.js`
2. Paste into the Code.gs file
3. Save the project (Ctrl/Cmd + S)

### 3. Configure Settings

**For Audit Script:**
```javascript
const AUDIT_CONFIG = {
  AUDIT_SHEET_NAME: "Drive_Security_Audit_Detailed",
  MAX_FILES_PER_RUN: 1000,
  DEEP_SCAN: true,
  TARGET_FOLDER: "", // Leave empty for full Drive scan
  COMPANY_DOMAIN: "yourcompany.com" // Update this!
};
```

**For Lockdown Script:**
```javascript
const CONFIG = {
  EXECUTE_CHANGES: false, // CRITICAL: Keep false for testing
  EXCLUDE_FOLDER_NAME: "Claude Workspace",
  MAX_FILES_PER_RUN: 500,
  AUDIT_SHEET_NAME: "Drive_Security_Audit"
};
```

### 4. Set Up Permissions

1. Click **Run** button (▶️) next to any function
2. **Authorization required** dialog will appear
3. Click **Review permissions**
4. Choose your Google account
5. Click **Advanced** → **Go to [Project Name] (unsafe)**
6. Click **Allow**

**Required Permissions:**
- View and manage your Google Drive files
- Create and edit Google Sheets

### 5. Test the Setup

**For Audit Script:**
```javascript
// Run this first to test with only 5 files
testAuditScript()
```

**For Lockdown Script:**
```javascript
// Run this first to test with only 5 files in DRY RUN mode
testSecurityLockdown()
```

### 6. Monitor Results

- Check the **Execution Log** (View → Logs)
- Look for the generated Google Sheets in your Drive
- Verify the scripts are working as expected

## Common Issues

### "Script function not found"
- Make sure you saved the script after pasting
- Refresh the Apps Script page
- Check that function names match exactly

### "Insufficient permissions"
- Re-run the authorization process
- Make sure you granted all requested permissions
- Try running from an incognito browser window

### "Timeout error"
- Reduce `MAX_FILES_PER_RUN` to 100-200
- Run the script multiple times for large drives

## Security Best Practices

1. **Always test first** with the test functions
2. **Review audit results** before running lockdown
3. **Start with dry run mode** (`EXECUTE_CHANGES: false`)
4. **Backup important sharing settings** manually if needed
5. **Communicate with team members** before major changes

## Next Steps

- Run initial audit to understand your Drive's security posture
- Review high-risk files identified in the audit
- Plan your security lockdown strategy
- Execute lockdown in batches for large drives