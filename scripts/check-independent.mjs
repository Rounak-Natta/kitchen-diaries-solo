import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const tests = {
  'No global background sync': () => assert.doesNotMatch(read('src/app/layout.tsx'), /<SyncBootstrap/),
  'No login warmup or device gate': () => {const src=read('src/app/(auth)/login/page.tsx'); assert.doesNotMatch(src,/warmPwaRoutes|getDeviceId|activationCode/); assert.match(src,/method="post"/);},
  'Login keeps password and active account checks': () => {const src=read('src/app/api/auth/login/route.ts'); assert.match(src,/comparePassword/); assert.match(src,/isActive: true/); assert.match(src,/rateLimit\(/); assert.doesNotMatch(src,/prisma\.(subscription|device)|activateRestaurant/);},
  'POS uses authorized live menu': () => {const src=read('src/app/(dashboard)/orders/new/page.tsx'); assert.match(src,/getMenuData\(user.restaurantId\)/); assert.match(src,/ORDERS_CREATE/);},
  'No foreground sync on order lifecycle': () => {const src=read('src/app/(dashboard)/orders/[orderId]/lifecycle/page.tsx'); assert.match(src,/getOrderLifecycle\(user.restaurantId, orderId\)/); assert.doesNotMatch(src,/runSync|localDb/);},
  'Server mutation paths retained': () => {for(const [file,action] of [['orders/components/complete-order-button.tsx','createOrder'],['billing/components/billing-form.tsx','createBill'],['billing/components/additional-payment-form.tsx','addPaymentToBill'],['inventory/components/inventory-adjustment-form.tsx','createManualInventoryTransaction']]){const src=read('src/features/'+file); assert.match(src,new RegExp('await '+action+'\\(')); assert.doesNotMatch(src,/await (createOffline|addOffline)|runSync\(/);}},
  'No periodic notification polling': () => assert.doesNotMatch(read('src/features/notifications/components/notification-center.tsx'), /setInterval|visibilitychange/),
  'Legacy endpoints disabled': () => {for (const path of ['device/activate','device/status','sync/push','sync/pull','sync/ack','sync/reserve','sync/snapshot']) assert.match(read('src/app/api/'+path+'/route.ts'),/status: 410/);},
  'Worker does not cache authenticated pages': () => assert.doesNotMatch(read('public/sw.js'), /respondWith|warmCore|addEventListener\("fetch"/),
  'Seed refuses nonempty DB and contains no old activation code': () => {const src=read('prisma/seed.ts'); assert.match(src,/prisma.restaurant.count/); assert.match(src,/SEED_DEMO_PASSWORD/); assert.doesNotMatch(src,/prisma.activationCode.create|Demo@12345/);},
  'Tenant-scoped parameterized order list': () => assert.match(read('src/features/orders/queries/get-orders.ts'), /"restaurantId" = \$\{restaurantId\}/),
  'Vercel region matches supplied database': () => assert.deepEqual(JSON.parse(read('vercel.json')).regions,['hnd1']),
};
for (const [name, test] of Object.entries(tests)) {test(); console.log('PASS '+name);}
console.log(`${Object.keys(tests).length} source-level checks passed (not runtime tests).`);
