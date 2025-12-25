"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { 
  Settings, 
  Shield, 
  Mail, 
  Database, 
  Loader2,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle
} from "lucide-react"
import { toast } from "sonner"

interface SystemSettings {
  // Security Settings - Login Attempts
  'security.maxLoginAttempts': number
  'security.accountLockoutDuration': number // minutes
  
  // Security Settings - Password Policy
  'security.enforceStrongPasswords': boolean
  'security.passwordExpiryDays': number // 0 = never expire
  'security.passwordHistoryCount': number // prevent reusing last X passwords
  
  // Security Settings - Authentication
  'security.requireEmailVerification': boolean
  'security.allowPasswordReset': boolean
  'security.enable2FA': boolean
  
  // Security Settings - Alerts
  'security.suspiciousLoginAlerts': boolean
  
  // Upload Settings  
  'upload.maxFileSize': number
  'upload.allowedFileTypes': string[]
  'upload.virusScanEnabled': boolean
  'upload.autoGenerateThumbnails': boolean
  
  // Email Settings
  'email.smtpHost': string
  'email.smtpPort': number
  'email.smtpUser': string
  'email.smtpPassword': string
  'email.smtpSecure': boolean
  'email.fromAddress': string
  'email.fromName': string
  
  // Storage Settings
  'storage.defaultQuotaGB': number
  'storage.maxQuotaGB': number
  'storage.autoCleanupDays': number
  
  // General Settings
  'general.siteName': string
  'general.siteDescription': string
  'general.maintenanceMode': boolean
  'general.registrationEnabled': boolean
  'general.defaultLanguage': string
  'general.defaultTimezone': string
  'general.defaultCalendarType': string
  'general.dateFormat': string
  'general.timeFormat': string
}

