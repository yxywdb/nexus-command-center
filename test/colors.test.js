import test from "node:test";import assert from "node:assert/strict";
import {cardPalette,defaultCardColor,presetColor} from "../public/colors.js";
test("16 unique valid muted colors and defaults",()=>{assert.equal(cardPalette.length,16);assert.equal(new Set(cardPalette.map(x=>x[1])).size,16);for(const [,c] of cardPalette)assert.equal(presetColor(c),c);for(const p of ["高","中","低","未知"])assert.ok(cardPalette.some(([,c])=>c===defaultCardColor(p)));});
test("legacy color migrates to a fixed preset; invalid is ignored",()=>{assert.equal(presetColor("#B59A83"),"#b59a83");assert.equal(presetColor("#b69a83"),"#b59a83");assert.ok(cardPalette.some(([,c])=>c===presetColor("#ff0000")));assert.equal(presetColor("bad"),null);assert.equal(presetColor(null),null);});
