/**
 * The block in the editor. Written without a build step, so this is the source.
 */
( function ( blocks, blockEditor, components, element, i18n ) {
	'use strict';

	const { createElement: el, Fragment } = element;
	const { __, _n, sprintf } = i18n;

	blocks.registerBlockType( 'zavqera/shared-shopping-list', {
		edit( { attributes, setAttributes } ) {
			const count = attributes.items.split( '\n' ).filter( ( row ) => row.trim() && ! /:\s*$/.test( row ) ).length;
			const field = ( name, control, more ) => el( control, Object.assign( {
				value: attributes[ name ],
				onChange: ( value ) => setAttributes( { [ name ]: value } ),
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			}, more ) );

			return el( Fragment, null,
				el( blockEditor.InspectorControls, null,
					el( components.PanelBody, { title: __( 'Shopping list', 'zavqera-shared-shopping-list-for-recipes' ) },
						field( 'items', components.TextareaControl, {
							label: __( 'Ingredients, one on each line', 'zavqera-shared-shopping-list-for-recipes' ),
							help: __( 'Leave this empty and the button reads the recipe on this page. A line that ends with a colon becomes a heading.', 'zavqera-shared-shopping-list-for-recipes' ),
							rows: 8,
						} ),
						field( 'title', components.TextControl, {
							label: __( 'Name of the list', 'zavqera-shared-shopping-list-for-recipes' ),
							help: __( 'Leave this empty to use the name of the recipe.', 'zavqera-shared-shopping-list-for-recipes' ),
						} ),
						field( 'text', components.TextControl, {
							label: __( 'Words on the button', 'zavqera-shared-shopping-list-for-recipes' ),
							placeholder: __( 'Make a shared shopping list', 'zavqera-shared-shopping-list-for-recipes' ),
						} )
					)
				),
				el( 'div', blockEditor.useBlockProps( { className: 'zavqera-list' } ),
					el( 'span', { className: 'zavqera-list-button' }, attributes.text || __( 'Make a shared shopping list', 'zavqera-shared-shopping-list-for-recipes' ) ),
					el( 'small', { className: 'zavqera-list-note' }, count
						? sprintf(
							/* translators: %d: number of ingredients. */
							_n( '%d ingredient. Readers do not see this line.', '%d ingredients. Readers do not see this line.', count, 'zavqera-shared-shopping-list-for-recipes' ),
							count
						)
						: __( 'Reads the recipe on this page. Readers do not see this line.', 'zavqera-shared-shopping-list-for-recipes' ) )
				)
			);
		},
		save: () => null,
	} );
}( window.wp.blocks, window.wp.blockEditor, window.wp.components, window.wp.element, window.wp.i18n ) );
