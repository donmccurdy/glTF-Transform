import { ok, strictEqual } from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, test } from 'node:test';
import { Document } from '@gltf-transform/core';
import { Graph } from 'property-graph';

describe('core::Document', () => {
	test('graph lookup across module formats', () => {
		const require = createRequire(import.meta.url);
		const { Document: CommonJSDocument } = require('@gltf-transform/core') as typeof import('@gltf-transform/core');
		const document = new Document();
		const commonJSDocument = new CommonJSDocument();

		strictEqual(CommonJSDocument.fromGraph(document.createTexture().getGraph()), document);
		strictEqual(Document.fromGraph(commonJSDocument.getRoot().getGraph()), commonJSDocument);
		strictEqual(document.getGraph(), document);
		strictEqual(Document.fromGraph(new Graph()), null);
	});

	test('transform', async () => {
		const document = new Document();

		await document.transform(
			(c) => c.createTexture(''),
			(c) => c.createBuffer(''),
		);

		strictEqual(document.getRoot().listTextures().length, 1, 'transform 1');
		strictEqual(document.getRoot().listBuffers().length, 1, 'transform 2');
	});

	test('defaults', () => {
		// offering to the code coverage gods.
		const document = new Document();

		document.createAccessor('test');
		document.createAnimation('test');
		document.createAnimationChannel('test');
		document.createAnimationSampler('test');
		document.createBuffer('test');
		document.createCamera('test');
		document.createMesh('test');
		document.createNode('test');
		document.createPrimitive();
		document.createPrimitiveTarget('test');
		document.createScene('test');
		document.createSkin('test');

		ok(true);
	});
});
