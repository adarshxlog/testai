"use client"

import { useSearchParams } from "react-router-dom"
import { useState, useEffect } from "react"
import type { Policy } from "@/types/adminTypes"
import PolicyList from "@/components/admin-page/policy/policy-list"
import PolicyForm from "@/components/admin-page/policy/policy-form"

const INITIAL_POLICIES: Policy[] = [
  {
    name: "Sales Data",
    assignedRoles: ["Sales Person", "Admin"],
    modulesIncluded: ["Sales"],
    modified: "Jan 15, 2025",
  },
  {
    name: "Purchase",
    assignedRoles: ["Finance", "SPA1", "SPCA2"],
    modulesIncluded: ["Purchase"],
    modified: "Jan 15, 2025",
  },
  // Add more initial policies as needed
]

export default function PoliciesPage() {
  const searchParams = useSearchParams()
  const [policies, setPolicies] = useState<Policy[]>(INITIAL_POLICIES)
  const [mode, setMode] = useState<"list" | "create" | "edit">("list")
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null)

  // Handle policy selection from URL params
  useEffect(() => {
    const policyName = searchParams.get("policy")
    if (policyName) {
      const policy = policies.find((p) => p.name === policyName)
      if (policy) {
        setSelectedPolicy(policy)
        setMode("edit")
      }
    }
  }, [searchParams, policies])

  const handleCreatePolicy = () => {
    setMode("create")
    setSelectedPolicy(null)
  }

  const handleEditPolicy = (policy: Policy) => {
    setMode("edit")
    setSelectedPolicy(policy)
  }

  const handleSavePolicy = (data: { name: string; rules: any[] }) => {
    if (mode === "create") {
      setPolicies([
        ...policies,
        {
          name: data.name,
          assignedRoles: ["Sales Person"],
          modulesIncluded: ["Sales"],
          modified: new Date().toLocaleDateString(),
        },
      ])
    } else {
      setPolicies(
        policies.map((p) =>
          p.name === selectedPolicy?.name
            ? {
                ...p,
                name: data.name,
                modified: new Date().toLocaleDateString(),
              }
            : p,
        ),
      )
    }
    setMode("list")
  }

  return (
    <div>
      {mode === "list" ? (
        <PolicyList policies={policies} onEdit={handleEditPolicy} onCreate={handleCreatePolicy} />
      ) : (
        <PolicyForm
          mode={mode}
          initialData={
            selectedPolicy
              ? {
                  name: selectedPolicy.name,
                  rules: [],
                }
              : undefined
          }
          onSave={handleSavePolicy}
        />
      )}
    </div>
  )
}

