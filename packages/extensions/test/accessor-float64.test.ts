import { deepEqual, ok, strictEqual } from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Accessor, Document, NodeIO, VertexLayout } from '@gltf-transform/core';
import { KHRAccessorFloat64 } from '@gltf-transform/extensions';
import { cloneDocument } from '@gltf-transform/functions';

const WRITER_OPTIONS = { basename: 'extensionTest' };

describe('extensions::KHRAccessorFloat64', () => {
	test('basic', async () => {
		const document = new Document();
		const io = new NodeIO().registerExtensions([KHRAccessorFloat64]);

		document.createExtension(KHRAccessorFloat64).setRequired(true);

		const buffer = document.createBuffer();
		const position = document
			.createAccessor()
			.setType('VEC3')
			.setArray(new Float64Array([0, 1, 2]))
			.setBuffer(buffer);
		const prim = document.createPrimitive().setAttribute('POSITION', position);
		document.createMesh().addPrimitive(prim);

		const jsonDoc = await io.writeJSON(document, WRITER_OPTIONS);
		deepEqual(jsonDoc.json.extensionsUsed, [KHRAccessorFloat64.EXTENSION_NAME], 'writes extensionsUsed');
		deepEqual(jsonDoc.json.extensionsRequired, [KHRAccessorFloat64.EXTENSION_NAME], 'writes extensionsRequired');

		const rtDocument = await io.readJSON(jsonDoc);

		const rtExtensions = rtDocument.getRoot().listExtensionsRequired();
		const rtExtension = rtExtensions.find((ext) => ext.extensionName === 'KHR_accessor_float64');
		ok(rtExtension, 'reads KHR_accessor_float64');

		const rtPrim = rtDocument.getRoot().listMeshes()[0].listPrimitives()[0];
		const rtAccessor = rtPrim.getAttribute('POSITION');

		strictEqual(rtAccessor.getComponentType(), Accessor.ComponentType.FLOAT64, 'componentType == FLOAT64');
		ok(rtAccessor.getArray() instanceof Float64Array, 'array instanceof Float64Array');
		deepEqual(Array.from(rtAccessor.getArray()), [0, 1, 2], 'array contents');
	});

	test('8-byte alignment', async () => {
		for (const vertexLayout of [VertexLayout.INTERLEAVED, VertexLayout.SEPARATE]) {
			const document = new Document();
			const io = new NodeIO().registerExtensions([KHRAccessorFloat64]).setVertexLayout(vertexLayout);

			document.createExtension(KHRAccessorFloat64).setRequired(true);

			// Odd-sized data before and between float64 accessors forces padding.
			const buffer = document.createBuffer();
			const indices = document
				.createAccessor()
				.setArray(new Uint16Array([0, 1, 2]))
				.setBuffer(buffer);
			const color = document
				.createAccessor()
				.setType('VEC3')
				.setArray(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8]))
				.setNormalized(true)
				.setBuffer(buffer);
			const normal = document
				.createAccessor()
				.setType('VEC3')
				.setArray(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]))
				.setBuffer(buffer);
			const position = document
				.createAccessor()
				.setType('VEC3')
				.setArray(new Float64Array([0, 1, 2, 3, 4, 5, 6, 7, 8]))
				.setBuffer(buffer);
			// Unused accessor, written to a separate buffer view.
			document
				.createAccessor()
				.setType('SCALAR')
				.setArray(new Float64Array([1, 2, 3]))
				.setBuffer(buffer);
			const prim = document
				.createPrimitive()
				.setIndices(indices)
				.setAttribute('COLOR_0', color)
				.setAttribute('NORMAL', normal)
				.setAttribute('POSITION', position);
			document.createMesh().addPrimitive(prim);

			const glb = await io.writeBinary(document);

			// BIN chunk data must begin on an 8-byte boundary.
			const view = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
			const jsonByteLength = view.getUint32(12, true);
			const binDataByteOffset = 12 + 8 + jsonByteLength + 8;
			strictEqual(view.getUint32(binDataByteOffset - 4, true), 0x004e4942, 'BIN chunk');
			strictEqual(binDataByteOffset % 8, 0, `${vertexLayout}: BIN chunk aligned`);

			// Float64 accessors must be aligned to 8-byte boundaries within the buffer.
			const { json } = await io.binaryToJSON(glb);
			for (const accessorDef of json.accessors!) {
				const bufferViewDef = json.bufferViews![accessorDef.bufferView!];
				const byteOffset = (bufferViewDef.byteOffset || 0) + (accessorDef.byteOffset || 0);
				if (accessorDef.componentType === Accessor.ComponentType.FLOAT64) {
					strictEqual(byteOffset % 8, 0, `${vertexLayout}: float64 accessor aligned`);
					strictEqual((bufferViewDef.byteStride || 8) % 8, 0, `${vertexLayout}: float64 stride aligned`);
				}
			}

			const rtDocument = await io.readBinary(glb);
			const rtPrim = rtDocument.getRoot().listMeshes()[0].listPrimitives()[0];
			deepEqual(Array.from(rtPrim.getAttribute('POSITION')!.getArray()!), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
			deepEqual(Array.from(rtPrim.getAttribute('NORMAL')!.getArray()!), [0, 0, 1, 0, 0, 1, 0, 0, 1]);
			deepEqual(Array.from(rtPrim.getAttribute('COLOR_0')!.getArray()!), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
			deepEqual(Array.from(rtPrim.getIndices()!.getArray()!), [0, 1, 2]);
		}
	});

	test('copy', () => {
		const document = new Document();
		document.createExtension(KHRAccessorFloat64).setRequired(true);

		strictEqual(cloneDocument(document).getRoot().listExtensionsUsed().length, 1, 'copy KHRAccessorFloat64');
	});
});
