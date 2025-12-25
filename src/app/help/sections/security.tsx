import { Separator } from '@/components/ui/separator'
import { Shield, Lock, Key, Clock, AlertTriangle, History, Eye, LogOut, CheckCircle2, XCircle } from 'lucide-react'

export function SecuritySection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Security and privacy</h3>
        <p className="text-muted-foreground leading-relaxed">
          Protecting your account and files is our priority - learn about the security features available to you.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Password</h3>
        <div className="space-y-3">
          <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
            <div className="flex items-start gap-3">
              <Lock className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">Change password</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  You can change your password from the profile page
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">1.</span>
                    <span className="text-sm">Go to the profile page</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">2.</span>
                    <span className="text-sm">Go to the "Change password" section</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">3.</span>
                    <span className="text-sm">Enter the current and new password</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">4.</span>
                    <span className="text-sm">Save the changes</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-amber-500/30 rounded-lg p-4 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950">
            <div className="flex items-start gap-3">
              <Key className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">Strong password requirements</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  The password must contain:
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      <span className="text-sm">8 characters minimum</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span className="text-sm">At least one uppercase letter (A-Z)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span className="text-sm">At least one lowercase letter (a-z)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span className="text-sm">At least one number (0-9)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span className="text-sm">At least one special character (!@#$%^&*)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex items-start gap-3">
              <History className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">Password history</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  The system saves the previous password history to prevent weak passwords from being reused
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    You cannot use a password that you have used recently
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Login history</h3>
        <div className="border-2 border-indigo-500/30 rounded-lg p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
          <div className="flex items-start gap-3">
            <Eye className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">Activity monitoring</h4>
              <p className="text-sm text-muted-foreground mb-3">
                You can review all login attempts for your account from the profile page
              </p>
              <div className="bg-background/80 p-3 rounded border space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-1">Available information:</p>
                  <ul className="text-sm space-y-1">
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                          <span>Attempt date and time</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>Used IP address</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>Device and browser</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>Attempt status (succeeded or failed)</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="mt-2 bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-200 dark:border-red-800">
                <p className="text-xs text-red-700 dark:text-red-400">
                   <strong>Warning:</strong> If you notice suspicious login attempts immediately
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Session settings</h3>
        <div className="space-y-3">
          <div className="border-2 border-green-500/30 rounded-lg p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">Session timeout</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  You can set the duration of your account being logged in without activity
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2"><strong>Default setting:</strong></p>
                  <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded">
                    <p className="text-sm"> 30 minutes of inactivity</p>
                  </div>
                  <p className="text-xs mt-2 text-muted-foreground">
                    This can be modified from: Security settings Session timeout
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-orange-500/30 rounded-lg p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
            <div className="flex items-start gap-3">
              <LogOut className="w-6 h-6 text-orange-600 dark:text-orange-400 shrink-0" />
              <div className="flex-1">
                      <h4 className="font-semibold mb-2 text-orange-700 dark:text-orange-300">Automatic logout</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  When the session timeout is reached you will be automatically logged out to keep your account secure
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    You will receive a notification before two minutes of the session timeout
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Security notifications</h3>
        <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950 dark:to-rose-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">Login notifications</h4>
              <p className="text-sm text-muted-foreground mb-3">
                You will receive notifications when you log in from new devices or websites
              </p>
              <div className="bg-background/80 p-3 rounded border space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-sm"><strong>Default setting:</strong> Enabled </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-sm"><strong>Control:</strong> From Security settings Login notifications</span>
                </div>
              </div>
              <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 p-2 rounded border border-amber-200 dark:border-amber-800">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  We recommend keeping this feature enabled to protect your account
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Security tips</h3>
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950 p-5 rounded-lg border">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Use a strong and unique password:</strong> Do not use the same password on multiple websites
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Change your password regularly:</strong> We recommend changing it every 3-6 months
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Review login history:</strong> Regularly check for suspicious activity
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Do not share your login data:</strong> Your account information is personal and should not be shared
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Logout from shared devices:</strong> Do not forget to logout when using a public device
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Common questions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Does the system support two-factor authentication (2FA)</h4>
            <p className="text-sm text-muted-foreground">
              The infrastructure is present (TwoFactorCode model) but the feature is not enabled in the interface currently.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">What to do if you forget your password</h4>
            <p className="text-sm text-muted-foreground">
              Use the "Forgot password" option on the login page to reset it through email.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Can I logout from all devices</h4>
            <p className="text-sm text-muted-foreground">
              Currently you need to logout from each device separately. Or you can change your password to end all sessions.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">How to protect my files from unauthorized access</h4>
            <p className="text-sm text-muted-foreground">
              Use share permissions carefully. Review shared links regularly and use a strong password for your account.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
