import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono, Almarai } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SessionProvider } from "@/components/providers/session-provider";
import { UserSettingsProvider } from "@/contexts/user-settings-context";
import { MaintenanceChecker } from "@/components/shared/maintenance-checker";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const almarai = Almarai({
  variable: "--font-almarai",
  weight: ["300", "400", "700", "800"],
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Platinum Drive - Cloud Storage Platform",
    template: "%s | Platinum Drive",
  },
  description:
    "A modern and secure cloud storage platform with advanced features for file management and users",
  keywords: [
    "cloud storage",
    "files",
    "file sharing",
    "cloud storage",
    "file management",
  ],
  authors: [{ name: "Youssef Ahmed" }],
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  other: {
    'google': 'notranslate',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning translate="no">
      <body
        className={`${almarai.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
        style={{ fontFamily: "var(--font-almarai)" }}
        translate="no"
      >
        <Script
          id="prevent-google-translate"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              // Prevent Google Translate from auto-translating
              (function() {
                if (typeof document !== 'undefined') {
                  // Set translate attribute on document element
                  document.documentElement.setAttribute('translate', 'no');
                  
                  // Function to remove Google Translate elements safely
                  function removeGoogleTranslate() {
                    try {
                      // Remove Google Translate classes
                      document.documentElement.classList.remove('translated-ltr', 'translated-rtl');
                      
                      // Remove Google Translate injected elements
                      const selectors = [
                        '[id^="google"]',
                        '.skiptranslate',
                        '.goog-te-banner-frame',
                        '.goog-te-menu-frame',
                        '.goog-te-spinner-pos'
                      ];
                      
                      selectors.forEach(function(selector) {
                        try {
                          const elements = document.querySelectorAll(selector);
                          elements.forEach(function(el) {
                            try {
                              if (el && el.parentNode && el.parentNode.contains(el)) {
                                el.parentNode.removeChild(el);
                              } else if (el && typeof el.remove === 'function') {
                                el.remove();
                              }
                            } catch(e) {
                              // Ignore errors
                            }
                          });
                        } catch(e) {
                          // Ignore errors
                        }
                      });
                    } catch(e) {
                      // Ignore errors
                    }
                  }
                  
                  // Remove immediately
                  removeGoogleTranslate();
                  
                  // Watch for Google Translate trying to add classes or elements
                  if (typeof MutationObserver !== 'undefined') {
                    const observer = new MutationObserver(function(mutations) {
                      var shouldRemove = false;
                      mutations.forEach(function(mutation) {
                        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                          const target = mutation.target;
                          if (target.classList && (target.classList.contains('translated-ltr') || target.classList.contains('translated-rtl'))) {
                            shouldRemove = true;
                          }
                        }
                        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                          mutation.addedNodes.forEach(function(node) {
                            if (node.nodeType === 1) {
                              const el = node;
                              if (el.id && el.id.indexOf('google') === 0) {
                                shouldRemove = true;
                              }
                              if (el.classList && (el.classList.contains('skiptranslate') || el.classList.contains('goog-te-banner-frame'))) {
                                shouldRemove = true;
                              }
                            }
                          });
                        }
                      });
                      if (shouldRemove) {
                        removeGoogleTranslate();
                      }
                    });
                    
                    observer.observe(document.documentElement, {
                      attributes: true,
                      childList: true,
                      subtree: true,
                      attributeFilter: ['class']
                    });
                  }
                  
                  // Also prevent on window load
                  if (typeof window !== 'undefined') {
                    window.addEventListener('load', removeGoogleTranslate);
                  }
                }
              })();
            `,
          }}
        />
        <SessionProvider>
          <UserSettingsProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <MaintenanceChecker>{children}</MaintenanceChecker>
              <Toaster />
            </ThemeProvider>
          </UserSettingsProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
