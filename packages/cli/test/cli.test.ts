import { deepEqual, ok, strictEqual } from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { stripVTControlCharacters } from 'node:util';
import { mockConsoleLog, program, programReady } from '@gltf-transform/cli';
import { Document, FileUtils, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import { MeshoptDecoder } from 'meshoptimizer';
import tmp from 'tmp';

tmp.setGracefulCleanup();

describe('cli::cli', () => {
	test('copy', async () => {
		await programReady;
		const io = new NodeIO();
		const input = tmp.tmpNameSync({ postfix: '.glb' });
		const output = tmp.tmpNameSync({ postfix: '.glb' });

		const document = new Document();
		document.createBuffer();
		document.createAccessor().setArray(new Uint8Array([1, 2, 3]));
		document.createMaterial('MyMaterial').setBaseColorFactor([1, 0, 0, 1]);
		await io.write(input, document);

		return program.exec(['copy', input, output]).then(async () => {
			const doc2 = await io.read(output);
			ok(doc2, 'roundtrip document');
			strictEqual(doc2.getRoot().listMaterials()[0].getName(), 'MyMaterial', 'roundtrip material');
		});
	});

	test('meshopt', async () => {
		await programReady;
		await MeshoptDecoder.ready;
		const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
			'meshopt.decoder': MeshoptDecoder,
		});
		const input = path.resolve(import.meta.dirname, 'in', 'chr_knight.glb');
		const output = tmp.tmpNameSync({ postfix: '.glb' });

		return program.exec(['meshopt', input, output], { silent: true }).then(async () => {
			const doc2 = await io.read(output);
			ok(doc2, 'meshopt succeeds');
		});
	});

	test('draco', async () => {
		await programReady;
		const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
			'draco3d.decoder': await draco3d.createDecoderModule(),
			'draco3d.encoder': await draco3d.createEncoderModule(),
		});
		const input = path.resolve(import.meta.dirname, 'in', 'chr_knight.glb');
		const output = tmp.tmpNameSync({ postfix: '.glb' });

		return program.exec(['draco', input, output], { silent: true }).then(async () => {
			const doc2 = await io.read(output);
			ok(doc2, 'draco succeeds');
		});
	});

	test('optimize', async () => {
		await programReady;
		await MeshoptDecoder.ready;
		const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
			'meshopt.decoder': MeshoptDecoder,
		});
		const input = path.resolve(import.meta.dirname, 'in', 'chr_knight.glb');
		const output = tmp.tmpNameSync({ postfix: '.glb' });

		return program.exec(['optimize', input, output], { silent: true }).then(async () => {
			const doc2 = await io.read(output);
			ok(doc2, 'optimize succeeds');
		});
	});

	test('validate', async () => {
		mockConsoleLog(() => {});

		await programReady;
		const io = new NodeIO();
		const input = tmp.tmpNameSync({ postfix: '.glb' });

		const document = new Document();
		document.createBuffer();
		document.createAccessor().setArray(new Uint8Array([1, 2, 3]));
		document.createMaterial('MyMaterial').setBaseColorFactor([1, 0, 0, 1]);
		await io.write(input, document);

		await program.exec(['validate', input], { silent: true });
	});

	test('inspect', async () => {
		const output: string[] = [];
		mockConsoleLog((...args) => output.push(args.join(' ')));

		await programReady;
		const io = new NodeIO();
		const input = tmp.tmpNameSync({ postfix: '.glb' });

		const document = new Document();
		document.createBuffer();
		document.createAccessor().setArray(new Uint8Array([1, 2, 3]));
		document.createMesh('MyMesh');
		const texture = document
			.createTexture('MyTexture')
			.setMimeType('image/png')
			.setImage(
				new Uint8Array([
					0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
					0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00, 0x04, 0x08, 0x06, 0x00, 0x00, 0x00,
				]),
			);
		document.createMaterial('MyMaterial').setBaseColorFactor([1, 0, 0, 1]).setBaseColorTexture(texture);
		document.createScene('MyScene').addChild(document.createNode('MyNode'));
		document.createAnimation();
		await io.write(input, document);
		await runSilent(async () => program.exec(['inspect', input], { silent: true }));

		const text = stripVTControlCharacters(output.join('\n'));
		ok(text.includes('renderVertexCount¹'), 'scenes renderVertexCount footnote marker');
		ok(text.includes('uploadVertexCount²'), 'scenes uploadVertexCount footnote marker');
		ok(text.includes('uploadNaiveVertexCount³'), 'scenes uploadNaiveVertexCount footnote marker');
		ok(text.includes('size⁴'), 'meshes size footnote marker');
		ok(text.includes('gpuSize⁵'), 'textures gpuSize footnote marker');
	});

	test('merge', async () => {
		await programReady;
		const io = new NodeIO();
		const inputA = tmp.tmpNameSync({ postfix: '.glb' });
		const inputB = tmp.tmpNameSync({ postfix: '.glb' });
		const inputC = tmp.tmpNameSync({ postfix: '.png' });
		const output = tmp.tmpNameSync({ postfix: '.glb' });

		const documentA = new Document();
		documentA.createScene('SceneA');
		const bufA = documentA.createBuffer('BufferA');
		documentA
			.createAccessor()
			.setArray(new Uint8Array([1, 2, 3]))
			.setBuffer(bufA);
		await io.write(inputA, documentA);

		const documentB = new Document();
		documentB.createScene('');
		const bufB = documentB.createBuffer('BufferB');
		documentB
			.createAccessor()
			.setArray(new Uint8Array([1, 2, 3]))
			.setBuffer(bufB);
		await io.write(inputB, documentB);

		fs.writeFileSync(inputC, new Uint8Array([1, 2, 3, 4, 5]));

		await program
			// https://github.com/mattallty/Caporal.js/issues/195
			.exec(['merge', [inputA, inputB, inputC, output].join(',')], { silent: true });

		const document = await io.read(output);
		const root = document.getRoot();
		const sceneNames = root.listScenes().map((s) => s.getName());
		const texName = root.listTextures()[0].getName();
		deepEqual(sceneNames, ['SceneA', FileUtils.basename(inputB)], 'merge scenes');
		strictEqual(texName, FileUtils.basename(inputC), 'merge textures');
	});
});

async function runSilent(fn: () => Promise<unknown>): Promise<void> {
	const _log = console.log;
	console.log = () => void {};
	try {
		await fn();
	} finally {
		console.log = _log;
	}
}
