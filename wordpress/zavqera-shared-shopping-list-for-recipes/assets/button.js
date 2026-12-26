/**
 * Finds the ingredients on a recipe page and puts a button under them.
 *
 * Recipe plugins describe a recipe to search engines in JSON-LD, so this works
 * with any of them. The list on the page is read when the reader presses the
 * button, so it follows servings and units the reader has chosen.
 *
 * Nothing is sent anywhere from here. The ingredients stand after the # of a
 * link, and a browser keeps that part to itself.
 */
( function () {
	'use strict';

	const settings = window.zavqeraList;
	if ( ! settings ) {
		return;
	}

	const MOST_ITEMS = 300;
	// "Ingredients" as food blogs write it above the list.
	const INGREDIENT_WORDS = [
		'ingredients', 'ingredient list', 'zutaten', 'ingrédients', 'ingredientes', 'ingredienti', 'ingrediënten',
		'ingredienser', 'składniki', 'malzemeler', '材料', 'المقادير', 'المكونات', 'مكونات', 'مقادير',
	];

	/* Text */

	const decoder = document.createElement( 'textarea' );
	function decode( text ) {
		// A textarea turns "&amp;" into "&" and never runs anything.
		decoder.innerHTML = String( text ).replace( /<[^>]*>/g, ' ' );
		return decoder.value;
	}

	function line( text, most ) {
		const clean = String( text || '' ).replace( /\|/g, '/' ).replace( /\s+/g, ' ' ).trim();
		const letters = Array.from( clean );
		return letters.length > most ? letters.slice( 0, most - 1 ).join( '' ).trim() + '…' : clean;
	}

	/** What a reader sees of a row, without its tick box. */
	function rowText( row ) {
		return line( row.innerText || row.textContent, 255 ).replace( /^[\s▢☐□◻◽⬜☑✓✔•·▪*–-]+/u, '' ).replace( /\s+([,.;:)])/g, '$1' );
	}

	function words( text ) {
		return String( text ).normalize( 'NFKC' ).toLowerCase().match( /[\p{L}\p{N}]+/gu ) || [];
	}

	const isIngredientWord = ( text ) => INGREDIENT_WORDS.includes( line( text, 60 ).toLowerCase().replace( /[:：]\s*$/, '' ).trim() );

	/* Recipes as the page tells them to search engines */

	function recipesInData() {
		const found = [];
		const look = ( value ) => {
			if ( Array.isArray( value ) ) {
				value.forEach( look );
			} else if ( value && 'object' === typeof value ) {
				const rows = [].concat( value.recipeIngredient || value.ingredients || [] ).filter( ( row ) => 'string' === typeof row );
				if ( [].concat( value[ '@type' ] || [] ).includes( 'Recipe' ) && rows.length ) {
					found.push( { title: decode( value.name || '' ), items: rows.map( ( row ) => line( decode( row ), 255 ) ).filter( Boolean ) } );
				} else {
					Object.keys( value ).forEach( ( name ) => look( value[ name ] ) );
				}
			}
		};
		document.querySelectorAll( 'script[type="application/ld+json"]' ).forEach( ( script ) => {
			try {
				look( JSON.parse( script.textContent ) );
			} catch ( error ) {
				// Somebody else's data is broken. There may be more on the page.
			}
		} );
		// The same recipe is sometimes told twice, by the theme and by a plugin.
		const seen = new Set();
		return found.filter( ( recipe ) => {
			const key = words( recipe.items.join( ' ' ) ).join( ' ' );
			return seen.has( key ) ? false : seen.add( key );
		} );
	}

	const ROWS = 'li, [itemprop="recipeIngredient"], [itemprop="ingredients"]';
	const NUMBER = /^[\p{N}]+$/u;

	/** "lime" and "limes", "glass" and "glasses" are the same thing. */
	const alike = ( one, other ) => one === other || ( Math.min( one.length, other.length ) > 2 && ( one.startsWith( other ) || other.startsWith( one ) ) );

	/**
	 * How well a row on the page fits an ingredient, 0 to about 1. Amounts count
	 * for little, because the reader may have chosen other servings.
	 */
	function fit( rowWords, itemWords ) {
		let row = rowWords.filter( ( word ) => ! NUMBER.test( word ) );
		let item = itemWords.filter( ( word ) => ! NUMBER.test( word ) );
		if ( ! row.length || ! item.length ) {
			row = rowWords;
			item = itemWords;
		}
		if ( ! row.length || ! item.length || row.length > 3 * item.length + 8 ) {
			return 0;
		}
		const named = item.filter( ( word ) => row.some( ( other ) => alike( word, other ) ) ).length / item.length;
		const meant = row.filter( ( word ) => item.some( ( other ) => alike( word, other ) ) ).length / row.length;
		const same = rowWords.filter( ( word ) => NUMBER.test( word ) ).join() === itemWords.filter( ( word ) => NUMBER.test( word ) ).join();
		return named < 0.5 ? 0 : named * ( 0.5 + 0.5 * meant ) + ( same ? 0.05 : 0 );
	}

	/**
	 * The smallest part of the page that shows nearly all ingredients as rows.
	 * A post often names them twice, once in the story and once in the recipe
	 * card. The better fit wins, and the later one when both fit as well.
	 */
	function findOnPage( recipe, taken ) {
		const items = recipe.items.map( words );
		const fits = new Map();
		const covered = new Map();
		document.querySelectorAll( ROWS ).forEach( ( row ) => {
			if ( row.querySelector( 'li' ) || row.closest( 'nav, footer, aside, .zavqera-list' ) || taken.some( ( part ) => part.contains( row ) ) ) {
				return;
			}
			const rowWords = words( row.textContent );
			let how = 0;
			let which = -1;
			if ( rowWords.length <= 60 ) {
				items.forEach( ( item, index ) => {
					const now = fit( rowWords, item );
					if ( now > how ) {
						how = now;
						which = index;
					}
				} );
			}
			if ( which < 0 ) {
				return;
			}
			fits.set( row, how );
			for ( let part = row.parentElement; part && part !== document.documentElement; part = part.parentElement ) {
				const known = covered.get( part ) || new Map();
				known.set( which, Math.max( how, known.get( which ) || 0 ) );
				covered.set( part, known );
			}
		} );
		const enough = Array.from( covered.keys() ).filter( ( part ) => covered.get( part ).size >= Math.max( 1, Math.floor( 0.8 * items.length ) ) );
		const smallest = enough.filter( ( part ) => ! enough.some( ( other ) => other !== part && part.contains( other ) ) );
		const score = ( part ) => Array.from( covered.get( part ).values() ).reduce( ( sum, how ) => sum + how, 0 ) / items.length;
		let best = null;
		smallest.forEach( ( part ) => {
			if ( ! best || score( part ) > score( best ) - 0.01 ) {
				best = part;
			}
		} );
		if ( ! best ) {
			return null;
		}
		// A list belongs to the recipe when at least half of its rows do. Steps do not.
		const lists = Array.from( new Set( Array.from( best.querySelectorAll( ROWS ) ).map( ( row ) => row.parentElement ) ) ).filter( ( list ) => {
			const rows = Array.from( list.children ).filter( ( row ) => row.matches( ROWS ) );
			return rows.filter( ( row ) => fits.has( row ) ).length >= rows.length / 2;
		} );
		return lists.length ? { part: best, lists } : null;
	}

	/* Posts without a recipe plugin: a heading "Ingredients" with a list under it */

	const HEADINGS = 'h1, h2, h3, h4, h5, h6';
	const level = ( heading ) => Number( heading.tagName.slice( 1 ) );

	function recipesUnderHeadings() {
		const found = [];
		document.querySelectorAll( HEADINGS ).forEach( ( heading ) => {
			if ( ! isIngredientWord( heading.textContent ) ) {
				return;
			}
			const lists = [];
			for ( let next = heading.nextElementSibling; next; next = next.nextElementSibling ) {
				if ( next.matches( HEADINGS ) && level( next ) <= level( heading ) ) {
					break;
				}
				if ( next.matches( 'ul, ol' ) ) {
					lists.push( next );
				} else if ( ! next.matches( HEADINGS ) && lists.length ) {
					const inside = next.querySelectorAll( 'ul, ol' );
					if ( ! inside.length ) {
						break;
					}
					lists.push( ...inside );
				} else if ( ! next.matches( HEADINGS ) ) {
					lists.push( ...next.querySelectorAll( 'ul, ol' ) );
				}
			}
			const rows = lists.reduce( ( sum, list ) => sum + list.querySelectorAll( 'li' ).length, 0 );
			if ( rows > 1 ) {
				found.push( { title: '', items: [], place: { part: heading.parentElement, lists } } );
			}
		} );
		return found;
	}

	/* The link */

	/** The rows as they stand on the page now, with the names of their groups. */
	function rowsOnPage( place ) {
		const rows = [];
		let group = '';
		place.part.querySelectorAll( HEADINGS + ', ' + ROWS ).forEach( ( node ) => {
			if ( node.matches( HEADINGS ) ) {
				group = isIngredientWord( node.textContent ) ? '' : rowText( node ).replace( /[:：]\s*$/, '' );
				return;
			}
			if ( node.querySelector( 'li' ) || ! place.lists.some( ( list ) => list.contains( node ) ) ) {
				return;
			}
			const text = rowText( node );
			if ( ! text ) {
				return;
			}
			if ( group && Array.from( group ).length <= 55 ) {
				rows.push( group + ':' );
			}
			group = '';
			rows.push( text );
		} );
		return rows;
	}

	function linkTo( recipe, title ) {
		const onPage = recipe.place ? rowsOnPage( recipe.place ) : [];
		const items = onPage.length ? onPage : recipe.items;
		return settings.page + '#title=' + encodeURIComponent( line( title || recipe.title || settings.title, 90 ) ) +
			'&items=' + items.slice( 0, MOST_ITEMS ).map( encodeURIComponent ).join( '%7C' );
	}

	/* The button */

	function makeButton( recipe, text, title ) {
		const box = document.createElement( 'div' );
		box.className = 'zavqera-list';
		const button = document.createElement( 'a' );
		button.className = 'zavqera-list-button';
		button.target = '_blank';
		button.rel = 'nofollow noopener';
		button.textContent = text || settings.text;
		const tab = document.createElement( 'span' );
		tab.className = 'screen-reader-text';
		tab.textContent = ' ' + settings.tab;
		button.append( tab );
		box.append( button );
		if ( settings.note ) {
			const note = document.createElement( 'small' );
			note.className = 'zavqera-list-note';
			note.textContent = settings.note;
			box.append( note );
		}
		// Servings and units can change, so the link is written again just before it is used.
		const write = () => {
			button.href = linkTo( recipe, title );
		};
		write();
		[ 'pointerdown', 'focus', 'click', 'contextmenu' ].forEach( ( moment ) => button.addEventListener( moment, write ) );
		return box;
	}

	function start() {
		const taken = [];
		let recipes = recipesInData().map( ( recipe ) => {
			recipe.place = findOnPage( recipe, taken );
			if ( recipe.place ) {
				taken.push( recipe.place.part );
			}
			return recipe;
		} );
		if ( ! recipes.length ) {
			recipes = recipesUnderHeadings();
		}
		if ( ! recipes.length ) {
			return;
		}

		// The author chose the places.
		const chosen = document.querySelectorAll( '.zavqera-list-place[data-place="here"]' );
		if ( chosen.length || document.querySelector( '.zavqera-list' ) ) {
			chosen.forEach( ( place, index ) => {
				place.replaceWith( makeButton( recipes[ index ] || recipes[ 0 ], place.dataset.text, place.dataset.title ) );
			} );
			return;
		}

		// No places chosen: under each list of ingredients.
		const end = document.querySelector( '.zavqera-list-place[data-place="end"]' );
		if ( ! end ) {
			return;
		}
		recipes.forEach( ( recipe ) => {
			const button = makeButton( recipe );
			if ( recipe.place ) {
				recipe.place.lists[ recipe.place.lists.length - 1 ].after( button );
			} else {
				end.before( button );
			}
		} );
	}

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
}() );
