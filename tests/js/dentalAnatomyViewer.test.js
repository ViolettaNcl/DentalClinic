import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DENTITION} from '../../wwwroot/assets/js/studio/studioModel.js';
import {layeredModelFileForTooth,modelFileForTooth,tissueType,visibleTissue,VIEWER_URL} from '../../wwwroot/assets/js/studio/anatomyViewer.js';
const root=new URL('../../wwwroot/assets/models/dental-studio/',import.meta.url);
test('32 FDI choices map to 8 layered GLBs and existing surface assets',()=>{const names=new Set();for(const n of DENTITION){const file=layeredModelFileForTooth(n);names.add(file);const bytes=readFileSync(new URL(file,root));assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);const len=bytes.readUInt32LE(12);const gltf=JSON.parse(bytes.toString('utf8',20,20+len));assert.ok(gltf.nodes.some(n=>tissueType(n.name)==='enamel'));assert.ok(gltf.nodes.some(n=>tissueType(n.name)==='pulp'));assert.equal(readFileSync(new URL(modelFileForTooth(n),root)).toString('ascii',0,4),'glTF');}assert.equal(names.size,8);assert.throws(()=>layeredModelFileForTooth(99));});
test('tissue controls filter actual layer names',()=>{assert.equal(tissueType('canal-mesial-1-36'),'pulp');assert.equal(tissueType('dentin-coronal-36'),'dentin');assert.equal(visibleTissue('enamel','dentin'),false);assert.equal(visibleTissue('dentin','dentin'),true);assert.equal(visibleTissue('pulp','pulp'),true);assert.equal(visibleTissue('cementum','pulp'),false);});
test('3D runtime is self hosted',()=>{assert.match(VIEWER_URL,/^\/assets\/vendor\/dental-three\//);assert.ok(readFileSync(new URL('../../wwwroot'+VIEWER_URL,import.meta.url)).length>100000);});
