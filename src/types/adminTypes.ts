export interface ColumnInfo {
  column_name: string;
  data_type: string;
  detailed_type: string;
  nullable: boolean;
}

export interface ExpressionRule {
  tableName: string;
  columnName: string;
  expression: string;
  value: string | string[];
  secondValue?: string;
}

export interface Module {
  name: string;
  guid: string;
  tables: string[];
  submodules: string[];
}

export interface Policy {
  name: string;
  assignedRoles: string[];
  modulesIncluded: string[];
  moduleGuids?: string[];
  modified: string;
  guid?: string;
  rules?: ExpressionRule[];
}

export interface Role {
  name: string;
  assignedPolicies: string[];
}