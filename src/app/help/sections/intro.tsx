import { Separator } from "@/components/ui/separator";
import { Cloud, Shield, Zap, Users, Lock, Globe } from "lucide-react";

export function IntroSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-2xl font-bold mb-4"> Welcome to Platinum Drive</h3>
        <p className="text-muted-foreground leading-relaxed text-lg">
          Platinum Drive is a advanced programming product for managing and storing files, designed specifically to meet the needs of individuals and companies in the digital age. A comprehensive system that combines power, simplicity and security.
        </p>
      </section>

      <Separator />

      <section>
        <h4 className="text-xl font-semibold mb-3">What is Platinum Drive?</h4>
        <p className="text-muted-foreground leading-relaxed mb-4">
          Platinum Drive is a comprehensive programming product (Software as a Product - SaaP) designed specifically for professional file management and storage. The system was developed using the latest programming technologies and standards to ensure high performance, full stability, and an exceptional user experience.
        </p>
      </section>

      <Separator />

      <section>
        <h4 className="text-xl font-semibold mb-4">Main Benefits</h4>
        <div className="space-y-4">
          <div className="flex gap-3 items-start">
            <div className="bg-primary/10 p-2 rounded-lg mt-1">
              <Cloud className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h5 className="font-semibold mb-1">Unlimited cloud storage</h5>
              <p className="text-sm text-muted-foreground">
                Keep all your files in one secure place with flexible storage that grows with your needs
              </p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="bg-primary/10 p-2 rounded-lg mt-1">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h5 className="font-semibold mb-1">Advanced security and protection</h5>
              <p className="text-sm text-muted-foreground">
                We use military-grade encryption to protect your data with automatic backups to ensure no file is lost
              </p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="bg-primary/10 p-2 rounded-lg mt-1">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
                <h5 className="font-semibold mb-1">High speed and accuracy</h5>
              <p className="text-sm text-muted-foreground">
                Fast file upload and download with instant preview of different file types without the need to download them
              </p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="bg-primary/10 p-2 rounded-lg mt-1">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h5 className="font-semibold mb-1">Easy sharing and collaboration</h5>
              <p className="text-sm text-muted-foreground">
                Share your files and folders with anyone easily, with full control of access and modification permissions
              </p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="bg-primary/10 p-2 rounded-lg mt-1">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h5 className="font-semibold mb-1">Full privacy</h5>
              <p className="text-sm text-muted-foreground">
                Your files are your own, we do not share or sell your data to any third party, with full commitment to international privacy standards
              </p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="bg-primary/10 p-2 rounded-lg mt-1">
              <Globe className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h5 className="font-semibold mb-1">Access from anywhere</h5>
              <p className="text-sm text-muted-foreground">
                Use the platform from any device connected to the internet - whether it's a computer, tablet, or smart phone
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h4 className="text-xl font-semibold mb-3">
          Why choose Platinum Drive?
        </h4>
        <div className="space-y-3">
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">
                Complete Arabic interface:
              </span>{" "}
              A user experience designed specifically for Arabic users with full support for the Arabic language and text direction from right to left
            </p>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">
                    Easy to use:
              </span>{" "}
              A simple and intuitive interface that doesn't require technical expertise, anyone can use it easily
            </p>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">
                Continuous technical support:
              </span>{" "}
              The technical support team is available 24/7 to help you with any issues
            </p>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">
                Continuous updates:
              </span>{" "}
              We work continuously to improve the platform and add new features based on the needs of our users
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h4 className="text-xl font-semibold mb-3">Start now</h4>
        <p className="text-muted-foreground leading-relaxed mb-3">
          Are you ready to start? Explore the different sections in this guide to learn how to use all the features of Platinum Drive:
        </p>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground">
          <li>Create a new account and login</li>
          <li>Upload files and organize them in folders</li>
          <li>Share files with others</li>
          <li>Manage your account and personal settings</li>
          <li>Tips and guides for best use</li>
        </ul>
      </section>

      <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mt-6">
        <p className="text-sm leading-relaxed">
          <span className="font-semibold">Note:</span> If you need additional help or have a specific question, please contact the technical support team through the settings page.
        </p>
      </div>
    </div>
  );
}
