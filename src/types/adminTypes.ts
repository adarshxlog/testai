// export interface Policy {
//     name: string
//     assignedRoles: string[]
//     modulesIncluded: string[]
//     modified: string
//   }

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
    name: string
    assignedPolicies: string[]
  }
  
  export interface ExpressionRule {
    columnName: string
    expression: string
    value: string | string[]
    secondValue?: string
  }
  
  // export interface Module {
  //   name: string
  //   tables: string[]
  //   submodules?: Module[]
  // }
  
    // export interface Table {
    //     name: string
    //     columns: string[]
    // }  

    export interface Module {
      name: string;
      guid: string;
      tables: string[];
      submodules: string[];
    }