import { type Accessor, ExtensionProperty, type IExtensibleProperty, type Nullable } from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { EXT_BREP_CURVE_NURBS } from '../constants.js';
import { BREP_ATTRIBUTE } from '../ext-brep/constants.js';
import { BREP_CURVE_NURBS_ACCESSOR_KEYS, type BREPCurveNURBSAccessorKey } from './constants.js';

type ICurveNURBS = IExtensibleProperty & Record<BREPCurveNURBSAccessorKey, Accessor>;

/**
 * TODO.
 *
 * See {@link EXTBREPCurveNURBS}.
 */
export class CurveNURBS extends ExtensionProperty<ICurveNURBS> {
	public static EXTENSION_NAME: typeof EXT_BREP_CURVE_NURBS = EXT_BREP_CURVE_NURBS;
	public declare extensionName: typeof EXT_BREP_CURVE_NURBS;
	public declare propertyType: 'CurveNURBS';
	public declare parentTypes: ['BREPArray'];

	protected init(): void {
		this.extensionName = EXT_BREP_CURVE_NURBS;
		this.propertyType = 'CurveNURBS';
		this.parentTypes = ['BREPArray'];
	}

	protected getDefaults(): Nullable<ICurveNURBS> {
		return Object.assign(
			super.getDefaults() as IExtensibleProperty,
			Object.fromEntries(BREP_CURVE_NURBS_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<ICurveNURBS>,
		);
	}

	//

	getAccessor(name: RefKeys<ICurveNURBS>): Accessor {
		return super.getRef(name) as Accessor;
	}

	setAccessor(key: RefKeys<ICurveNURBS>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}
