import { Separator } from "@/components/ui/separator";
import {
  User,
  Mail,
  Globe,
  Camera,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export function ProfileSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Profile</h3>
        <p className="text-muted-foreground leading-relaxed">
          From the profile page you can edit your basic information, change the profile picture and review your account activity.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Access to the profile</h3>
        <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <div className="flex items-start gap-3">
            <User className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                How to access the profile
              </h4>
              <div className="bg-background/80 p-3 rounded border space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">1.</span>
                  <span className="text-sm">
                    Click on your profile picture in the top bar
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">2.</span>
                  <span className="text-sm">
                    Select "Profile" from the dropdown menu
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Edit basic information</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                  Name
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  The name that will appear in the profile and in the comments
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>How to edit:</strong>
                  </p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li> Click the "Edit" button next to your name</li>
                      <li> Enter the new name</li>
                    <li> Click "Save"</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-blue-500 pr-4 bg-blue-50 dark:bg-blue-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                  Email
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  The email address used for login and receiving notifications
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>Important notes:</strong>
                  </p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li> You can change the email from the same edit page</li>
                    <li> Make sure the new email is not used by another account</li>
                    <li>
                      {" "}
                      You will need to use the new email when logging in next
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-purple-500 pr-4 bg-purple-50 dark:bg-purple-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">
                  Language
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Language of the system interface and notifications
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>Available languages:</strong>
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted p-2 rounded"> Arabic</div>
                    <div className="bg-muted p-2 rounded"> English</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Profile picture</h3>
        <div className="border-2 border-indigo-500/30 rounded-lg p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
          <div className="flex items-start gap-3">
            <Camera className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-indigo-700 dark:text-indigo-300">
                Upload or change the picture
              </h4>
              <div className="bg-background/80 p-3 rounded border space-y-2 mb-3">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-indigo-600 text-sm">1.</span>
                  <span className="text-sm">
                      From the profile page click the camera icon above your picture
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-indigo-600 text-sm">2.</span>
                  <span className="text-sm">
                    Select an image from your device (JPG, PNG, or GIF)
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-indigo-600 text-sm">3.</span>
                  <span className="text-sm">
                    The image will be uploaded and your profile will be updated automatically
                  </span>
                </div>
              </div>
              <div className="bg-background p-3 rounded border">
                <p className="text-sm mb-2">
                  <strong>Image requirements:</strong>
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li> Maximum size: 5MB</li>
                  <li> Supported types: JPG, PNG, GIF, WebP</li>
                  <li> It is recommended to use a square image for the best result</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Change password</h3>
        <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-red-700 dark:text-red-300">
                Update password
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                It is important to update your password regularly to keep your account secure
              </p>
              <div className="bg-background/80 p-3 rounded border space-y-2 mb-3">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-red-600 text-sm">1.</span>
                  <span className="text-sm">
                    From the profile page go to the "Password" tab
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-red-600 text-sm">2.</span>
                  <span className="text-sm">Enter the current password</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-red-600 text-sm">3.</span>
                  <span className="text-sm">
                    Enter the new password twice
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-red-600 text-sm">4.</span>
                  <span className="text-sm">Click "Change password"</span>
                </div>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded border border-amber-200 dark:border-amber-800">
                <p className="text-sm mb-2">
                  <strong className="text-amber-700 dark:text-amber-400">
                    {" "}
                      Password requirements:
                  </strong>
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li> At least 8 characters</li>
                  <li> Contains uppercase and lowercase letters</li>
                  <li> Contains numbers</li>
                  <li> It is recommended to use special characters (@#$%!)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Login activity log</h3>
        <div className="border-2 border-slate-500/30 rounded-lg p-4 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950">
          <div className="flex items-start gap-3">
            <Clock className="w-6 h-6 text-slate-600 dark:text-slate-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">
                Review account activity
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Displays all login attempts to your account with detailed information
              </p>
              <div className="bg-background p-3 rounded border mb-3">
                <p className="text-sm mb-2">
                  <strong>Information displayed:</strong>
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="bg-muted p-2 rounded text-sm">
                    {" "}
                    Date and time
                  </div>
                  <div className="bg-muted p-2 rounded text-sm"> IP address</div>
                  <div className="bg-muted p-2 rounded text-sm">
                    {" "}
                    Device type and browser
                  </div>
                  <div className="bg-muted p-2 rounded text-sm">
                    / Success or failure
                  </div>
                </div>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded border border-red-200 dark:border-red-800">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">
                      {" "}
                        Security alert
                    </p>
                    <p className="text-xs text-muted-foreground">
                      If you see suspicious login attempts or from devices you don't know except your password
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Frequently asked questions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Can I change the username</h4>
            <p className="text-sm text-muted-foreground">
              There is no separate "username" - you can only edit "Name" which will appear in the profile. The email is the unique account identifier.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                What happens when I change the email
            </h4>
            <p className="text-sm text-muted-foreground">
              When you change the email you will need to use the new email for logging in next. All notifications will be sent to the new email.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Is the profile picture saved securely</h4>
            <p className="text-sm text-muted-foreground">
              Yes, the profile picture is uploaded to a secure and separate folder from your regular files and cannot be accessed by anyone except through your account.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                How often should I change my password
            </h4>
            <p className="text-sm text-muted-foreground">
              We recommend changing your password every 3-6 months or immediately if you suspect someone may know it.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
