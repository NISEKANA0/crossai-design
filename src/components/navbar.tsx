import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Brain, LogOut, User } from "lucide-react";

async function Navbar() {
  const session = await getServerSession(authOptions);
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isAuthPage) return null;

  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            CrossAI
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          {!session ? (
            <>
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                登录
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white">
                  注册
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                工作台
              </Link>
              <Link href="/design/new" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                新建设计
              </Link>
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={session.user?.image || undefined} />
                  <AvatarFallback>
                    <User className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground hidden sm:block">
                  {session.user?.name || session.user?.email?.split("@")[0]}
                </span>
                <Link href="/api/auth/signout" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <LogOut className="w-4 h-4" />
                  退出
                </Link>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export { Navbar };
