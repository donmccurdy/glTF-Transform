import type { TypedArray } from '../constants.js';
import type { Accessor } from '../properties/index.js';

/**
 * *Common utilities for working with Uint8Array and Buffer objects.*
 *
 * @category Utilities
 */
export class BufferUtils {
	/** Creates a byte array from a Data URI. */
	static createBufferFromDataURI(dataURI: string): Uint8Array<ArrayBuffer> {
		if (typeof Buffer === 'undefined') {
			// Browser.
			const byteString = atob(dataURI.split(',')[1]);
			const ia = new Uint8Array(byteString.length);
			for (let i = 0; i < byteString.length; i++) {
				ia[i] = byteString.charCodeAt(i);
			}
			return ia;
		} else {
			// Node.js.
			const data = dataURI.split(',')[1];
			const isBase64 = dataURI.indexOf('base64') >= 0;
			return Buffer.from(data, isBase64 ? 'base64' : 'utf8');
		}
	}

	/** Encodes text to a byte array. */
	static encodeText(text: string): Uint8Array {
		return new TextEncoder().encode(text);
	}

	/** Decodes a byte array to text. */
	static decodeText(array: Uint8Array): string {
		return new TextDecoder().decode(array);
	}

	/**
	 * Concatenates N byte arrays.
	 */
	static concat(arrays: Uint8Array[]): Uint8Array<ArrayBuffer> {
		let totalByteLength = 0;
		for (const array of arrays) {
			totalByteLength += array.byteLength;
		}

		const result = new Uint8Array(totalByteLength);
		let byteOffset = 0;

		for (const array of arrays) {
			result.set(array, byteOffset);
			byteOffset += array.byteLength;
		}

		return result;
	}

	/**
	 * Pads a Uint8Array to the next 4-byte boundary, or other byte boundary if specified.
	 *
	 * Reference: [glTF → Data Alignment](https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#data-alignment)
	 */
	static pad(srcArray: Uint8Array, paddingByte = 0, alignment = 4): Uint8Array {
		const paddedLength = this.padNumber(srcArray.byteLength, alignment);
		if (paddedLength === srcArray.byteLength) return srcArray;

		const dstArray = new Uint8Array(paddedLength);
		dstArray.set(srcArray);

		if (paddingByte !== 0) {
			for (let i = srcArray.byteLength; i < paddedLength; i++) {
				dstArray[i] = paddingByte;
			}
		}

		return dstArray;
	}

	/** Pads a number to 4-byte boundaries, or other byte boundary if specified. */
	static padNumber(v: number, byteAlign = 4): number {
		return Math.ceil(v / byteAlign) * byteAlign;
	}

	/**
	 * Appends zero-padding to a list of buffers, such that the next buffer begins at the
	 * given byte alignment. Returns the byte length of the padding.
	 * @hidden
	 */
	static _padBuffers(buffers: Uint8Array[], byteLength: number, byteAlign: number): number {
		const paddingByteLength = BufferUtils.padNumber(byteLength, byteAlign) - byteLength;

		if (paddingByteLength) {
			buffers.push(new Uint8Array(paddingByteLength));
		}

		return paddingByteLength;
	}

	/**
	 * Returns the byte alignment required by the given accessor, 4 or 8 bytes.
	 * See: KHR_accessor_float64
	 */
	static _getByteAlignment(accessor: Accessor): 4 | 8 {
		return accessor.getComponentSize() === 8 ? 8 : 4;
	}

	/** Returns true if given byte array instances are equal. */
	static equals(a: Uint8Array, b: Uint8Array): boolean {
		if (a === b) return true;

		if (a.byteLength !== b.byteLength) return false;

		let i = a.byteLength;
		while (i--) {
			if (a[i] !== b[i]) return false;
		}

		return true;
	}

	/**
	 * Returns a Uint8Array view of a typed array, with the same underlying ArrayBuffer.
	 *
	 * A shorthand for:
	 *
	 * ```js
	 * const buffer = new Uint8Array(
	 * 	array.buffer,
	 * 	array.byteOffset + byteOffset,
	 * 	Math.min(array.byteLength, byteLength)
	 * );
	 * ```
	 *
	 */
	static toView(a: TypedArray, byteOffset = 0, byteLength: number = Infinity): Uint8Array<ArrayBuffer> {
		return new Uint8Array<ArrayBuffer>(a.buffer, a.byteOffset + byteOffset, Math.min(a.byteLength, byteLength));
	}

	/** @internal */
	static assertView(view: null): null;
	static assertView(view: Uint8Array): Uint8Array<ArrayBuffer>;
	static assertView(view: Uint8Array | null): Uint8Array<ArrayBuffer> | null;
	static assertView(view: Uint8Array | null): Uint8Array<ArrayBuffer> | null {
		if (view && !ArrayBuffer.isView(view)) {
			throw new Error(`Method requires Uint8Array parameter; received "${typeof view}".`);
		}
		return view as Uint8Array<ArrayBuffer>;
	}
}
