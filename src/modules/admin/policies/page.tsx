import { useSearchParams } from "react-router-dom"
import { useState, useEffect } from "react"
import axios from "axios"
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import type { Policy, ExpressionRule, Module } from "@/types/adminTypes"
import PolicyList from "@/components/admin-page/policy/policy-list"
import PolicyForm from "@/components/admin-page/policy/policy-form"

export default function PoliciesPage() {
  const [searchParams] = useSearchParams()
  const [policies, setPolicies] = useState<Policy[]>([])
  const [mode, setMode] = useState<"list" | "create" | "edit">("list")
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null)
  const [loading, setLoading] = useState(true)
  const [modulesData, setModulesData] = useState<Module[]>([])
  
  // API Configuration
  const API_BASE_URL = 'http://localhost:5000'
  const getAuthHeaders = () => ({
    'Authorization': ` ${localStorage.getItem('token') }`
  })

  // Fetch policies from API
  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/policy?limit=10&offset=0`, {
        headers: getAuthHeaders(),
      });

      console.log('response--all-policies', response);

      const policiesData = response.data.data.policies;

      const transformedPolicies = policiesData.map((apiPolicy: any) => {
        const modulesIncluded = apiPolicy.allowedModules.map((module: string) =>
          module.charAt(0) + module.slice(1).toLowerCase()
        );

        const roleName = apiPolicy.policyRole.replace(/^policy_/, '').replace(/_\d+$/, '');
        const assignedRoles = [roleName];

        return {
          name: apiPolicy.name,
          assignedRoles,
          modulesIncluded,
          moduleGuids: apiPolicy.allowedModules || [],
          modified: new Date(apiPolicy.updatedAt).toLocaleDateString(),
          guid: apiPolicy.guid,
          rules: transformApiRulesToComponentRules(apiPolicy.rules),
        };
      });

      setPolicies(transformedPolicies);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching policies:', err);
      toast.error('Failed to fetch policies');
      setLoading(false);
    }
  };

  // Fetch a specific policy by guid
  const fetchPolicyByGuid = async (guid: string) => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/policy/${guid}`, {
        headers: getAuthHeaders()
      })
      console.log('response--specific-policy', response)
      const apiPolicy = response.data.data
      const modulesIncluded = apiPolicy.allowedModules.map((module: string) => 
        module.charAt(0) + module.slice(1).toLowerCase()
      )
      
      const roleName = apiPolicy.policyRole.replace(/^policy_/, '').replace(/_\d+$/, '')
      const assignedRoles = [roleName.split('_').map((word: string) => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ')]
      
      const policy: Policy = {
        name: apiPolicy.name,
        assignedRoles,
        modulesIncluded,
        moduleGuids: apiPolicy.allowedModules || [],
        modified: new Date(apiPolicy.updatedAt).toLocaleDateString(),
        guid: apiPolicy.guid,
        rules: transformApiRulesToComponentRules(apiPolicy.rules)
      }
      
      setSelectedPolicy(policy)
      setLoading(false)
    } catch (err) {
      console.error('Error fetching policy:', err)
      toast.error(`Failed to fetch policy with ID: ${guid}`)
      setLoading(false)
    }
  }

  // Updated function to fetch modules and tables
  const fetchModulesAndTables = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/module-registry?limit=10&offset=0`, {
        headers: getAuthHeaders()
      });

      const fetchedModules: Module[] = response.data.data.moduleTables.map((module: any) => ({
        name: module.module,
        guid: module.guid,
        tables: module.tables || [],
        submodules: []
      }));
      
      setModulesData(fetchedModules);
    } catch (err) {
      console.error('Error fetching modules and tables:', err);
      toast.error("Failed to fetch modules and tables data");
    }
  };

  // Initial data load
  useEffect(() => {
    fetchPolicies()
    fetchModulesAndTables()
  }, [])

  // Transform API rules format to component's expected format
  const transformApiRulesToComponentRules = (apiRules: any): ExpressionRule[] => {
    const result: ExpressionRule[] = []
    
    if (apiRules.tableAccess) {
      Object.entries(apiRules.tableAccess).forEach(([table, access]: [string, any]) => {
        if (access.filters && Array.isArray(access.filters)) {
          access.filters.forEach((filter: any) => {
            const expressionMap: {[key: string]: string} = {
              'in': 'IN',
              'equals': '=',
              'gt': 'GT',
              'lt': 'LT',
              'gte': 'GTE'
            }
            
            const rule: ExpressionRule = {
              columnName: filter.column,
              expression: expressionMap[filter.operator] || filter.operator.toUpperCase(),
              value: Array.isArray(filter.value) ? filter.value.join(', ') : filter.value
            }
            
            result.push(rule)
          })
        }
      })
    }
    
    return result
  }

  useEffect(() => {
    const policyGuid = searchParams.get("guid")
    if (policyGuid) {
      fetchPolicyByGuid(policyGuid)
      setMode("edit")
    }
  }, [searchParams])

  const handleCreatePolicy = () => {
    setMode("create")
    setSelectedPolicy(null)
  }

  const handleEditPolicy = (policy: Policy) => {
    if (policy.guid) {
      fetchPolicyByGuid(policy.guid)
      setMode("edit")
    }
  }

  const handleSavePolicy = async (data: { 
    name: string; 
    rules: ExpressionRule[];
    selectedModuleGuids: string[];
  }) => {
    try {
      if (!data.name.trim()) {
        toast.error("Policy name is required");
        return;
      }
      if (!data.selectedModuleGuids || data.selectedModuleGuids.length === 0) {
        toast.error("At least one module must be selected");
        return;
      }

      const policyData = {
        name: data.name.trim(),
        allowedModules: data.selectedModuleGuids,
        rules: {}
      };

      if (data.rules && data.rules.length > 0) {
        const operatorMap: { [key: string]: string } = {
          'IN': 'in',
          '=': 'equals',
          'GT': 'gt',
          'LT': 'lt',
          'GTE': 'gte'
        };

        policyData.rules = {
          sales: {
            filters: data.rules.map(rule => ({
              column: rule.columnName,
              operator: operatorMap[rule.expression] || rule.expression.toLowerCase(),
              value: rule.expression === 'IN' ? rule.value.split(',').map(v => v.trim()) : rule.value
            }))
          }
        };
      }

      console.log('Creating policy with data:', policyData);

      if (mode === "create") {
        const response = await axios.post(`${API_BASE_URL}/policy`, policyData, {
          headers: getAuthHeaders()
        });
        console.log('Policy creation response:', response.data);
        toast.success("Policy created successfully");
      } else if (selectedPolicy && selectedPolicy.guid) {
        // Use the same endpoint as the GET but with PUT
        const response = await axios.put(`${API_BASE_URL}/policy/${selectedPolicy.guid}`, policyData, {
          headers: getAuthHeaders()
        });
        console.log('Policy update response:', response.data);
        toast.success("Policy updated successfully");
      }
      
      setMode("list");
      fetchPolicies();
    } catch (err) {
      console.error('Error saving policy:', err);
      toast.error("Failed to save policy");
      if (axios.isAxiosError(err)) {
        console.error('Error details:', {
          status: err.response?.status,
          data: err.response?.data,
          message: err.message
        });
      }
    }
  };

  const handleDeletePolicies = async (guids: string[]) => {
    try {
      const deletePromises = guids.map(guid => 
        axios.delete(`${API_BASE_URL}/policies/${guid}`, {
          headers: getAuthHeaders()
        })
      )
      
      await Promise.all(deletePromises)
      
      toast.success(`${guids.length} policies deleted successfully`)
      
      fetchPolicies()
    } catch (err) {
      console.error('Error deleting policies:', err)
      toast.error("Failed to delete policies")
    }
  }

  if (loading && policies.length === 0) {
    return <div className="flex justify-center items-center h-64">Loading policies...</div>
  }

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      {mode === "list" ? (
        <PolicyList 
          policies={policies} 
          onEdit={handleEditPolicy} 
          onCreate={handleCreatePolicy}
          onDelete={handleDeletePolicies}
        />
      ) : (
        <PolicyForm
          mode={mode}
          initialData={
            selectedPolicy
              ? {
                  name: selectedPolicy.name,
                  rules: selectedPolicy.rules || [],
                  selectedModules: selectedPolicy.moduleGuids || [],
                }
              : undefined
          }
          onSave={handleSavePolicy}
          modules={modulesData}
        />
      )}
    </div>
  )
}