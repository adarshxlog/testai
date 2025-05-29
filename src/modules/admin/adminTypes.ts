// Add these types if they don't already exist in your adminTypes.ts file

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
  }
  
  export interface Module {
    guid: string;
    name: string;
    tables: string[];
    submodules: Module[];
  }
  
  export interface Policy {
    guid?: string;
    name: string;
    assignedRoles: string[];
    modulesIncluded: string[];
    moduleGuids: string[];
    modified: string;
    rules?: ExpressionRule[];
  }

  export interface Role {
    guid: string;
    name: string;
    description?: string;
  }
  