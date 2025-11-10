// @ts-nocheck
import { useSearchParams } from "react-router-dom"
import { useState, useEffect } from "react"
import axios from "axios"
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import type { Policy, ExpressionRule, Module } from "@/types/adminTypes"
import PolicyList from "@/components/admin-page/policy/policy-list"
import PolicyForm from "@/components/admin-page/policy/policy-form"
import Pagination from "@/components/common/pagination"
import { fetchOverviewStats } from "@/utils/fetchOverviewStats";

export default function PoliciesPage() {
  const [searchParams] = useSearchParams()
  const [policies, setPolicies] = useState<Policy[]>([])
  const [mode, setMode] = useState<"list" | "create" | "edit">("list")
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null)
  const [loading, setLoading] = useState(true)
  const [modulesData, setModulesData] = useState<Module[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const limit = 10
  const [totalPolicies, setTotalPolicies] = useState(0)
  const [totalPages, setTotalPages] = useState(1);
  
  // API Configuration
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const getAuthHeaders = () => ({
    'Authorization': ` ${localStorage.getItem('token') }`
  })

  // Fetch policies from API
  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * limit
      const response = await axios.get(`${API_BASE_URL}/policy?limit=${limit}&offset=${offset}`, {
        headers: getAuthHeaders(),
      });

      console.log('response--all-policies', response);

      const policiesData = response.data.data.policies;
      setTotalPolicies(response.data.data.totalCount)

      const transformedPolicies = policiesData.map((apiPolicy: any) => {
        const modulesIncluded = apiPolicy.moduleNames.map((module: string) =>
          module.charAt(0) + module.slice(1).toLowerCase()
        );

        const roleName = apiPolicy.policyRole.replace(/^policy_/, '').replace(/_\d+$/, '');
        const assignedRoles = [roleName];

        return {
          name: apiPolicy.name,
          assignedRoles,
          modulesIncluded,
          moduleGuids: apiPolicy.moduleNames || [],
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

      const fetchedModules: Module[] = response.data.data.modules.map((module: any) => ({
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
  }, [currentPage])

  // Transform API rules format to component's expected format
  const transformApiRulesToComponentRules = (apiRules: any): ExpressionRule[] => {
    const result: ExpressionRule[] = []
    
    // Handle case where apiRules might be empty or malformed
    if (!apiRules || typeof apiRules !== 'object') return result;
    
    Object.entries(apiRules).forEach(([table, tableRules]: [string, any]) => {
      if (tableRules?.filters && Array.isArray(tableRules.filters)) {
        tableRules.filters.forEach((filter: any) => {
          const expressionMap: { [key: string]: string } = {
            'in': 'IN',
            'equals': '=',
            'greater': 'GT',
            'less': 'LT',
            'greater_equals': 'GTE',
            'less_equals': 'LTE',
            'between': 'BETWEEN',
            'like': 'LIKE'
          }
          
          const rule: ExpressionRule = {
            tableName: table,
            columnName: filter.column,
            expression: expressionMap[filter.operator] || filter.operator.toUpperCase(),
            value: Array.isArray(filter.value) ? filter.value.join(', ') : filter.value
          }
          
          result.push(rule)
        })
      }
    })
    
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
          'GT': 'greater',
          'LT': 'less',
          'GTE': 'greater_equals',
          'LTE': 'less_equals',
          'BETWEEN': 'between',
          'LIKE': 'like'
        };

        // Group rules by table
        const rulesByTable: { [table: string]: { filters: any[] } } = {};

        data.rules.forEach(rule => {
          if (!rule.tableName) {
            console.warn('Rule missing tableName:', rule);
            return;
          }

          const table = rule.tableName;
          if (!rulesByTable[table]) {
            rulesByTable[table] = { filters: [] };
          }

          const operator = operatorMap[rule.expression] || rule.expression.toLowerCase();
          
          // Process values based on operator
          let value = rule.value;
          if (operator === 'in') {
            // Convert comma-separated string to array for IN operator
            value = rule.value.split(',').map((v: string) => v.trim());
          } else if (operator === 'between') {
            // Convert comma-separated string to array for BETWEEN operator
            const parts = rule.value.split(',').map((v: string) => v.trim());
            if (parts.length !== 2) {
              throw new Error(`BETWEEN operator requires exactly two values for column ${rule.columnName}`);
            }
            value = parts;
          }

          rulesByTable[table].filters.push({
            column: rule.columnName,
            operator,
            value
          });
        });

        policyData.rules = rulesByTable;
      }

      console.log('Creating policy with data:', policyData);

      if (mode === "create") {
        const response = await axios.post(`${API_BASE_URL}/policy`, policyData, {
          headers: getAuthHeaders()
        });
        console.log('Policy creation response:', response.data);
        toast.success("Policy created successfully");
      } else if (selectedPolicy && selectedPolicy.guid) {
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
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        // Show the specific error message from the API response
        toast.error(err.response.data.message);
      } else {
        // Fallback to generic error message
        toast.error(err instanceof Error ? err.message : "Failed to save policy");
      }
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
      // Using the updated API format with IDs in the request body
      await axios.delete(`${API_BASE_URL}/policy`, { 
        headers: getAuthHeaders(),
        data: {
          ids: guids
        }
      });
      
      toast.success(`${guids.length} ${guids.length === 1 ? 'policy' : 'policies'} deleted successfully`);
      
      fetchPolicies();
    } catch (err) {
      console.error('Error deleting policies:', err);
      toast.error(err.response?.data.message.split(':')[0] || "Failed to delete policies");
      if (axios.isAxiosError(err)) {
        console.error('Error details:', {
          status: err.response?.status,
          data: err.response?.data,
          message: err.message
        });
      }
    }
  }

  useEffect(() => {
    const getOverviewStats = async () => {
      const stats = await fetchOverviewStats(API_BASE_URL);
      if (stats && stats.policies) {
        setTotalPages(Math.max(1, Math.ceil(stats.policies / limit)));
      }
    };
    
    getOverviewStats();
  }, []);

  if (loading && policies.length === 0) {
    return <div className="flex justify-center items-center h-64">Loading policies...</div>
  }

  const handleCancelPolicyForm = () => {
    setMode("list");
    setSelectedPolicy(null);
  };

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      {mode === "list" ? (
        <div className="p-4">
          <PolicyList 
            policies={policies} 
            onEdit={handleEditPolicy} 
            onCreate={handleCreatePolicy}
            onDelete={handleDeletePolicies}
          />
          <div className="flex justify-center mt-4">
            <Pagination totalPages={totalPages} initialPage={currentPage} onPageChange={setCurrentPage} />
          </div>
        </div>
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
          onCancel={handleCancelPolicyForm}
          modules={modulesData}
        />
      )}
    </div>
  )
}