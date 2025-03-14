import { Bell, User } from "lucide-react";
import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b px-4 bg-white shadow-sm">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-xl font-bold text-primary">
          ConvBI
        </Link>
        <span className="text-sm text-muted-foreground">
          Row-Level Security Management System
        </span>
      </div>
      <div className="flex items-center gap-4">
        <button
          className="rounded-full p-2 hover:bg-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5 text-primary" />
        </button>
        <button
          className="rounded-full p-2 hover:bg-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
          aria-label="User Profile"
        >
          <User className="h-5 w-5 text-primary" />
        </button>
      </div>
    </header>
  );
}
