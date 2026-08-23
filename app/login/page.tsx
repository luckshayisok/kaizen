import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm text-center space-y-6">
        <Logo className="justify-center" />
        <p className="text-sm text-muted-foreground">
          Track your daily progress, one task at a time.
        </p>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <Button type="submit" className="w-full">
            Continue with Google
          </Button>
        </form>
      </div>
    </main>
  );
}