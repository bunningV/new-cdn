import { Separator } from "@/components/ui/separator";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Smartphone,
  AlertTriangle,
} from "lucide-react";

export function LoginSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Login to your account</h3>
        <p className="text-muted-foreground leading-relaxed">
          After creating your account, you can login to access your files from anywhere and at any time. Keep your login credentials safe.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">How to login</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              1
            </div>
            <div>
              <h4 className="font-semibold mb-1">Open the login page</h4>
              <p className="text-sm text-muted-foreground">
                Click the "Login" button on the homepage or go directly to
                /sign-in
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              2
            </div>
            <div>
              <h4 className="font-semibold mb-1">Enter your login credentials</h4>
              <div className="space-y-3 mt-2">
                <div className="flex items-start gap-2 bg-muted p-3 rounded-lg">
                  <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-sm">
                      Email
                    </div>
                    <div className="text-xs text-muted-foreground">
                      The email you used when registering
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-muted p-3 rounded-lg">
                  <Lock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-sm">Password</div>
                    <div className="text-xs text-muted-foreground">
                      Your secret password
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              3
            </div>
            <div>
              <h4 className="font-semibold mb-1">Select "Remember me" (optional)</h4>
              <p className="text-sm text-muted-foreground">
                If you are using your personal device, you can enable the "Remember me" option to stay logged in for a longer period
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              4
            </div>
            <div>
              <h4 className="font-semibold mb-1">Click the "Login" button</h4>
              <p className="text-sm text-muted-foreground">
                You will be redirected directly to the dashboard where you can access all your files
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Forgot your password?</h3>
        <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
          <p className="font-semibold mb-3 text-amber-900 dark:text-amber-100">
            Don't worry! You can easily recover your account:
          </p>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="font-bold text-amber-700 dark:text-amber-400">
                1.
              </div>
              <p className="text-sm">
                Click the "Forgot password?" link on the login page
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="font-bold text-amber-700 dark:text-amber-400">
                2.
              </div>
              <p className="text-sm">Enter your registered email</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="font-bold text-amber-700 dark:text-amber-400">
                3.
              </div>
              <p className="text-sm">
                Open the email we sent you and click the reset password link
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="font-bold text-amber-700 dark:text-amber-400">
                4.
              </div>
              <p className="text-sm">Enter a new strong password and confirm it</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="font-bold text-amber-700 dark:text-amber-400">
                5.
              </div>
              <p className="text-sm">
                You can now login using the new password
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Two-Factor Authentication (2FA)</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-primary shrink-0" />
            <div>
                <h4 className="font-semibold mb-2">What is Two-Factor Authentication?</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Two-Factor Authentication is an additional security layer that protects your account. Even if someone gets your password, they cannot login without the verification code sent to your phone or authentication app.
              </p>
            </div>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              How to enable Two-Factor Authentication
            </h4>
            <ol className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="font-semibold">1.</span>
                <span>After logging in, go to Settings → Security</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">2.</span>
                <span>Click the "Enable Two-Factor Authentication" button</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">3.</span>
                <span>Select the verification method (authentication app or text message)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">4.</span>
                <span>Follow the instructions to complete the setup</span>
              </li>
            </ol>
          </div>

          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <p className="text-sm font-semibold text-green-700 dark:text-green-300">
              💡 We strongly recommend enabling Two-Factor Authentication to protect your account and files from unauthorized access
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Login from different devices</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">💻 Computer</h4>
            <p className="text-sm text-muted-foreground">
              Open the browser (Chrome, Firefox, Edge) and go to the website. Full experience with all features.
            </p>
          </div>
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">📱 Mobile Phone</h4>
            <p className="text-sm text-muted-foreground">
              Use the mobile browser to access your account. The website is responsive and works perfectly on small screens.
            </p>
          </div>
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">💼 Work Device</h4>
            <p className="text-sm text-muted-foreground">
              You can login from any device. Remember to logout when you are done to keep your account secure.
            </p>
          </div>
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">🌐 Public Devices</h4>
            <p className="text-sm text-muted-foreground">
              Avoid the "Remember me" option on public devices, and always logout when you are done.
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Common login problems and solutions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-red-500 pl-4">
            <h4 className="font-semibold mb-2 text-red-600 dark:text-red-400">
              ❌ "The email or password is incorrect"
            </h4>
            <p className="text-sm text-muted-foreground">
              <strong>Solution:</strong> Check that you are typing the email correctly without spaces. Make sure Caps Lock is disabled. If you forgot your password, use the "Forgot password?" option.
            </p>
          </div>

          <div className="border-l-4 border-red-500 pl-4">
            <h4 className="font-semibold mb-2 text-red-600 dark:text-red-400">
              ❌ "Your account is not activated"
            </h4>
            <p className="text-sm text-muted-foreground">
              <strong>Solution:</strong> Check your email and open the confirmation email we sent you when you registered. If you don't find it, you can request a new email.
            </p>
          </div>

          <div className="border-l-4 border-red-500 pl-4">
            <h4 className="font-semibold mb-2 text-red-600 dark:text-red-400">
              ❌ "Your account is temporarily suspended"
            </h4>
            <p className="text-sm text-muted-foreground">
              <strong>Solution:</strong> This happens after several failed login attempts to protect your account. Wait 15 minutes and try again, or use the "Forgot password?" option.
            </p>
          </div>

          <div className="border-l-4 border-red-500 pl-4">
            <h4 className="font-semibold mb-2 text-red-600 dark:text-red-400">
              ❌ "Two-Factor Authentication error"
            </h4>
            <p className="text-sm text-muted-foreground">
              <strong>Solution:</strong> Check that your phone time is correct and automatically set. Use the current code from the authentication app and not the old one. If you lose access to the authentication app, use the backup
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section className="bg-primary/5 p-5 rounded-lg">
        <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Important security tips
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <p>Never share your password with anyone, even with support staff</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <p>Use a strong and unique password that you don't use on other websites</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <p>Enable Two-Factor Authentication for additional protection</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <p>Always logout when using public or shared devices</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <p>Review your connected devices regularly from the Security page</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <p>
              Beware of suspicious email messages that ask for your login information
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Common questions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              How often should I change my password?
            </h4>
            <p className="text-sm text-muted-foreground">
              We recommend changing your password every 3-6 months, or immediately if you suspect someone may know it.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                Can I login from multiple devices at the same time?
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, you can login from multiple devices at the same time. You can review and manage your connected devices from the Security page.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              What happens if I forget my email?
            </h4>
            <p className="text-sm text-muted-foreground">
              Contact the support team with your identification proof to help you recover your account.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
