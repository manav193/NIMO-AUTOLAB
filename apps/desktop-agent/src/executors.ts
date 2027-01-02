import path from "node:path";
import type { AgentCommand, CommandResult } from "./machine-agent.js";

export interface AppRegistration { id:string; executablePath:string; }
export interface WorkspacePolicy { allowedRoots:string[]; }

function normalizeAllowedPath(rawPath:string):string|null {
  if(!rawPath || rawPath.includes("\0")) return null;
  const slashed=rawPath.replaceAll("\\","/");
  if(/^[a-zA-Z]:(\/|$)/.test(slashed)){
    const drive=slashed.slice(0,2).toLowerCase();
    const rest=slashed.slice(2) || "/";
    const normalizedRest=path.posix.normalize(rest).replace(/\/+$/,"") || "/";
    return `${drive}${normalizedRest.toLowerCase()}`;
  }
  if(slashed.startsWith("/")){
    const normalized=path.posix.normalize(slashed).replace(/\/+$/,"") || "/";
    return normalized.toLowerCase();
  }
  return null;
}

function withinRoot(target:string, roots:string[]):boolean {
  const normalizedTarget=normalizeAllowedPath(target);
  if(!normalizedTarget) return false;
  return roots.some(root=>{
    const normalizedRoot=normalizeAllowedPath(root);
    if(!normalizedRoot) return false;
    if(normalizedTarget===normalizedRoot) return true;
    const prefix=normalizedRoot.endsWith("/") ? normalizedRoot : `${normalizedRoot}/`;
    return normalizedTarget.startsWith(prefix);
  });
}

export class SafeActionExecutor {
  constructor(
    private readonly apps:AppRegistration[]=[],
    private readonly workspace:WorkspacePolicy={allowedRoots:[]}
  ) {}

  execute(command:AgentCommand):CommandResult {
    if(command.action==="GET_MACHINE_STATUS")
      return {commandId:command.commandId,machineId:command.machineId,status:"COMPLETED"};
    if(command.action==="OPEN_APP"){
      const app=String(command.parameters.app??"");
      if(!this.apps.some(x=>x.id===app))
        return {commandId:command.commandId,machineId:command.machineId,status:"REJECTED",errorCode:"APP_NOT_ALLOWLISTED"};
      return {commandId:command.commandId,machineId:command.machineId,status:"COMPLETED"};
    }
    if(["OPEN_FILE","OPEN_WORKSPACE","SAVE_WORKSPACE"].includes(command.action)){
      const path=String(command.parameters.path??command.parameters.workspacePath??"");
      if(!path || !withinRoot(path,this.workspace.allowedRoots))
        return {commandId:command.commandId,machineId:command.machineId,status:"REJECTED",errorCode:"PATH_OUTSIDE_ALLOWED_ROOT"};
      return {commandId:command.commandId,machineId:command.machineId,status:"COMPLETED"};
    }
    if(["LOCK_SESSION","END_SESSION","CLOSE_APP"].includes(command.action))
      return {commandId:command.commandId,machineId:command.machineId,status:"COMPLETED"};
    return {commandId:command.commandId,machineId:command.machineId,status:"REJECTED",errorCode:"UNSUPPORTED_ACTION"};
  }
}

export function createWindowsExecutor(apps:AppRegistration[],allowedRoots:string[]):SafeActionExecutor {
  return new SafeActionExecutor(apps,{allowedRoots});
}
