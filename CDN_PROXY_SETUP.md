# CDN Proxy Setup Guide

## Overview

This system allows you to **mask the CDN domain** while still storing files on the CDN. Files are stored on `https://cdn.it-cg.group` but served through your own domain (e.g., `https://yourdomain.com`).

## How It Works

### Current Flow
1. **File Upload**: Files are uploaded to CDN (`https://cdn.it-cg.group/mysterybox/uploads/...`)
2. **Storage**: Full CDN URL is saved in database (`storageKey` field)
3. **File Access**: When users access files, they go through your domain:
   - Preview: `/api/files/{id}/preview` → Proxies from CDN
   - Download: `/api/files/{id}/download` → Proxies from CDN
   - Direct Proxy: `/api/files/{id}/proxy` → Available for direct use

### Benefits
- ✅ **Domain Masking**: Users see your domain, not the CDN
- ✅ **Access Control**: All requests go through your authentication
- ✅ **Security**: CDN URLs are hidden from users
- ✅ **Caching**: Proper cache headers for performance
- ✅ **Backward Compatible**: Works with both CDN and local storage

## Implementation Details

### Files Created/Modified

1. **`src/lib/utils/cdn-proxy.ts`**
   - Utility functions for CDN URL handling
   - `getProxyUrl()` - Convert file ID to proxy URL
   - `extractCdnPath()` - Extract path from CDN URL
   - `isCdnUrl()` - Check if URL is a CDN URL

2. **`src/app/api/files/[id]/proxy/route.ts`** (NEW)
   - New proxy endpoint for serving files
   - Fetches from CDN and streams through your domain
   - Maintains access control and proper headers

3. **`src/app/api/files/[id]/preview/route.ts`** (MODIFIED)
   - Changed from redirect to proxy
   - Files now served through your domain

4. **`src/app/api/files/[id]/download/route.ts`** (MODIFIED)
   - Changed from redirect to proxy
   - Downloads now served through your domain

## Configuration Steps

### Step 1: Verify CDN Storage
Ensure files are being uploaded to CDN correctly:
- Check FTP configuration in database
- Verify `storageKey` contains full CDN URLs (starts with `http://` or `https://`)

### Step 2: Test Proxy Endpoints
Test the proxy functionality:

```bash
# Test preview endpoint (requires authentication)
curl -H "Cookie: your-session-cookie" \
  https://yourdomain.com/api/files/{fileId}/preview

# Test download endpoint (requires authentication)
curl -H "Cookie: your-session-cookie" \
  https://yourdomain.com/api/files/{fileId}/download

# Test proxy endpoint (requires authentication)
curl -H "Cookie: your-session-cookie" \
  https://yourdomain.com/api/files/{fileId}/proxy
```

### Step 3: Verify Frontend Integration
The frontend already uses the preview/download endpoints, so no changes needed:
- `FilePreviewDialog` uses `/api/files/{id}/preview`
- Download buttons use `/api/files/{id}/download`
- Both now automatically proxy through your domain

### Step 4: Optional - Environment Variables
If you want to configure proxy behavior, you can add these to `.env`:

```env
# Optional: Custom CDN base URL (if different from default)
CDN_BASE_URL=https://cdn.it-cg.group

# Optional: Enable/disable proxy (default: enabled)
ENABLE_CDN_PROXY=true

# Optional: Proxy timeout (default: 30 seconds)
CDN_PROXY_TIMEOUT=30000
```

### Step 5: Monitor Performance
Monitor proxy performance:
- Check server logs for CDN fetch errors
- Monitor response times
- Verify cache headers are working

## Example Flow

### Before (Direct CDN Redirect)
```
User Request → /api/files/123/preview
  ↓
Redirect → https://cdn.it-cg.group/mysterybox/uploads/file.jpg
  ↓
User sees CDN domain in browser
```

### After (Proxy Through Your Domain)
```
User Request → /api/files/123/preview
  ↓
Check Authentication & Permissions
  ↓
Fetch from CDN → https://cdn.it-cg.group/mysterybox/uploads/file.jpg
  ↓
Stream through your domain → https://yourdomain.com/api/files/123/preview
  ↓
User sees your domain in browser
```

