import { deepEqual, equal, ok, strictEqual } from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
	Document,
	Extension,
	ExtensionProperty,
	PropertyType,
	type ReaderContext,
	type WriterContext,
} from '@gltf-transform/core';
import { cloneDocument } from '@gltf-transform/functions';
import { createPlatformIO } from '@gltf-transform/test-utils';

const EXTENSION_NAME = 'TEST_node_gizmo';

type GizmoDef = { isGizmo: true };

class GizmoExtension extends Extension {
	static EXTENSION_NAME = EXTENSION_NAME;
	public extensionName = EXTENSION_NAME;
	createGizmo() {
		return new Gizmo(this.document.getGraph());
	}
	createSubGizmo() {
		return new SubGizmo(this.document.getGraph());
	}
	write(context: WriterContext): this {
		for (const node of this.document.getRoot().listNodes()) {
			if (node.getExtension(EXTENSION_NAME)) {
				const nodeDef = context.jsonDoc.json.nodes[context.nodeIndexMap.get(node)];
				nodeDef.extensions = { TEST_node_gizmo: { isGizmo: true } };
			}
		}
		return this;
	}
	read(context: ReaderContext) {
		context.jsonDoc.json.nodes.forEach((nodeDef, index) => {
			const extensionDef = nodeDef.extensions && (nodeDef.extensions.TEST_node_gizmo as GizmoDef);
			if (!extensionDef || !extensionDef.isGizmo) return;
			const extension = this.document.createExtension(GizmoExtension) as GizmoExtension;
			context.nodes[index].setExtension(EXTENSION_NAME, extension.createGizmo());
		});
		return this;
	}
}

class Gizmo extends ExtensionProperty {
	public static EXTENSION_NAME = EXTENSION_NAME;
	declare public extensionName: typeof EXTENSION_NAME;
	declare public propertyType: 'Gizmo';
	declare public parentTypes: [PropertyType.NODE];
	init() {
		this.extensionName = EXTENSION_NAME;
		this.propertyType = 'Gizmo';
		this.parentTypes = [PropertyType.NODE];
	}
}

class SubGizmo extends ExtensionProperty {
	public static EXTENSION_NAME = EXTENSION_NAME;
	declare public extensionName: typeof EXTENSION_NAME;
	declare public propertyType: 'SubGizmo';
	declare public parentTypes: ['Gizmo'];
	init() {
		this.extensionName = EXTENSION_NAME;
		this.propertyType = 'SubGizmo';
		this.parentTypes = ['Gizmo'];
	}
}

