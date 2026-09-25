import { type Accessor, ExtensionProperty, type IProperty, type Nullable, PropertyType } from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { EXT_BREP } from '../constants.js';
import { BREP_ACCESSOR_KEYS } from './constants.js';
import type { BREPAccessorKey } from './types.js';

type IBREPArray = IProperty & Record<BREPAccessorKey, Accessor>;

// See BufferViewUsage in `writer-context.ts`.
export const BREP_ATTRIBUTE = 'BREP_ATTRIBUTE';

/**
 * TODO. See {@link EXTBREPS}.
 */
export class BREPArray extends ExtensionProperty<IBREPArray> {
	public static EXTENSION_NAME: typeof EXT_BREP = EXT_BREP;
	public declare extensionName: typeof EXT_BREP;
	public declare propertyType: 'BREPArray';
	public declare parentTypes: [PropertyType.NODE];

	protected init(): void {
		this.extensionName = EXT_BREP;
		this.propertyType = 'BREPArray';
		this.parentTypes = [PropertyType.NODE];
	}

	protected getDefaults(): Nullable<IBREPArray> {
		return Object.assign(
			super.getDefaults() as IProperty,
			Object.fromEntries(BREP_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<IBREPArray>,
		);
	}

	//

	getAccessor(name: RefKeys<IBREPArray>): Accessor {
		return super.getRef(name) as Accessor;
	}

	setAccessor(key: RefKeys<IBREPArray>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}
