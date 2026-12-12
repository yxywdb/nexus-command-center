import test from "node:test";
import assert from "node:assert/strict";
import {orderedProjects,moveVisible,readOrder,writeOrder} from "../public/order.js";
const ids=a=>a.map(id=>({id}));
test("custom order preserves stable IDs and appends new projects",()=>{assert.deepEqual(orderedProjects(ids(["a","b","c","d"]),["c","missing","a","c"]).map(p=>p.id),["c","a","b","d"]);});
test("forward and backward moves",()=>{assert.deepEqual(moveVisible(["a","b","c"],["a","b","c"],"a","c"),["b","c","a"]);assert.deepEqual(moveVisible(["a","b","c"],["a","b","c"],"c","a"),["c","a","b"]);});
test("filtered sorting preserves hidden positions",()=>{assert.deepEqual(moveVisible(["a","hidden","b","c"],["a","b","c"],"c","a"),["c","hidden","a","b"]);});
test("invalid or same target is a no-op",()=>{assert.deepEqual(moveVisible(["a","b"],["a"],"a","b"),["a","b"]);assert.deepEqual(moveVisible(["a","b"],["a","b"],"a","a"),["a","b"]);});
test("source-scoped order survives storage reload",()=>{const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};assert.equal(writeOrder("notion",["b","a"],storage),true);assert.deepEqual(readOrder("notion",storage),["b","a"]);assert.deepEqual(readOrder("demo",storage),[]);});