describe('core::Extension', () => {
	test('list', () => {
		const document = new Document();
		const extension = document.createExtension(GizmoExtension);

		deepEqual(document.getRoot().listExtensionsUsed(), [extension], 'listExtensionsUsed()');
		deepEqual(document.getRoot().listExtensionsRequired(), [], 'listExtensionsRequired()');

		extension.setRequired(true);
		deepEqual(document.getRoot().listExtensionsRequired(), [extension], 'listExtensionsRequired()');

		extension.dispose();
		deepEqual(document.getRoot().listExtensionsUsed(), [], 'listExtensionsUsed()');
		deepEqual(document.getRoot().listExtensionsRequired(), [], 'listExtensionsRequired()');
	});

	test('property', () => {
		const document = new Document();
		const extension = document.createExtension(GizmoExtension) as GizmoExtension;
		const gizmo = extension.createGizmo();
		const node = document.createNode('MyNode');

		strictEqual(node.getExtension(EXTENSION_NAME), null, 'getExtension() → null (1)');

		// Add ExtensionProperty.

		node.setExtension(EXTENSION_NAME, gizmo);
		strictEqual(node.getExtension(EXTENSION_NAME), gizmo, 'getExtension() → gizmo');
		deepEqual(node.listExtensions(), [gizmo], 'listExtensions() → [gizmo x1]');

		// Remove ExtensionProperty.

		node.setExtension(EXTENSION_NAME, null);
		strictEqual(node.getExtension(EXTENSION_NAME), null, 'getExtension() → null (2)');

		// Dispose ExtensionProperty.

		node.setExtension(EXTENSION_NAME, gizmo);
		gizmo.dispose();
		strictEqual(node.getExtension(EXTENSION_NAME), null, 'getExtension() → null (3)');

		// Dispose Extension.

		node.setExtension(EXTENSION_NAME, extension.createGizmo());
		extension.dispose();
		strictEqual(node.getExtension(EXTENSION_NAME), null, 'getExtension() → null (4)');
	});

	test('i/o', async () => {
		const io = (await createPlatformIO()).registerExtensions([GizmoExtension]);
		const document = new Document();
		const extension = document.createExtension(GizmoExtension) as GizmoExtension;
		document.createNode().setExtension(EXTENSION_NAME, extension.createGizmo());

		const options = { basename: 'extensionTest' };

		let jsonDoc;
		let resultDoc;

		// Write (unregistered).

		jsonDoc = await (await createPlatformIO()).writeJSON(document, options);
		deepEqual(jsonDoc.json.extensionsUsed, undefined, 'write extensionsUsed (unregistered)');

		// Write (registered).

		jsonDoc = await io.writeJSON(document, options);
		deepEqual(jsonDoc.json.extensionsUsed, ['TEST_node_gizmo'], 'write extensionsUsed (registered)');
		strictEqual(jsonDoc.json.extensionsRequired, undefined, 'omit extensionsRequired');
		strictEqual(jsonDoc.json.nodes[0].extensions.TEST_node_gizmo.isGizmo, true, 'extend node');

		// Read.

		resultDoc = await io.readJSON(jsonDoc);
		deepEqual(
			resultDoc
				.getRoot()
				.listExtensionsUsed()
				.map((ext) => ext.extensionName),
			['TEST_node_gizmo'],
			'roundtrip extensionsUsed',
		);
		deepEqual(resultDoc.getRoot().listExtensionsRequired(), [], 'roundtrip omit extensionsRequired');
		strictEqual(
			resultDoc.getRoot().listNodes()[0].getExtension(EXTENSION_NAME).extensionName,
			'TEST_node_gizmo',
			'roundtrip extend node',
		);

		// Write + read with extensionsRequired.

		extension.setRequired(true);
		jsonDoc = await io.writeJSON(document, options);
		deepEqual(jsonDoc.json.extensionsRequired, ['TEST_node_gizmo'], 'write extensionsRequired');
		resultDoc = await io.readJSON(jsonDoc);
		deepEqual(
			resultDoc
				.getRoot()
				.listExtensionsRequired()
				.map((ext) => ext.extensionName),
			['TEST_node_gizmo'],
			'roundtrip extensionsRequired',
		);
	});

	test('clone', () => {
		const document = new Document();
		const extension = document.createExtension(GizmoExtension) as GizmoExtension;
		const gizmo = extension.createGizmo();
		document.createNode().setExtension(EXTENSION_NAME, gizmo);

		let docClone: Document;
		ok(gizmo.clone(), 'clones gizmo');
		ok((docClone = cloneDocument(document)), 'clones document');
		ok(docClone.getRoot().listNodes()[0].getExtension(EXTENSION_NAME), 'preserves gizmo');
	});

	test('stable execution order', async () => {
		const readOrder: string[] = [];
		const writeOrder: string[] = [];

		abstract class MockExtension extends Extension {
			prewrite(): this {
				writeOrder.push(this.extensionName);
				return this;
			}
			write(): this {
				writeOrder.push(this.extensionName);
				return this;
			}
			preread() {
				readOrder.push(this.extensionName);
				return this;
			}
			read() {
				readOrder.push(this.extensionName);
				return this;
			}
		}

		class ExtensionA extends MockExtension {
			static EXTENSION_NAME = 'A';
			extensionName = 'A';
		}

		class ExtensionB extends MockExtension {
			static EXTENSION_NAME = 'B';
			extensionName = 'B';
			prereadTypes = [PropertyType.MATERIAL];
			prewriteTypes = [PropertyType.MATERIAL];
		}

		class ExtensionC extends MockExtension {
			static EXTENSION_NAME = 'C';
			extensionName = 'C';
			prereadTypes = [PropertyType.MESH];
			prewriteTypes = [PropertyType.MESH];
		}

		// Execution order must be stable regardless of the order in which
		// extensions are registered.
		const expectedOrder = ['B', 'C', 'A', 'B', 'C'];

		// Alphabetical.

		const extensions = [ExtensionA, ExtensionB, ExtensionC];
		const io = (await createPlatformIO()).registerExtensions(extensions);
		const document = new Document();
		extensions.forEach((Ext) => document.createExtension(Ext));
		const glb = await io.writeBinary(document);
		const rtDocument = await io.readBinary(glb);
		const extensionNames = rtDocument
			.getRoot()
			.listExtensionsUsed()
			.map((ext) => ext.extensionName);

		deepEqual(writeOrder, expectedOrder, 'write order');
		deepEqual(readOrder, expectedOrder, 'read order');
		deepEqual(extensionNames, ['A', 'B', 'C'], 'extension order');

		// Reset.

		writeOrder.length = 0;
		readOrder.length = 0;

		// Reverse alphabetical.

		const extensionsReversed = extensions.slice().reverse();
		const ioReversed = (await createPlatformIO()).registerExtensions(extensionsReversed);
		const documentReversed = new Document();
		extensionsReversed.forEach((Ext) => documentReversed.createExtension(Ext));
		const glbReversed = await ioReversed.writeBinary(documentReversed);
		const rtDocumentReversed = await ioReversed.readBinary(glbReversed);
		const extensionNamesReversed = rtDocumentReversed
			.getRoot()
			.listExtensionsUsed()
			.map((ext) => ext.extensionName);

		deepEqual(writeOrder, expectedOrder, 'write order (reversed)');
		deepEqual(readOrder, expectedOrder, 'read order (reversed)');
		deepEqual(extensionNamesReversed, ['A', 'B', 'C'], 'extension order (reversed)');
	});

	test('nesting', () => {
		const document = new Document();
		const extension = document.createExtension(GizmoExtension) as GizmoExtension;
		const gizmo = extension.createGizmo();
		const subgizmo = extension.createSubGizmo();

		document.createNode().setExtension(EXTENSION_NAME, gizmo);
		gizmo.setExtension(EXTENSION_NAME, subgizmo);

		equal(subgizmo, gizmo.getExtension(EXTENSION_NAME), 'stores nested extension');
		deepEqual(extension.listProperties(), [gizmo, subgizmo], 'lists extension properties');

		const documentClone = cloneDocument(document);
		const gizmoClone = documentClone.getRoot().listNodes()[0].getExtension(EXTENSION_NAME);
		const subgizmoClone = gizmoClone.getExtension(EXTENSION_NAME);

		equal(gizmoClone.propertyType, 'Gizmo', 'clones gizmo');
		equal(subgizmoClone.propertyType, 'SubGizmo', 'clones subgizmo');
	});
});
