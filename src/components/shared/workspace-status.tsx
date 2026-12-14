import { formatStatus, statusTone } from "./workspace-format";
export function WorkspaceStatus({value}: {value:string}) {
  return <span className={`kd-status kd-status--${statusTone(value)}`}>{formatStatus(value)}</span>;
}
