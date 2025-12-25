import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Unauthorized() {
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-background"
      dir="ltr"
    >
      <div className="text-center space-y-6 px-4">
        <div className="flex justify-center">
          <ShieldAlert className="h-24 w-24 text-destructive" />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-bold">403</h1>
          <h2 className="text-2xl font-semibold text-muted-foreground">
            You are not authorized to access this page
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Sorry, you are not authorized to access this page
          </p>
        </div>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/">
            <Button>Return to home</Button>
          </Link>
          <Link href="/files">
            <Button variant="outline">Files page</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
