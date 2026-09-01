import {
	type Accessor,
	ExtensionProperty,
	type IExtensibleProperty,
	type Nullable,
	PropertyType,
} from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { KHR_BREP } from '../constants.js';
import { BREP_ACCESSOR_KEYS, BREP_ATTRIBUTE, type BREPAccessorKey } from './constants.js';

type IBREPArray = IExtensibleProperty & Record<BREPAccessorKey, Accessor>;

/**
 * TODO. See {@link KHRBREP}.
 */
export class BREPArray extends ExtensionProperty<IBREPArray> {
	public static EXTENSION_NAME: typeof KHR_BREP = KHR_BREP;
	public declare extensionName: typeof KHR_BREP;
	public declare propertyType: 'BREPArray';
	public declare parentTypes: [PropertyType.NODE];

	protected init(): void {
		this.extensionName = KHR_BREP;
		this.propertyType = 'BREPArray';
		this.parentTypes = [PropertyType.NODE];
	}

	protected getDefaults(): Nullable<IBREPArray> {
		return Object.assign(
			super.getDefaults() as IExtensibleProperty,
			Object.fromEntries(BREP_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<IBREPArray>,
		);
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	getAccessor(name: RefKeys<IBREPArray>): Accessor {
		return super.getRef(name) as Accessor;
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	setAccessor(key: RefKeys<IBREPArray>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}
