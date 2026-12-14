import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const emails = ["owner","manager","cashier","steward","kitchen","store"].map(role=>`${role}@kitchendiaries.local`);
async function main(){
  const password = process.env.SEED_DEMO_PASSWORD ?? "";
  if(password.length<12 || Buffer.byteLength(password)>72) throw new Error("Set a new private SEED_DEMO_PASSWORD (12–72 bytes).");
  const owner=await prisma.user.findUnique({where:{email:emails[0]},select:{restaurantId:true,role:true}});
  if(!owner || owner.role!=="OWNER") throw new Error("Original demo owner not found; no changes made.");
  const hash=await bcrypt.hash(password,12);
  const result=await prisma.user.updateMany({where:{restaurantId:owner.restaurantId,email:{in:emails}},data:{password:hash}});
  console.log(`Updated ${result.count} existing demo accounts. No other data changed.`);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>prisma.$disconnect());
