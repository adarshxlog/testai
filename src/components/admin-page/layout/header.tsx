import { Bell, User } from "lucide-react"
import { Link } from "react-router-dom"

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b px-4">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-xl font-bold">
          ConvBI
        </Link>
        <span className="text-sm text-muted-foreground">Row-Level Security Management System</span>
      </div>
      <div className="flex items-center gap-4">
        {/* <button className="rounded-full p-2 hover:bg-accent">
          <Bell className="h-5 w-5" />
        </button> */}
        <button className="rounded-full p-2 hover:bg-accent flex gap-2 items-center">
          <User className="h-5 w-5" />
          <p>UserName<span className="text-sm text-white bg-slate-800 px-2.5 py-1 rounded-full ml-2">ADMIN</span></p>
        </button>
      </div>
    </header>
  )
}