## Troubleshooting

### Issue: Files not loading through proxy
**Solution**: Check:
1. CDN URL is accessible from your server
2. Authentication is working
3. File permissions are correct
4. Server has internet access to CDN

### Issue: Slow file loading
**Solution**: 
- Check CDN response times
- Verify cache headers are set correctly
- Consider adding CDN caching layer
- Monitor server resources

### Issue: CORS errors
**Solution**: 
- Proxy endpoints already include CORS headers
- If issues persist, check browser console for specific errors

### Issue: Large files timing out
**Solution**: 
- Increase proxy timeout in code if needed
- Consider streaming for very large files
- Check server timeout settings

## Code Locations

### Proxy Implementation
- **Proxy Endpoint**: `src/app/api/files/[id]/proxy/route.ts`
- **Preview Endpoint**: `src/app/api/files/[id]/preview/route.ts`
- **Download Endpoint**: `src/app/api/files/[id]/download/route.ts`
- **Utilities**: `src/lib/utils/cdn-proxy.ts`

### Frontend Usage
- **File Preview**: `src/components/dialogs/file-preview-dialog.tsx`
- **File Cards**: `src/components/cards/file-card.tsx`
- **Download Handlers**: Various components use `/api/files/{id}/download`

## Security Considerations

1. **Authentication**: All proxy endpoints require authentication
2. **Access Control**: Brand-based access control is enforced
3. **CDN URLs**: CDN URLs are never exposed to users
4. **Error Handling**: Errors don't leak CDN information

### Network Tab Visibility

**✅ With Proxy Implementation (Recommended)**:
- **CDN URL is NOT visible** in browser's Network tab
- Users only see: `yourdomain.com/api/files/{id}/preview`
- CDN URL (`cdn.it-cg.group`) is only used server-side
- No redirects = No CDN URL exposure

**❌ Without Proxy (Current Redirect Method)**:
- **CDN URL IS visible** in browser's Network tab
- Users see redirect: `yourdomain.com/api/files/{id}/preview` → `cdn.it-cg.group/...`
- CDN domain is exposed in redirect response headers
- Network tab shows both your domain and CDN domain

### What Users See in Network Tab

**With Proxy**:
```
Request URL: https://yourdomain.com/api/files/123/preview
Status: 200 OK
Response Headers: (your domain only)
```

**Without Proxy (Redirect)**:
```
Request 1: https://yourdomain.com/api/files/123/preview
Status: 302 Redirect
Location: https://cdn.it-cg.group/mysterybox/uploads/file.jpg  ← CDN URL EXPOSED

Request 2: https://cdn.it-cg.group/mysterybox/uploads/file.jpg  ← Direct CDN access
Status: 200 OK
```

### Additional Security Benefits

1. **No Direct CDN Access**: Users can't directly access CDN URLs
2. **Access Control**: Every request goes through your authentication
3. **Rate Limiting**: Can implement rate limiting on your domain
4. **Analytics**: Track all file access through your domain
5. **Hotlink Protection**: CDN URLs are never exposed, preventing hotlinking

## Performance Notes

- **Caching**: Files are cached with `max-age=31536000` (1 year)
- **Streaming**: Large files are streamed, not buffered entirely
- **CDN Benefits**: Still get CDN performance for storage
- **Proxy Overhead**: Minimal - just a pass-through

## Future Enhancements

Possible improvements:
- [ ] Add CDN cache purging
- [ ] Implement request rate limiting
- [ ] Add analytics for proxy usage
- [ ] Support for signed URLs
- [ ] Multi-CDN support

## Notes

- Files are still stored on CDN (no migration needed)
- Database `storageKey` field still contains full CDN URLs
- Proxy is transparent to frontend code
- Works with existing file upload/download flows
- No breaking changes to existing functionality

---

**Status**: ✅ Implementation Complete - Ready for Testing

**Last Updated**: 2025-01-2

