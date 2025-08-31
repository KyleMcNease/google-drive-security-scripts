# Google Drive Security Management Scripts

A comprehensive suite of Google Apps Scripts for auditing and securing Google Drive files at scale.

## ⚠️ CRITICAL SAFETY WARNING

**These scripts can modify or remove sharing permissions on ALL your Google Drive files. Always run in DRY RUN mode first and carefully review the audit results before enabling LIVE mode.**

## 🛡️ Scripts Overview

### 1. Security Lockdown Script (`google_drive_security_lockdown.js`)
**Purpose**: Makes all Google Drive files private by removing sharing permissions
- Removes all editors and viewers from files
- Revokes public link access
- Sets files to private mode
- Creates comprehensive audit logs

### 2. Security Audit Script (`google_drive_audit_script.js`)  
**Purpose**: Performs detailed security analysis of file permissions
- Analyzes sharing patterns across entire Drive
- Identifies high-risk files (public, anonymous access)
- Generates security score (0-100)
- Creates detailed reports with risk categorization

## 🚀 Quick Start

### Prerequisites
- Google Account with Google Drive access
- Google Apps Script project
- Basic understanding of Google Drive permissions

### Installation

1. **Open Google Apps Script**
   - Go to [script.google.com](https://script.google.com)
   - Click "New Project"

2. **Add the Scripts**
   - Copy the contents of either script file
   - Paste into the Code.gs file in Apps Script
   - Save the project

3. **Set Permissions**
   - First run will prompt for Google Drive permissions
   - Review and accept the permissions

## 📋 Usage Guide

### Security Audit Script

#### Step 1: Configure Settings
```javascript
const AUDIT_CONFIG = {
  AUDIT_SHEET_NAME: "Drive_Security_Audit_Detailed",
  MAX_FILES_PER_RUN: 1000,
  DEEP_SCAN: true,
  TARGET_FOLDER: "", // Leave empty for full Drive scan
  COMPANY_DOMAIN: "yourcompany.com" // Update this!
};
```

#### Step 2: Run Initial Test
```javascript
testAuditScript() // Tests with 5 files only
```

#### Step 3: Quick Security Check
```javascript
quickSecurityCheck() // Scans 50 files, no deep scan
```

#### Step 4: Full Security Audit
```javascript
runComprehensiveSecurityAudit() // Full audit up to MAX_FILES_PER_RUN
```

### Security Lockdown Script

#### Step 1: Configure Settings
```javascript
const CONFIG = {
  EXECUTE_CHANGES: false, // CRITICAL: Keep false for dry run
  EXCLUDE_FOLDER_NAME: "Claude Workspace",
  MAX_FILES_PER_RUN: 500,
  AUDIT_SHEET_NAME: "Drive_Security_Audit"
};
```

#### Step 2: Get Drive Statistics
```javascript
getDriveStats() // Understand your Drive structure
```

#### Step 3: Test on Small Sample
```javascript
testSecurityLockdown() // Tests with 5 files in DRY RUN mode
```

#### Step 4: Review Audit Results
- Check the generated audit spreadsheet
- Verify the script is working correctly
- Ensure excluded folders are properly skipped

#### Step 5: Enable Live Mode (DANGEROUS)
```javascript
enableLiveMode() // Sets EXECUTE_CHANGES to true
lockdownAllDriveFiles() // Actually makes changes
```

## 📊 Understanding Results

### Audit Script Output

**Risk Levels:**
- 🔥 **CRITICAL**: Files with anonymous public access (anyone can edit/view)
- 🟡 **HIGH**: Files with public link access
- 🟠 **MEDIUM**: Files shared with external domains or domain-wide
- 🟢 **LOW**: Private files with internal sharing only
- ⚪ **SKIPPED**: Problematic file types that can't be processed

**Security Score**: 0-100 scale where:
- 90-100: Excellent security posture
- 70-89: Good with room for improvement  
- Below 70: Significant security concerns

### Lockdown Script Output

**File Processing Results:**
- ✅ **Already Secure**: File was already private
- 🔒 **Secured**: Permissions were removed from file
- ⭐ **Skipped**: File excluded or problematic type
- ❌ **Error**: Could not process file

## ⚙️ Configuration Options

### Security Thresholds
```javascript
ALERT_THRESHOLDS: {
  PUBLIC_FILES: 5,      // Alert if more than 5 public files
  EXTERNAL_SHARES: 10,  // Alert if more than 10 externally shared
  ANONYMOUS_ACCESS: 1   // Alert if any anonymous access
}
```

### Exclusions
- **Folder Exclusions**: Specify folders to skip during lockdown
- **File Type Exclusions**: Automatically skips Google Apps Script, Sites, Forms
- **Size Limits**: Deep scan skips files over 1MB

## 🔧 Troubleshooting

### Common Issues

**"TypeError: auditSheet.getUrl is not a function"**
- Fixed in current version
- Ensure you're using the corrected scripts

**"Cannot read property 'length' of undefined"**
- Iterator vs Array issue, fixed in current version

**Script timeout after 6 minutes**
- Reduce `MAX_FILES_PER_RUN` value
- Run multiple smaller batches

**API quota exceeded**
- Script includes automatic rate limiting
- Wait 24 hours for quota reset if needed

### Performance Optimization

**For Large Drives (10,000+ files):**
1. Set `MAX_FILES_PER_RUN` to 200-500
2. Run multiple batches
3. Disable `DEEP_SCAN` for faster processing
4. Focus on specific folders using `TARGET_FOLDER`

## 🛡️ Security Best Practices

### Before Running Scripts
1. **Backup Strategy**: Understand you can't easily restore sharing permissions
2. **Team Communication**: Notify team members about planned access changes
3. **Test Environment**: Test on a small folder first if possible

### During Execution
1. **Monitor Progress**: Watch console logs for errors
2. **Check Audit Logs**: Review generated spreadsheets
3. **Pause if Needed**: Scripts can be stopped and resumed

### After Execution
1. **Verify Results**: Spot-check files to ensure correct permissions
2. **Share Selectively**: Re-share only necessary files
3. **Document Changes**: Keep audit logs for compliance

## 📁 File Structure

```
google-drive-security/
├── README.md
├── google_drive_security_lockdown.js
├── google_drive_audit_script.js
├── examples/
│   ├── sample_audit_output.csv
│   └── sample_config.js
└── docs/
    ├── API_REFERENCE.md
    └── TROUBLESHOOTING.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Test thoroughly with dry runs
4. Submit a pull request with detailed description

## 📄 License

MIT License - Use at your own risk. No warranty provided.

## ⚠️ Disclaimer

These scripts make permanent changes to Google Drive permissions. The authors are not responsible for data access issues resulting from script usage. Always test in non-production environments first.

## 📞 Support

- **Issues**: Create GitHub issues for bugs or feature requests
- **Security Concerns**: Report security issues privately
- **Documentation**: Check `/docs` folder for detailed guides

---

**Last Updated**: August 2025
**Version**: 2.0.0 (Fixed critical bugs from original release)
**Google Apps Script API**: Compatible with current Drive API v3