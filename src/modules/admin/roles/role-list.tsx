// import { Search, X, Plus, Info } from "lucide-react"
// import { useState } from "react"
// import type { Role } from "@/types/adminTypes"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Checkbox } from "@/components/ui/checkbox"
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// interface RoleListProps {
//   roles: Role[]
//   onSave: (roles: Role[]) => void
// }

// export default function RoleList({ roles: initialRoles, onSave }: RoleListProps) {
//   const [roles, setRoles] = useState(initialRoles)
//   const [search, setSearch] = useState("")
//   const [isEditing, setIsEditing] = useState(false)
//   const [selectedRoles, setSelectedRoles] = useState<string[]>([])
//   const [showCreateDialog, setShowCreateDialog] = useState(false)
//   const [newRole, setNewRole] = useState({ name: "", policies: [] as string[] })

//   const availablePolicies = [
//     "Sales Data",
//     "Access Policy",
//     "Modify Roles",
//     "Manage Users",
//     "View Customer Data",
//     "Manage Leads",
//     "Create Sales Orders",
//     "Manage Regional Sales",
//     "Approve Deals",
//     "Oversee Team Performance",
//   ]

//   const filteredRoles = roles.filter((role) => role.name.toLowerCase().includes(search.toLowerCase()))

//   const handleSave = () => {
//     onSave(roles)
//     setIsEditing(false)
//     setSelectedRoles([])
//   }

//   const handleSelectAll = () => {
//     if (selectedRoles.length === roles.length) {
//       setSelectedRoles([])
//     } else {
//       setSelectedRoles(roles.map((role) => role.name))
//     }
//   }

//   const handleDelete = () => {
//     setRoles(roles.filter((role) => !selectedRoles.includes(role.name)))
//     setSelectedRoles([])
//   }

//   const handleRemovePolicy = (roleName: string, policy: string) => {
//     setRoles(
//       roles.map((role) =>
//         role.name === roleName
//           ? { ...role, assignedPolicies: role.assignedPolicies.filter((p) => p !== policy) }
//           : role,
//       ),
//     )
//   }

//   const handleCreateRole = () => {
//     if (newRole.name) {
//       setRoles([...roles, { name: newRole.name, assignedPolicies: newRole.policies }])
//       setNewRole({ name: "", policies: [] })
//       setShowCreateDialog(false)
//     }
//   }

//   return (
//     <div className="space-y-4">
//       <div className="flex items-center justify-between gap-4">
//         <div className="flex flex-1 items-center gap-2">
//           <Button variant="outline" size="icon">
//             <Search className="h-4 w-4" />
//           </Button>
//           <Input
//             placeholder="Search User"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="max-w-sm"
//           />
//         </div>
//         <div className="flex gap-2">
//           {isEditing ? (
//             <>
//               <Button variant="default" onClick={handleSave}>
//                 Save
//               </Button>
//               <Button variant="outline" onClick={handleSelectAll}>
//                 Select all
//               </Button>
//               <Button variant="outline" onClick={handleDelete} className="text-destructive">
//                 Delete
//               </Button>
//             </>
//           ) : (
//             <>
//               <Button variant="outline" onClick={() => setIsEditing(true)}>
//                 Edit
//               </Button>
//               <Button onClick={() => setShowCreateDialog(true)}>Create Role</Button>
//             </>
//           )}
//         </div>
//       </div>

//       <div className="rounded-md border">
//         <table className="w-full">
//           <thead>
//             <tr className="border-b bg-muted/50">
//               <th className="p-4 text-left font-medium">Role Name</th>
//               <th className="p-4 text-left font-medium">Assigned Policies</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredRoles.map((role) => (
//               <tr key={role.name} className="border-b">
//                 <td className="p-4">
//                   {isEditing && (
//                     <Checkbox
//                       checked={selectedRoles.includes(role.name)}
//                       onCheckedChange={(checked) => {
//                         if (checked) {
//                           setSelectedRoles([...selectedRoles, role.name])
//                         } else {
//                           setSelectedRoles(selectedRoles.filter((name) => name !== role.name))
//                         }
//                       }}
//                       className="mr-2"
//                     />
//                   )}
//                   {role.name}
//                 </td>
//                 <td className="p-4">
//                   <div className="flex flex-wrap gap-1">
//                     {role.assignedPolicies.map((policy) => (
//                       <div key={policy} className="flex items-center rounded-full bg-muted px-2 py-1 text-xs">
//                         {policy}
//                         {isEditing && (
//                           <button
//                             onClick={() => handleRemovePolicy(role.name, policy)}
//                             className="ml-1 rounded-full p-0.5 hover:bg-accent"
//                           >
//                             <X className="h-3 w-3" />
//                           </button>
//                         )}
//                       </div>
//                     ))}
//                     {isEditing && (
//                       <Button variant="ghost" size="sm" className="h-6 rounded-full px-2 text-xs">
//                         <Plus className="mr-1 h-3 w-3" />
//                         Add Policy
//                       </Button>
//                     )}
//                     <Button variant="ghost" size="icon" className="h-6 w-6">
//                       <Info className="h-3 w-3" />
//                     </Button>
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Create Role</DialogTitle>
//           </DialogHeader>
//           <div className="space-y-4 pt-4">
//             <div className="space-y-2">
//               <label className="text-sm font-medium">Role Name:</label>
//               <Input
//                 value={newRole.name}
//                 onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
//                 placeholder="New Role"
//               />
//             </div>
//             <div className="space-y-2">
//               <label className="text-sm font-medium">Policy Assigned:</label>
//               <Select
//                 value={newRole.policies[0] || ""}
//                 onValueChange={(value) => setNewRole({ ...newRole, policies: [value] })}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select policy" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {availablePolicies.map((policy) => (
//                     <SelectItem key={policy} value={policy}>
//                       {policy}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="flex justify-end gap-2">
//               <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
//                 Cancel
//               </Button>
//               <Button onClick={handleCreateRole}>Create Role</Button>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   )
// }

