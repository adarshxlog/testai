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
import apiClient from "@/utils/axiosInterceptor";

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
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Utility to map module name → UUID
  const getModuleGuidByName = (name: string): string | undefined => {
    const match = modulesData.find(
      (m) => m.name.toLowerCase() === name.toLowerCase()
    );
    return match?.guid;
  };

  // Fetch all policies
  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * limit
      const response = await apiClient.get(`/policy?limit=${limit}&offset=${offset}`);
      const policiesData = response.data.data.policies;
      setTotalPolicies(response.data.data.totalCount);

      const transformedPolicies = policiesData.map((apiPolicy: any) => {
        const modulesIncluded = apiPolicy.moduleNames.map((module: string) =>
          module.charAt(0).toUpperCase() + module.slice(1).toLowerCase()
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

  // Fetch one policy by GUID
  const fetchPolicyByGuid = async (guid: string) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/policy/${guid}`);
      const apiPolicy = response.data.data;
      const modulesIncluded = apiPolicy.allowedModules.map((module: string) =>
        module.charAt(0).toUpperCase() + module.slice(1).toLowerCase()
      );
      const roleName = apiPolicy.policyRole.replace(/^policy_/, '').replace(/_\d+$/, '');
      const assignedRoles = [roleName];

      const policy: Policy = {
        name: apiPolicy.name,
        assignedRoles,
        modulesIncluded,
        moduleGuids: apiPolicy.allowedModules || [],
        modified: new Date(apiPolicy.updatedAt).toLocaleDateString(),
        guid: apiPolicy.guid,
        rules: transformApiRulesToComponentRules(apiPolicy.rules)
      };

      setSelectedPolicy(policy);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching policy:', err);
      toast.error(`Failed to fetch policy with ID: ${guid}`);
      setLoading(false);
    }
  };

  //  Fetch module registry (UUIDs)
  const fetchModulesAndTables = async () => {
    try {
      const response = await apiClient.get(`/module-registry?limit=100&offset=0`);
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

  useEffect(() => {
    fetchPolicies();
    fetchModulesAndTables();
  }, [currentPage]);

  // Transform API rules format for UI
  const transformApiRulesToComponentRules = (apiRules: any): ExpressionRule[] => {
    const result: ExpressionRule[] = [];
    if (!apiRules || typeof apiRules !== 'object') return result;

    Object.entries(apiRules).forEach(([table, tableRules]: [string, any]) => {
      if (tableRules?.filters && Array.isArray(tableRules.filters)) {
        tableRules.filters.forEach((filter: any) => {
          const expressionMap: { [key: string]: string } = {
            in: 'IN',
            equals: '=',
            greater: 'GT',
            less: 'LT',
            greater_equals: 'GTE',
            less_equals: 'LTE',
            between: 'BETWEEN',
            like: 'LIKE'
          };
          const rule: ExpressionRule = {
            tableName: table,
            columnName: filter.column,
            expression: expressionMap[filter.operator] || filter.operator.toUpperCase(),
            value: Array.isArray(filter.value) ? filter.value.join(', ') : filter.value
          };
          result.push(rule);
        });
      }
    });
    return result;
  };

  useEffect(() => {
    const policyGuid = searchParams.get("guid");
    if (policyGuid) {
      fetchPolicyByGuid(policyGuid);
      setMode("edit");
    }
  }, [searchParams]);

  const handleCreatePolicy = () => {
    setMode("create");
    setSelectedPolicy(null);
  };

  const handleEditPolicy = (policy: Policy) => {
    if (policy.guid) {
      fetchPolicyByGuid(policy.guid);
      setMode("edit");
    }
  };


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
  
      const allowedModules = data.selectedModuleGuids.map((nameOrId) => {
        if (/^[0-9a-fA-F-]{36}$/.test(nameOrId)) return nameOrId;
        const uuid = getModuleGuidByName(nameOrId);
        return uuid || nameOrId;
      });
  

      const policyData: any = {
        name: data.name.trim(),
        allowedModules,
      };
  
     
      if (data.rules && data.rules.length > 0) {
        const operatorMap: { [key: string]: string } = {
          IN: "in",
          "=": "equals",
          GT: "greater",
          LT: "less",
          GTE: "greater_equals",
          LTE: "less_equals",
          BETWEEN: "between",
          LIKE: "like",
        };
        const rulesByTable: { [table: string]: { filters: any[] } } = {};

        data.rules.forEach((rule) => {
          if (!rule.tableName || !rule.columnName || !rule.expression) return;

          const operator = operatorMap[rule.expression] || rule.expression.toLowerCase();
          let value: any = rule.value;

          if (operator === "in") {
            value = Array.isArray(rule.value)
              ? rule.value
              : String(rule.value).split(",").map((v: string) => v.trim()).filter(Boolean);
          } else if (operator === "between") {
            const parts = Array.isArray(rule.value)
              ? rule.value
              : String(rule.value).split(",").map((v: string) => v.trim()).filter(Boolean);
            if (parts.length !== 2) {
              throw new Error(`BETWEEN operator requires exactly two values for column ${rule.columnName}`);
            }
            value = parts;
          }

          if (!rulesByTable[rule.tableName]) {
            rulesByTable[rule.tableName] = { filters: [] };
          }
          rulesByTable[rule.tableName].filters.push({
            column: rule.columnName,
            operator,
            value,
          });
        });

        const hasAnyFilters = Object.values(rulesByTable).some(t => t.filters.length > 0);
        if (hasAnyFilters) {
          policyData.rules = rulesByTable;
        }
      }
  
      console.log("Creating policy with data:", policyData);
  
      if (mode === "create") {
        await apiClient.post(`/policy`, policyData);
        toast.success("Policy created successfully");
        setMode("list");
        fetchPolicies();
      } else if (selectedPolicy && selectedPolicy.guid) {
        await apiClient.put(`/policy/${selectedPolicy.guid}`, policyData);
        toast.success("Policy updated successfully");
        setMode("list");
        fetchPolicies();
      }
    } catch (err) {
      console.error("Error saving policy:", err);
      if (axios.isAxiosError(err)) {
        const errorData = err.response?.data;
        const errorMessage =
          Array.isArray(errorData?.message)
            ? errorData.message.join(", ")
            : errorData?.message || errorData?.error || "Failed to save policy";
        toast.error(errorMessage);
      } else {
        toast.error(err instanceof Error ? err.message : "Failed to save policy");
      }
    }
  };
  
  const handleDeletePolicies = async (guids: string[]) => {
    try {
      if (guids.length === 1) {
        // Single delete: DELETE /policy/id
        await apiClient.delete(`/policy/${guids[0]}`);
      } else {
        // Multiple delete: DELETE /policy with body {"ids": [...]}
        await apiClient.delete(`/policy`, { data: { ids: guids } });
      }
      toast.success(`${guids.length} ${guids.length === 1 ? "policy" : "policies"} deleted successfully`);
      await fetchPolicies();
    } catch (err) {
      console.error("Error deleting policies:", err);
      toast.error(`Failed to delete policies: ${err.response?.data?.message || err.message}`);
    }
  };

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
    return <div className="flex justify-center items-center h-64">Loading policies...</div>;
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
  );
}
