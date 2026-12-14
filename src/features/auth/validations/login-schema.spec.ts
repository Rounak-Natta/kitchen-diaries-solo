import { describe, expect, it } from "vitest";
import { loginSchema } from "./login-schema";
describe("independent login",()=>{
  it("accepts an email and password without activation",()=>{
    const result=loginSchema.parse({email:" OWNER@example.com ",password:"PrivatePassword123"});
    expect(result).toEqual({email:"owner@example.com",password:"PrivatePassword123"});
  });
  it("rejects invalid input",()=>{
    expect(loginSchema.safeParse({email:"bad",password:""}).success).toBe(false);
  });
  it("ignores legacy activation metadata rather than requiring it",()=>{
    const result=loginSchema.parse({email:"owner@example.com",password:"password",deviceKey:"legacy",activationCode:"old"});
    expect(result).not.toHaveProperty("deviceKey");
  });
});
