import { Bell, User } from "lucide-react"
import { Link } from "react-router-dom"
import { UserProfile, userProfileAPI } from "@/services/userProfile.api"
import { useEffect, useState } from "react"
export default function Header() {
  const [userProfile,setUserProfile] = useState<UserProfile>({
    guid: '',
    email: '',
    fullName: '',
    phone: '',
    department: '',
    role: '',
    isActive: false,
    createdAt: '',
    passwordUpdatedAt: ''
  })
  useEffect(()=>{
    const fetchUserProfile = async ()=>{
      try {
        const profileData = await userProfileAPI.getUserProfile()
        setUserProfile(profileData.data)
      }
      catch(error){
        console.error("Error fetching user profile:", error);
      }
    }
    fetchUserProfile()
  },[])
  return (
    <header className="flex h-16 items-center justify-between border-b px-8">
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
        <button className="rounded-full p-2 pl-4 bg-slate-300 flex gap-2 items-center">
          <User className="h-5 w-5" />
          <p>{userProfile.fullName}<span className="text-sm text-white bg-slate-500 px-2.5 py-1 rounded-full ml-2">{userProfile.role}</span></p>
        </button>
      </div>
    </header>
  )
}

