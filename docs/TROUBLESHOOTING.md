# Troubleshooting Guide

## Common Errors and Solutions

### Script Execution Errors

#### "TypeError: auditSheet.getUrl is not a function"
**Cause:** Bug in older versions of the script
**Solution:** 
- Use the latest version of the scripts
- The issue has been fixed in the current version

#### "Cannot read property 'length' of undefined"
**Cause:** Iterator vs Array confusion in older versions
**Solution:**
- Update to the latest script version
- This bug has been resolved

#### "Script timeout after 6 minutes"
**Cause:** Processing too many files at once
**Solution:**
```javascript
// Reduce the batch size
const CONFIG = {
  MAX_FILES_PER_RUN: 200, // Reduced from 500
  // ... other settings
};
```

#### "Exception: Service invoked too many times"
**Cause:** Google Apps Script API quota exceeded
**Solution:**
- Wait 24 hours for quota reset
- Reduce `MAX_FILES_PER_RUN`
- Add longer delays between operations

### Permission Issues

#### "Insufficient permissions to access file"
**Cause:** Script doesn't have proper Drive permissions
**Solution:**
1. Delete current authorization: Script Editor → Resources → Cloud Platform project → IAM & Admin → Service accounts
2. Re-run the script and grant permissions again
3. Make sure to click "Advanced" → "Go to project (unsafe)" → "Allow"

#### "Cannot remove sharing permissions"
**Cause:** File has special sharing restrictions or you're not the owner
**Solution:**
- Files will be logged as errors in audit sheet
- Review these files manually
- Some Google Workspace files can't be modified by scripts

### Performance Issues

#### Slow execution with large drives
**Solutions:**
1. **Reduce batch size:**
   ```javascript
   MAX_FILES_PER_RUN: 100
   ```

2. **Disable deep scanning:**
   ```javascript
   DEEP_SCAN: false
   ```

3. **Target specific folders:**
   ```javascript
   TARGET_FOLDER: "Important Documents"
   ```

#### Out of memory errors
**Cause:** Processing too much data at once
**Solution:**
- Reduce `MAX_FILES_PER_RUN` to 50-100
- Run multiple smaller batches
- Clear browser cache and reload Apps Script

### File Access Issues

#### "Cannot access file properties"
**Cause:** File type is incompatible or corrupted
**Solution:**
- These files are automatically skipped
- Check the audit log for details
- Files are logged with "SKIPPED_PROBLEMATIC_FILE_TYPE"

#### "File not found" errors
**Cause:** Files moved or deleted during script execution
**Solution:**
- Normal occurrence, files are logged as errors
- Re-run script if needed
- Check audit sheet for affected files

### Google Apps Script Platform Issues

#### "Service temporarily unavailable"
**Cause:** Google Apps Script platform issues
**Solution:**
- Wait 10-30 minutes and try again
- Check [Google Workspace Status](https://www.google.com/appsstatus/)
- Try running from different browser or incognito mode

#### "Script editor won't load"
**Solutions:**
1. Clear browser cache
2. Try incognito/private browsing mode
3. Use different browser (Chrome recommended)
4. Disable browser extensions temporarily

## Debugging Tips

### Enable Detailed Logging
Add this to your script for more detailed logs:
```javascript
function debugFile(file) {
  console.log(`File: ${file.getName()}`);
  console.log(`ID: ${file.getId()}`);
  console.log(`Type: ${file.getBlob().getContentType()}`);
  console.log(`Access: ${file.getSharingAccess()}`);
  console.log(`Permission: ${file.getSharingPermission()}`);
}
```

### Check Audit Sheets
Always review the generated audit sheets:
- Look for patterns in error messages
- Identify problematic file types
- Track which files were modified

### Test with Small Batches
Start with very small numbers:
```javascript
MAX_FILES_PER_RUN: 5  // For testing
```

## Getting Help

### Before Asking for Help
1. Check this troubleshooting guide
2. Review the audit sheet for error patterns
3. Try the test functions first
4. Note the exact error message

### Information to Include
- Exact error message
- Which script you're using (audit vs lockdown)
- Your configuration settings
- Number of files in your Drive
- Browser and version

### Where to Get Help
- Create an issue on GitHub with detailed information
- Include screenshots of error messages
- Describe what you were trying to do

## Prevention

### Best Practices
1. **Always test first** with small batches
2. **Review audit results** before taking action
3. **Keep backups** of important sharing configurations
4. **Run during off-hours** to avoid API limits
5. **Monitor execution logs** for warnings

### Regular Maintenance
- Clean up old audit sheets periodically
- Update scripts to latest versions
- Review and update configuration settings
- Test scripts after Google Apps Script updates