export default function SystemSettings() {
  const [settings, setSettings] = useState<Partial<SystemSettings>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState("general")

  // Load settings
  const loadSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/settings')
      if (!response.ok) throw new Error('Failed to load settings')
      
      const data = await response.json()
      setSettings(data.settings || {})
    } catch (error) {
      toast.error('Failed to load system settings')
      console.error('Error loading settings:', error)
    } finally {
      setLoading(false)
    }
  }

  // Save settings
  const saveSettings = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      })

      if (!response.ok) throw new Error('Failed to save settings')
      
      toast.success('Settings saved successfully')
    } catch (error) {
      toast.error('Failed to save settings')
      console.error('Error saving settings:', error)
    } finally {
      setSaving(false)
    }
  }

  // Update setting
  const updateSetting = (key: keyof SystemSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  // Format file size
  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Byte'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  useEffect(() => {
    loadSettings()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="mr-2">Loading settings...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6" dir="ltr">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-left">
          <h2 className="text-xl font-semibold">System settings</h2>
          <p className="text-sm text-muted-foreground">
            Manage general system settings and security
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={saveSettings} disabled={saving} className="gap-2">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save changes
              </>
            )}
          </Button>
          
          <Button variant="outline" onClick={loadSettings} disabled={loading} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Reload
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} dir="ltr">
        <TabsList className="grid w-full grid-cols-4" dir="ltr">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card dir="ltr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-left">
                <Settings className="h-5 w-5" />
                General settings
              </CardTitle>
              <CardDescription className="text-left">
                General settings for the system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Site Name */}
              <div className="text-left">
                <Label htmlFor="siteName" className="text-left pb-2">Site name</Label>
                <Input
                  id="siteName"
                  value={settings['general.siteName'] || ''}
                  onChange={(e) => updateSetting('general.siteName', e.target.value)}
                  placeholder="Platinum Drive"
                  className="text-left"
                />
              </div>

              {/* Site Description */}
              <div className="text-left">
                <Label htmlFor="siteDescription" className="text-left pb-2">Site description</Label>
                <Textarea
                  id="siteDescription"
                  value={settings['general.siteDescription'] || ''}
                  onChange={(e) => updateSetting('general.siteDescription', e.target.value)}
                  placeholder="Cloud storage and file sharing platform"
                  className="text-left min-h-[80px]"
                />
              </div>

              {/* Maintenance Mode */}
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['general.maintenanceMode'] === true}
                    onCheckedChange={(checked) => updateSetting('general.maintenanceMode', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <Label>Maintenance mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Enabling maintenance mode prevents access to the site temporarily
                    </p>
                  </div>
                </div>
                
                {/* Warning when maintenance mode is active */}
                {settings['general.maintenanceMode'] === true && (
                  <div className="flex items-start gap-3 rounded-lg bg-orange-500/10 border border-orange-500/20 p-4">
                    <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-orange-500">
                        Maintenance mode is currently enabled
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Normal users cannot access the site. Only administrators can login.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Registration Enabled */}
              <div className="flex items-center justify-between rounded-lg border p-4">
                <Switch
                  checked={settings['general.registrationEnabled'] === true}
                  onCheckedChange={(checked) => updateSetting('general.registrationEnabled', checked)}
                />
                <div className="space-y-0.5 text-left flex-1 ml-4">
                  <div className="flex items-center gap-2">
                    <Label>Allow new users to create new accounts in the system</Label>
                    {settings['general.registrationEnabled'] === true && (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    When disabled, new users will not be able to register
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-4">
          <Card dir="ltr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-left">
                <Shield className="h-5 w-5" />
                Security settings
              </CardTitle>
              <CardDescription className="text-left">
                Security settings for the system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Login Attempts Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-left">Login attempts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="text-left">
                    <Label htmlFor="maxLoginAttempts" className="text-left pb-2">Allowed login attempts</Label>
                    <Input
                      id="maxLoginAttempts"
                      type="number"
                      min="3"
                      max="10"
                      value={settings['security.maxLoginAttempts'] || 5}
                      onChange={(e) => updateSetting('security.maxLoginAttempts', parseInt(e.target.value))}
                      className="text-left"
                    />
                    <p className="text-xs text-muted-foreground mt-1 text-left">
                      Number of incorrect login attempts before account lockout
                    </p>
                  </div>
                  
                  <div className="text-left">
                    <Label htmlFor="lockoutDuration" className="text-left pb-2">Lockout duration (in minutes)</Label>
                    <Input
                      id="lockoutDuration"
                      type="number"
                      min="15"
                      max="1440"
                      value={settings['security.accountLockoutDuration'] || 30}
                      onChange={(e) => updateSetting('security.accountLockoutDuration', parseInt(e.target.value))}
                      className="text-left"
                    />
                    <p className="text-xs text-muted-foreground mt-1 text-left">
                      Account lockout duration after exceeding login attempts
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Password Policy Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-left">Password policy</h3>
                
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['security.enforceStrongPasswords'] !== false}
                    onCheckedChange={(checked) => updateSetting('security.enforceStrongPasswords', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <Label>Enforce strong passwords</Label>
                    <p className="text-sm text-muted-foreground">
                      Password must be at least 8 characters long, contain uppercase and lowercase letters, numbers, and symbols
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="text-left">
                    <div className="flex items-center gap-2 mb-2">
                      <Label htmlFor="passwordExpiry" className="text-left">Password expiry (in days)</Label>
                      <Badge variant="secondary" className="text-xs">Soon</Badge>
                    </div>
                    <Input
                      id="passwordExpiry"
                      type="number"
                      min="0"
                      max="365"
                      value={settings['security.passwordExpiryDays'] || 0}
                      onChange={(e) => updateSetting('security.passwordExpiryDays', parseInt(e.target.value))}
                      className="text-left"
                    />
                    <p className="text-xs text-muted-foreground mt-1 text-left">
                      0 = No expiry
                    </p>
                  </div>

                  <div className="text-left">
                    <Label htmlFor="passwordHistory" className="text-left pb-2">Prevent password reuse</Label>
                    <Input
                      id="passwordHistory"
                      type="number"
                      min="0"
                      max="10"
                      value={settings['security.passwordHistoryCount'] || 3}
                      onChange={(e) => updateSetting('security.passwordHistoryCount', parseInt(e.target.value))}
                      className="text-left"
                    />
                    <p className="text-xs text-muted-foreground mt-1 text-left">
                      Number of previous passwords that cannot be reused
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Authentication & Verification Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-left">Authentication and verification</h3>
                
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['security.requireEmailVerification'] !== false}
                    onCheckedChange={(checked) => updateSetting('security.requireEmailVerification', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <Label>Require email verification</Label>
                    <p className="text-sm text-muted-foreground">
                      New users must verify their email before logging in
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['security.allowPasswordReset'] !== false}
                    onCheckedChange={(checked) => updateSetting('security.allowPasswordReset', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <Label>Allow password reset</Label>
                    <p className="text-sm text-muted-foreground">
                      Users can reset their password through email
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['security.enable2FA'] !== false}
                    onCheckedChange={(checked) => updateSetting('security.enable2FA', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <div className="flex items-center gap-2">
                      <Label>Enable 2FA (Two-Factor Authentication)</Label>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Allow users to enable 2FA for their accounts (can be enforced by the admin)
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Security Alerts Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-left">Security alerts</h3>
                
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['security.suspiciousLoginAlerts'] !== false}
                    onCheckedChange={(checked) => updateSetting('security.suspiciousLoginAlerts', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <Label>Suspicious login alerts</Label>
                    <p className="text-sm text-muted-foreground">
                      Sending alert to users when suspicious login attempts are detected from unusual devices or locations
                    </p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* Storage Settings */}
        <TabsContent value="storage" className="space-y-4">
          <Card dir="ltr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-left">
                <Database className="h-5 w-5" />
                Storage settings
              </CardTitle>
              <CardDescription className="text-left">
                Manage storage space, quotas, and file types
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-left">
                  <Label htmlFor="defaultQuota" className="text-left pb-2">Default quota (GB)</Label>
                  <Input
                    id="defaultQuota"
                    type="number"
                    min="1"
                    max="1000"
                    value={settings['storage.defaultQuotaGB'] || 10}
                    onChange={(e) => updateSetting('storage.defaultQuotaGB', parseInt(e.target.value))}
                    className="text-left"
                  />
                </div>
                
                <div className="text-left">
                  <Label htmlFor="maxQuota" className="text-left pb-2">Maximum quota (GB)</Label>
                  <Input
                    id="maxQuota"
                    type="number"
                    min="10"
                    max="10000"
                    value={settings['storage.maxQuotaGB'] || 100}
                    onChange={(e) => updateSetting('storage.maxQuotaGB', parseInt(e.target.value))}
                    className="text-left"
                  />
                </div>
              </div>

              <div className="text-left">
                <Label htmlFor="maxFileSize" className="text-left pb-2">Maximum file size (MB)</Label>
                <Input
                  id="maxFileSize"
                  type="number"
                  min="1"
                  max="5000"
                  value={settings['upload.maxFileSize'] || 100}
                  onChange={(e) => updateSetting('upload.maxFileSize', parseInt(e.target.value))}
                  className="text-left"
                />
                <p className="text-xs text-muted-foreground mt-1 text-left">
                  Current size: {formatFileSize((settings['upload.maxFileSize'] || 100) * 1024 * 1024)}
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                {/* Auto Generate Thumbnails */}
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={settings['upload.autoGenerateThumbnails'] === true}
                    onCheckedChange={(checked) => updateSetting('upload.autoGenerateThumbnails', checked)}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <Label>Enforce auto generation of thumbnails</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically generate thumbnails for uploaded images and videos at the system level
                    </p>
                  </div>
                </div>

                {/* Virus Scan - Disabled */}
                <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50/50 dark:bg-orange-950/20 p-4 opacity-60">
                  <Switch
                    checked={false}
                    disabled={true}
                  />
                  <div className="space-y-0.5 text-left flex-1 ml-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-300">
                        معطل
                      </Badge>
                      <Label className="text-orange-900 dark:text-orange-100 font-medium">Virus scan</Label>
                    </div>
                    <p className="text-xs text-orange-800 dark:text-orange-200">
                      🔒 Contact the developer to enable this feature due to its sensitivity
                    </p>
                    <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                      This feature requires integration with an external virus scanning service (ClamAV)
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-4">
          <Card dir="ltr">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-left">
                <Mail className="h-5 w-5" />
                Email settings
              </CardTitle>
              <CardDescription className="text-left">
                SMTP settings and email sending
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-left">
                  <Label htmlFor="smtpHost" className="text-left mb-2">SMTP server</Label>
                  <Input
                    id="smtpHost"
                    value={settings['email.smtpHost'] || ''}
                    onChange={(e) => updateSetting('email.smtpHost', e.target.value)}
                    placeholder="smtp.gmail.com"
                    className="text-left"
                  />
                </div>
                
                <div className="text-left">
                  <Label htmlFor="smtpPort" className="text-left mb-2">SMTP port</Label>
                  <Input
                    id="smtpPort"
                    type="number"
                    value={settings['email.smtpPort'] || 587}
                    onChange={(e) => updateSetting('email.smtpPort', parseInt(e.target.value))}
                    className="text-left"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-left">
                  <Label htmlFor="smtpUser" className="text-left mb-2">SMTP username</Label>
                  <Input
                    id="smtpUser"
                    type="email"
                    value={settings['email.smtpUser'] || ''}
                    onChange={(e) => updateSetting('email.smtpUser', e.target.value)}
                    placeholder="your-email@gmail.com"
                    className="text-left"
                  />
                </div>

                <div className="text-left">
                  <Label htmlFor="smtpPassword" className="text-left mb-2">SMTP password</Label>
                  <Input
                    id="smtpPassword"
                    type="password"
                    value={settings['email.smtpPassword'] || ''}
                    onChange={(e) => updateSetting('email.smtpPassword', e.target.value)}
                    placeholder="••••••••••••••••"
                    className="text-left"
                  />
                  <p className="text-xs text-muted-foreground mt-1 text-left">
                    Use your application password from your security settings
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-left">
                  <Label htmlFor="fromAddress" className="text-left mb-2">Sender address</Label>
                  <Input
                    id="fromAddress"
                    type="email"
                    value={settings['email.fromAddress'] || ''}
                    onChange={(e) => updateSetting('email.fromAddress', e.target.value)}
                    placeholder="noreply@platinumdrive.com"
                    className="text-left"
                  />
                </div>
                
                <div className="text-left">
                  <Label htmlFor="fromName" className="text-left mb-2">Sender name</Label>
                  <Input
                    id="fromName"
                    value={settings['email.fromName'] || ''}
                    onChange={(e) => updateSetting('email.fromName', e.target.value)}
                    placeholder="Platinum Drive"
                    className="text-left"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <Switch
                  checked={settings['email.smtpSecure'] !== false}
                  onCheckedChange={(checked) => updateSetting('email.smtpSecure', checked)}
                />
                <div className="space-y-0.5 text-left flex-1 ml-4">
                  <Label>Secure Connection (TLS/SSL)</Label>
                  <p className="text-sm text-muted-foreground">
                    Use encrypted connection with mail server
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}