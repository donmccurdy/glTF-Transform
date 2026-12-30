import {
	type Accessor,
	ExtensionProperty,
	type IExtensibleProperty,
	type Nullable,
	PropertyType,
} from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { KHR_BREP } from '../constants.js';
import { BREP_ACCESSOR_KEYS, BREP_ATTRIBUTE, type BrepAccessorKey } from './constants.js';

type IBrepArray = IExtensibleProperty & Record<BrepAccessorKey, Accessor>;

/**
 * TODO. See {@link KHRBrep}.
 */
export class BrepArray extends ExtensionProperty<IBrepArray> {
	public static EXTENSION_NAME: typeof KHR_BREP = KHR_BREP;
	declare public extensionName: typeof KHR_BREP;
	declare public propertyType: 'BrepArray';
	declare public parentTypes: [PropertyType.NODE];

	protected init(): void {
		this.extensionName = KHR_BREP;
		this.propertyType = 'BrepArray';
		this.parentTypes = [PropertyType.NODE];
	}

	protected getDefaults(): Nullable<IBrepArray> {
		return Object.assign(
			super.getDefaults() as IExtensibleProperty,
			Object.fromEntries(BREP_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<IBrepArray>,
		);
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	getAccessor(name: RefKeys<IBrepArray>): Accessor {
		return super.getRef(name) as Accessor;
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	setAccessor(key: RefKeys<IBrepArray>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}
