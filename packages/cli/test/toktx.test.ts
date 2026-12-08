import { rejects, strictEqual } from 'node:assert/strict';
import type { ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import { dirname } from 'node:path';
import { describe, test } from 'node:test';
import { Mode, mockCommandExists, mockSpawn, mockWaitExit, toktx } from '@gltf-transform/cli';
import { Document, TextureChannel, type vec2 } from '@gltf-transform/core';
import { KHRMaterialsClearcoat } from '@gltf-transform/extensions';
import { logger } from '@gltf-transform/test-utils';
import ndarray from 'ndarray';
import { savePixels } from 'ndarray-pixels';

const { R, G } = TextureChannel;

const createImage = (size: vec2): Promise<Uint8Array> => {
	const pixels = ndarray(new Uint8Array(size[0] * size[1] * 4), [size[0], size[1], 4]);
	return savePixels(pixels, 'image/png');
};

describe('cli::toktx', () => {
	test('compress and resize', async () => {
		strictEqual(
			await getParams({ mode: Mode.ETC1S }, await createImage([508, 508])),
			'create --generate-mipmap --encode basis-lz --format R8G8B8_UNORM',
			'508x508 → no change',
		);

		strictEqual(
			await getParams({ mode: Mode.ETC1S }, await createImage([507, 509])),
			'create --generate-mipmap --encode basis-lz --format R8G8B8_UNORM --width 508 --height 512',
			'507x509 → 508x512',
		);

		strictEqual(
			await getParams({ mode: Mode.ETC1S, resize: [504, 504] }, await createImage([508, 508])),
			'create --generate-mipmap --encode basis-lz --format R8G8B8_UNORM --width 504 --height 504',
			'508x508 → 504x504',
		);

		strictEqual(
			await getParams({ mode: Mode.ETC1S, resize: [4, 4] }, await createImage([5, 3])),
			'create --generate-mipmap --encode basis-lz --format R8G8B8_UNORM --width 4 --height 4',
			'5x3 → 4x4',
		);

		strictEqual(
			await getParams({ mode: Mode.ETC1S }, await createImage([508, 508]), R),
			'create --generate-mipmap --encode basis-lz --assign-tf linear --assign-primaries none --format R8_UNORM',
			'channels → R',
		);

		strictEqual(
			await getParams({ mode: Mode.ETC1S }, await createImage([508, 508]), G),
			'create --generate-mipmap --encode basis-lz --assign-tf linear --assign-primaries none --format R8G8_UNORM',
			'channels → RG',
		);
	});
	for (const mode of [Mode.ETC1S, Mode.UASTC]) {
		test(`rejects when ktx create fails in ${mode} mode`, async () => {
			const image = await createImage([4, 4]);
			await rejects(getParams({ mode }, image, 0, 1), /KTX compression failed/);
		});
	}
	test('waits for all jobs and cleans up before rejecting a mixed batch', async () => {
		const document = new Document().setLogger(logger);
		for (let i = 0; i < 5; i++) {
			document
				.createTexture()
				.setImage(await createImage([4, 4]))
				.setMimeType('image/png');
		}

		let batchDir = '';
		let inFlight = 0;
		let maxInFlight = 0;
		let finished = 0;
		mockSpawn(async (_, params: string[]): Promise<ChildProcess> => {
			if (params.join() === '--version') {
				return { status: 0, stdout: 'v4.0.0', stderr: '' } as unknown as ChildProcess;
			}
			const dstPath = params[params.length - 1];
			const index = Number(dstPath.match(/_(\d+)\.ktx2$/)![1]);
			batchDir = dirname(dstPath);
			maxInFlight = Math.max(maxInFlight, ++inFlight);
			// Make the first (successful) job finish last.
			await new Promise((resolve) => setTimeout(resolve, index === 0 ? 30 : 5));
			inFlight--;
			finished++;
			const status = index % 2 ? 1 : 0;
			if (!status) await fs.writeFile(dstPath, new Uint8Array(8));
			return { status, stdout: '', stderr: status ? 'ktx create failed' : '' } as unknown as ChildProcess;
		});
		// biome-ignore lint/suspicious/noExplicitAny: TODO
		mockWaitExit(async (process: any) => {
			const { status, stdout, stderr } = await process;
			return [status, stdout, stderr];
		});
		mockCommandExists(() => Promise.resolve(true));

		await rejects(
			document.transform(toktx({ mode: Mode.ETC1S, jobs: 2, cleanup: true })),
			/KTX compression failed for 2 texture\(s\)/,
		);
		strictEqual(finished, 5, 'all jobs finished');
		strictEqual(maxInFlight, 2, 'respects jobs limit');
		strictEqual(existsSync(batchDir), false, 'temp directory removed');
	});
});

async function getParams(
	options: Record<string, unknown>,
	image: Uint8Array,
	channels = 0,
	status = 0,
): Promise<string> {
	const document = new Document().setLogger(logger);
	const tex = document.createTexture().setImage(image).setMimeType('image/png');

	// Assign texture to materials so that the given channels are in use.
	if (channels === R) {
		document.createMaterial().setOcclusionTexture(tex);
	} else if (channels === G) {
		const clearcoatExtension = document.createExtension(KHRMaterialsClearcoat);
		const clearcoat = clearcoatExtension.createClearcoat().setClearcoatRoughnessTexture(tex);
		document.createMaterial().setExtension('KHR_materials_clearcoat', clearcoat);
	} else if (channels !== 0x0000) {
		throw new Error('Unimplemented channels setting');
	}

	let actualParams: string[];
	mockSpawn(async (_, params: string[]): Promise<ChildProcess> => {
		// Mock `ktx` version check.
		if (params.join() === '--version') {
			return { status: 0, stdout: 'v4.0.0', stderr: '' } as unknown as ChildProcess;
		}

		// Mock `ktx` compression.
		actualParams = params;
		await fs.writeFile(params[params.length - 1], new Uint8Array(8));
		return { status, stdout: '', stderr: status ? 'ktx create failed' : '' } as unknown as ChildProcess;
	});
	// biome-ignore lint/suspicious/noExplicitAny: TODO
	mockWaitExit(async (process: any) => {
		const { status, stdout, stderr } = await process;
		return [status, stdout, stderr];
	});
	mockCommandExists(() => Promise.resolve(true));

	let width: number | null = null;
	let height: number | null = null;

	const mockEncoder = (image: Uint8Array) => {
		const self = { toFormat, resize, toBuffer };
		function toFormat(_format: string) {
			return self;
		}
		function resize(_width, _height, _options) {
			width = _width;
			height = _height;
			return self;
		}
		function toBuffer() {
			return Promise.resolve(image);
		}
		return self;
	};

	// biome-ignore lint/suspicious/noExplicitAny: TODO
	await document.transform(toktx({ ...options, encoder: mockEncoder } as any));

	// No longer using the --width and --height params, but we'll keep the mock API.
	let formattedParams = actualParams.slice(0, -2).join(' ');
	if (width || height) {
		formattedParams += ` --width ${width} --height ${height}`;
	}
	return formattedParams;
}
