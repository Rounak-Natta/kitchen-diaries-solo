import { describe, expect, it } from "vitest";
import { POST as activate } from "./device/activate/route";
import { GET as status } from "./device/status/route";
import { POST as reserve } from "./sync/reserve/route";
import { POST as push } from "./sync/push/route";
import { POST as ack } from "./sync/ack/route";
import { GET as pull } from "./sync/pull/route";
import { GET as snapshot } from "./sync/snapshot/route";
describe("retired device and offline endpoints",()=>{
  for(const [name,handler] of Object.entries({activate,status,reserve,push,ack,pull,snapshot})){
    it(`${name} is disabled`,async()=>{
      const res=await handler(new Request("http://localhost/api/legacy"));
      expect(res.status).toBe(410);
      expect((await res.json()).success).toBe(false);
    });
  }
});
