import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle2, Mail, Lock, User, Eye } from "lucide-react";

export function RegisterSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Create a new account</h3>
        <p className="text-muted-foreground leading-relaxed">
          To start using Platinum Drive, you need to create a free account first.
          The process is simple and takes only a few minutes.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Registration steps</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              1
            </div>
            <div>
              <h4 className="font-semibold mb-1">Go to the registration page</h4>
              <p className="text-sm text-muted-foreground">
                Click the "Create account" button on the homepage or in the top navigation menu
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              2
            </div>
            <div>
              <h4 className="font-semibold mb-1">Fill in the registration form</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Enter the required information in the following fields:
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-2 bg-muted p-3 rounded-lg">
                  <User className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-sm">Full name</div>
                    <div className="text-xs text-muted-foreground">
                      Your real name (example: Ahmed Mohamed Ali)
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-muted p-3 rounded-lg">
                  <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-sm">
                      Email
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Valid email address (example: ahmed@example.com)
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-muted p-3 rounded-lg">
                  <Lock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                      <div className="font-semibold text-sm">Password</div>
                    <div className="text-xs text-muted-foreground">
                      It must be strong and secure (at least 8 characters)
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
              <h4 className="font-semibold mb-1">Confirm your email</h4>
              <p className="text-sm text-muted-foreground">
                After submitting the form, we will send you a confirmation email to your email address.
                Open the email and click the confirmation link to activate your account.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold shrink-0">
              4
            </div>
            <div>
              <h4 className="font-semibold mb-1">Start using</h4>
              <p className="text-sm text-muted-foreground">
                After confirming your email, you can login and start using all the features of Platinum Drive
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Password requirements</h3>
        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="font-semibold mb-3 text-blue-900 dark:text-blue-100">
            To protect your account, the password must contain:
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span>At least 8 characters</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span>At least one uppercase letter (A-Z)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span>At least one lowercase letter (a-z)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span>At least one number (0-9)</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span>At least one special character (!@#$%^&*...)</span>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Tips for a strong password</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Do:
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Use a combination of letters, numbers and symbols</li>
              <li>• Make it long (12 characters or more)</li>
              <li>• Use a unique password for each site</li>
              <li>• Use a password manager</li>
            </ul>
          </div>
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Avoid:
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Common passwords (123456, password)</li>
              <li>• Personal information (your name, date of birth)</li>
              <li>• Repeating the same password on different sites</li>
              <li>• Sharing your password with others</li>
            </ul>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Frequently asked questions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Is registration free?</h4>
            <p className="text-sm text-muted-foreground">
              Yes, registration is completely free. You get 5GB of free storage when you create your account.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              I didn't receive the confirmation email, what should I do?
            </h4>
            <p className="text-sm text-muted-foreground">
              Check the spam folder (Spam). If you don't find it, you can request a new confirmation email from the login page.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                Can I change my email later?
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, you can change your email later from the settings page after logging in. You will need to confirm the new email.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Is my data secure?</h4>
            <p className="text-sm text-muted-foreground">
              Yes, we use the latest encryption standards to protect your data. All personal information and passwords are fully encrypted.
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section className="bg-primary/5 p-5 rounded-lg">
        <h3 className="text-xl font-bold mb-3">Common problems and solutions</h3>
        <div className="space-y-3">
          <div className="bg-background p-3 rounded border">
            <h4 className="font-semibold text-sm mb-1 text-red-600 dark:text-red-400">
              ❌ "Email already in use"
            </h4>
            <p className="text-xs text-muted-foreground">
              <strong>Solution:</strong> This email is already in use. Try logging in or use the "Forgot password" option to recover your account.
            </p>
          </div>
          <div className="bg-background p-3 rounded border">
            <h4 className="font-semibold text-sm mb-1 text-red-600 dark:text-red-400">
              ❌ "Password is too weak"
            </h4>
            <p className="text-xs text-muted-foreground">
              <strong>Solution:</strong> Make sure all password requirements are met as mentioned above. Use uppercase and lowercase letters, numbers and symbols.
            </p>
          </div>
          <div className="bg-background p-3 rounded border">
            <h4 className="font-semibold text-sm mb-1 text-red-600 dark:text-red-400">
                ❌ "Invalid email"
            </h4>
            <p className="text-xs text-muted-foreground">
              <strong>Solution:</strong> Make sure the email is written correctly in the correct format (example: name@domain.com) without spaces or spelling errors.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
