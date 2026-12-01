import { deepEqual, strictEqual, throws } from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { Document, type GLTF, ImageUtils, type JSONDocument, NodeIO } from '@gltf-transform/core';
import { KHRTextureBasisu } from '@gltf-transform/extensions';
import {
	createDefaultContainer,
	KHR_DF_MODEL_ETC1S,
	KHR_SUPERCOMPRESSION_BASISLZ,
	VK_FORMAT_UNDEFINED,
	write as writeKTX,
} from 'ktx-parse';

const WRITER_OPTIONS = { basename: 'extensionTest' };

const io = new NodeIO().registerExtensions([KHRTextureBasisu]);

describe('extensions::KHRTextureBasisu', () => {
	test('basic', async () => {
		const doc = new Document();
		doc.createBuffer();
		const basisuExtension = doc.createExtension(KHRTextureBasisu);
		const tex1 = doc.createTexture('BasisTexture').setMimeType('image/ktx2').setImage(new Uint8Array(10));
		const tex2 = doc.createTexture('PNGTexture').setMimeType('image/png').setImage(new Uint8Array(15));
		doc.createMaterial().setBaseColorTexture(tex1).setEmissiveTexture(tex2);

		let jsonDoc: JSONDocument;

		jsonDoc = await io.writeJSON(doc, WRITER_OPTIONS);

		// Writing to file.
		deepEqual(jsonDoc.json.extensionsUsed, [KHRTextureBasisu.EXTENSION_NAME], 'writes extensionsUsed');
		strictEqual(jsonDoc.json.textures[0].source, undefined, 'omits .source on KTX2 texture');
		strictEqual(jsonDoc.json.textures[1].source, 1, 'includes .source on PNG texture');
		strictEqual(
			(jsonDoc.json.textures[0].extensions['KHR_texture_basisu'] as GLTF.ITexture).source,
			0,
			'includes .source on KTX2 extension',
		);

		// Read (roundtrip) from file.
		const rtDoc = await io.readJSON(jsonDoc);
		const rtRoot = rtDoc.getRoot();
		strictEqual(rtRoot.listTextures()[0].getMimeType(), 'image/ktx2', 'reads KTX2 mimetype');
		strictEqual(rtRoot.listTextures()[1].getMimeType(), 'image/png', 'reads PNG mimetype');
		strictEqual(rtRoot.listTextures()[0].getImage().byteLength, 10, 'reads KTX2 payload');
		strictEqual(rtRoot.listTextures()[1].getImage().byteLength, 15, 'reads PNG payload');

		// Clean up extension data, revert to core glTF.
		basisuExtension.dispose();
		tex1.dispose();
		jsonDoc = await io.writeJSON(doc, WRITER_OPTIONS);
		strictEqual(jsonDoc.json.extensionsUsed, undefined, 'clears extensionsUsed');
		strictEqual(jsonDoc.json.textures.length, 1, 'writes only 1 texture');
		strictEqual(jsonDoc.json.textures[0].source, 0, 'includes .source on PNG texture');
	});

	test('image-utils | basic', () => {
		throws(() => ImageUtils.getSize(new Uint8Array(10), 'image/ktx2'), undefined, 'corrupt file');
		strictEqual(ImageUtils.extensionToMimeType('ktx2'), 'image/ktx2', 'extensionToMimeType, inferred');
	});

	test('image-utils | etc1s', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_etc1s.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		strictEqual(ImageUtils.getChannels(ktx2, 'image/ktx2'), 3, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 1120, 'gpuSize');
	});

	test('image-utils | etc1s block rounding', () => {
		const makeETC1S = (width: number, height: number, levels: number, alpha: boolean): Uint8Array => {
			const container = createDefaultContainer();
			container.vkFormat = VK_FORMAT_UNDEFINED;
			container.pixelWidth = width;
			container.pixelHeight = height;
			container.levelCount = levels;
			container.supercompressionScheme = KHR_SUPERCOMPRESSION_BASISLZ;
			container.dataFormatDescriptor[0].colorModel = KHR_DF_MODEL_ETC1S;
			container.dataFormatDescriptor[0].samples = [
				{
					bitOffset: 0,
					bitLength: 63,
					channelType: 0,
					samplePosition: [0, 0, 0, 0],
					sampleLower: 0,
					sampleUpper: 4294967295,
				},
			];
			if (alpha) {
				container.dataFormatDescriptor[0].samples.push({
					bitOffset: 64,
					bitLength: 63,
					channelType: 15,
					samplePosition: [0, 0, 0, 0],
					sampleLower: 0,
					sampleUpper: 4294967295,
				});
			}
			container.levels = Array.from({ length: levels }, () => ({
				levelData: new Uint8Array(8),
				uncompressedByteLength: 0,
			}));
			return writeKTX(container);
		};

		// 16x16 with full mip chain (16, 8, 4, 2, 1) -> 16 + 4 + 1 + 1 + 1 = 23 4x4 blocks.
		const rgb = makeETC1S(16, 16, 5, false);
		strictEqual(ImageUtils.getChannels(rgb, 'image/ktx2'), 3, 'rgb channels');
		strictEqual(ImageUtils.getVRAMByteLength(rgb, 'image/ktx2'), 23 * 8, 'rgb gpuSize');

		const rgba = makeETC1S(16, 16, 5, true);
		strictEqual(ImageUtils.getChannels(rgba, 'image/ktx2'), 4, 'rgba channels');
		strictEqual(ImageUtils.getVRAMByteLength(rgba, 'image/ktx2'), 23 * 16, 'rgba gpuSize');
	});

	test('image-utils | uastc', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_uastc.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		strictEqual(ImageUtils.getChannels(ktx2, 'image/ktx2'), 3, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 2240, 'gpuSize');
	});

	test('image-utils | rgb8', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_rgb8.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		strictEqual(ImageUtils.getChannels(ktx2, 'image/ktx2'), 3, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 6390, 'gpuSize');
	});

	test('image-utils | rgba8', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_rgba8.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		strictEqual(ImageUtils.getChannels(ktx2, 'image/ktx2'), 4, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 8520, 'gpuSize');
	});

	test('image-utils | rgba16', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_rgba16_linear.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		strictEqual(ImageUtils.getChannels(ktx2, 'image/ktx2'), 4, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 17040, 'gpuSize');
	});

	test('image-utils | rgba32', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_rgba32_linear.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		strictEqual(ImageUtils.getChannels(ktx2, 'image/ktx2'), 4, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 34080, 'gpuSize');
	});

	test('image-utils | astc4x4', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_astc4x4.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		throws(() => ImageUtils.getChannels(ktx2, 'image/ktx2'), { message: /vkFormat/ }, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 2240, 'gpuSize');
	});

	test('image-utils | bc1', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_bc1.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		throws(() => ImageUtils.getChannels(ktx2, 'image/ktx2'), { message: /vkFormat/ }, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 1120, 'gpuSize');
	});

	test('image-utils | bc7', () => {
		const ktx2 = fs.readFileSync(path.resolve(import.meta.dirname, 'in', '2d_bc7.ktx2'));

		deepEqual(ImageUtils.getSize(ktx2, 'image/ktx2'), [40, 40], 'size');
		throws(() => ImageUtils.getChannels(ktx2, 'image/ktx2'), { message: /vkFormat/ }, 'channels');
		strictEqual(ImageUtils.getVRAMByteLength(ktx2, 'image/ktx2'), 2240, 'gpuSize');
	});
});
