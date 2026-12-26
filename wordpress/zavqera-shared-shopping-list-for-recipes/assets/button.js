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
		'ingredients', 'ingredient list', 'zutaten', 'zutatenliste', 'ingrédients', 'ingredientes', 'ingredienti', 'ingrediënten',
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

	const clean = ( text ) => line( text, 255 ).replace( /^[\s▢☐□◻◽⬜☑✓✔•·▪*–-]+/u, '' ).replace( /\s+([,.;:)])/g, '$1' );

	/** What a reader sees. A part that is folded away has no such text, so then it is what the reader would see. */
	function textOf( node ) {
		if ( node.innerText && node.innerText.trim() ) {
			return node.innerText;
		}
		const copy = node.cloneNode( true );
		copy.querySelectorAll( 'noscript, script, style, svg, template' ).forEach( ( part ) => part.remove() );
		return copy.textContent;
	}

	/** One row, without its tick box. */
	const rowText = ( row ) => clean( textOf( row ) );

	function words( text ) {
		return String( text ).normalize( 'NFKC' ).toLowerCase().match( /[\p{L}\p{N}]+/gu ) || [];
	}

	/**
	 * "Ingredients", "Zutaten für 4 Personen", "Liste des ingrédients" and
	 * "Los ingredientes que vamos a necesitar" give "".
	 * "Ingredients for the icing" gives itself, the name of a part.
	 * "Ingredient notes" and everything else give null.
	 */
	const FOR_WHAT = /^(for|für|pour|para|per|voor|til|till|för|dla|için)(\s|$)/;
	const LEAD_IN = /^(?:(?:list|liste|lista)\s+(?:of|over|över|des|de|degli|di|dos)\s+|liste d['’]\s*|(?:the|die|les|los|gli|os)\s+)+/;
	const NEEDED = /^(list$|liste$|.*(\bneed|necesi?t|necesar|necessar|nécess|besoin|faudra|faut|benötig|brauch|\bserv(e|ono)$))/;
	// "Pour 4 personnes :" with the ingredients under it, and no word for them.
	const SERVES = /^(?:pour|para|für|per|for|serves)\s+\p{N}+(?:\s*(?:à|a|o|ou|-|–|bis|to|or)\s*\p{N}+)?(?:\s+(?:personnes?|parts?|convives|personas|raciones|porciones|personen|portionen|persone|porzioni|people|persons|servings))?$/u;
	const startsWithWord = ( small ) => INGREDIENT_WORDS.find( ( one ) => small === one || ( small.startsWith( one ) && /^[\s(,:–-]/.test( small.slice( one.length ) ) ) );
	function ingredientPart( text ) {
		const heading = line( text, 70 ).replace( /[:：]\s*$/, '' ).trim();
		// "Potato soup with bacon - the ingredients"
		const whole = heading.toLowerCase();
		if ( SERVES.test( whole ) ) {
			return '';
		}
		const end = /^.+\s[-–—|]\s+(\S.*)$/.exec( whole );
		const small = ( end && startsWithWord( end[ 1 ].replace( LEAD_IN, '' ) ) ? end[ 1 ] : whole ).replace( LEAD_IN, '' );
		const word = startsWithWord( small );
		if ( ! word ) {
			return null;
		}
		const rest = small.slice( word.length ).replace( /^[\s(,:–-]+/, '' );
		if ( ! rest || /\p{N}/u.test( rest ) || NEEDED.test( rest ) ) {
			return '';
		}
		return FOR_WHAT.test( rest ) ? heading : null;
	}
	const isIngredientWord = ( text ) => null !== ingredientPart( text );
	/** "Ingredients you need" often stands above a talk about them, and "Ingredients" above the list. "For 4 people" can stand above both. */
	const isTalk = ( text ) => {
		const small = line( text, 70 ).toLowerCase().replace( /[:：]\s*$/, '' ).trim();
		return ( NEEDED.test( small ) || SERVES.test( small ) ) && '' === ingredientPart( text );
	};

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

	// Most recipes are lists. Some themes use a table or plain boxes.
	const LIST_ROWS = 'li, [itemprop="recipeIngredient"], [itemprop="ingredients"]';
	const OTHER_ROWS = 'tr, p, div';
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
	function findOnPage( recipe, taken, rowsAre = LIST_ROWS ) {
		const items = recipe.items.map( words );
		const fits = new Map();
		const covered = new Map();
		document.querySelectorAll( rowsAre ).forEach( ( row ) => {
			if ( row.querySelector( rowsAre ) || row.closest( 'nav, footer, aside, #comments, .comments-area, .wp-block-comments, .zavqera-list' ) || taken.some( ( part ) => part.contains( row ) ) ) {
				return;
			}
			const rowWords = words( textOf( row ) );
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
		const lists = Array.from( new Set( Array.from( best.querySelectorAll( rowsAre ) ).map( ( row ) => row.parentElement ) ) ).filter( ( list ) => {
			const rows = Array.from( list.children ).filter( ( row ) => row.matches( rowsAre ) );
			return rows.filter( ( row ) => fits.has( row ) ).length >= rows.length / 2;
		} );
		return lists.length ? { part: best, lists, rowsAre } : null;
	}

	/* Posts without a recipe plugin: "Ingredients", and what stands under it */

	const HEADINGS = 'h1, h2, h3, h4, h5, h6';
	const level = ( heading ) => Number( heading.tagName.slice( 1 ) );

	/** The box a post stands in. What comes after it is not the recipe. */
	const POST_BOX = 'body, main, article, .post, .hentry, .entry-content, .post-body, .post-content, .wp-block-post-content';
	const NOT_THE_POST = 'nav, footer, aside, #comments, .comments-area, .wp-block-comments';

	/** Everything after a part of the page, up to the next heading that is as big. */
	function partsAfter( start, size ) {
		const parts = [];
		for ( let next = start.nextElementSibling; next; next = next.nextElementSibling ) {
			if ( next.matches( NOT_THE_POST ) ) {
				break;
			}
			const other = next.matches( HEADINGS ) ? next : next.querySelector( HEADINGS );
			if ( other && level( other ) <= size ) {
				break;
			}
			parts.push( next );
		}
		return parts;
	}

	/** The ingredients among these parts, which end where the steps begin, also when that is no heading. */
	function placeIn( parts ) {
		const steps = parts.findIndex( ( part ) => startsSteps( clean( textOf( part ) ) ) );
		return ( steps > 0 && ingredientsIn( parts.slice( 0, steps ) ) ) || ingredientsIn( parts );
	}

	/** Lists, or lines with a <br> between them. */
	function ingredientsIn( parts ) {
		const lists = parts.flatMap( ( part ) => part.matches( 'ul, ol' ) ? [ part ] : Array.from( part.querySelectorAll( 'ul, ol' ) ) );
		if ( lists.reduce( ( sum, list ) => sum + list.querySelectorAll( 'li' ).length, 0 ) > 1 ) {
			return { part: parts[ 0 ].parentElement, lists, rowsAre: LIST_ROWS };
		}
		const paragraphs = parts.flatMap( ( part ) => part.matches( 'p' ) ? [ part ] : Array.from( part.querySelectorAll( 'p' ) ) )
			.filter( ( part ) => part.querySelector( 'br' ) || textOf( part ).length < 100 );
		const steps = paragraphs.findIndex( ( part ) => startsSteps( clean( textOf( part ) ) ) );
		const before = steps < 0 ? paragraphs : paragraphs.slice( 0, steps );
		return linesOf( before ).length > 1 ? { paragraphs: before } : null;
	}

	function recipesUnderHeadings() {
		const found = [];
		document.querySelectorAll( HEADINGS ).forEach( ( heading ) => {
			if ( ! isIngredientWord( heading.textContent ) ) {
				return;
			}
			if ( heading.closest( NOT_THE_POST ) ) {
				return;
			}
			// Some plugins wrap the heading in a box or two of its own, at most with a choice of servings beside it.
			let place = null;
			let beside = 0;
			for ( let start = heading, turn = 0; ! place && beside < 60 && turn < 4 && start && ! start.matches( POST_BOX ); start = start.parentElement, turn += 1 ) {
				const parts = partsAfter( start, level( heading ) );
				place = placeIn( parts );
				beside += parts.reduce( ( sum, part ) => sum + clean( textOf( part ) ).length, 0 );
			}
			if ( place ) {
				const last = found[ found.length - 1 ];
				// "Ingredients for the icing" belongs to the cake above it.
				if ( last && last.place.lists && place.lists && last.place.part === place.part && ingredientPart( heading.textContent ) ) {
					last.place.lists.push( ...place.lists );
				} else {
					found.push( { title: '', items: [], place, heading } );
				}
			}
		} );
		const talks = found.filter( ( recipe ) => isTalk( recipe.heading.textContent ) && found.some( ( other ) =>
			! isTalk( other.heading.textContent ) && postAround( other.heading ) === postAround( recipe.heading ) ) );
		talks.forEach( ( recipe ) => found.splice( found.indexOf( recipe ), 1 ) );
		// Several recipes in one post: each has the bigger heading above it as its name.
		found.forEach( ( recipe ) => {
			if ( found.filter( ( other ) => postAround( other.heading ) === postAround( recipe.heading ) ).length > 1 ) {
				const above = Array.from( document.querySelectorAll( HEADINGS ) ).filter( ( heading ) => level( heading ) < level( recipe.heading ) &&
					heading.compareDocumentPosition( recipe.heading ) & Node.DOCUMENT_POSITION_FOLLOWING ).pop();
				const own = /^(.+)\s[-–—|]\s/.exec( rowText( recipe.heading ) );
				recipe.title = own && ! isIngredientWord( own[ 1 ] ) ? own[ 1 ] : above ? rowText( above ) : '';
			}
		} );
		return found;
	}

	const linesOf = ( paragraphs ) => paragraphs.flatMap( ( part ) => textOf( part ).split( '\n' ) ).map( clean ).filter( ( text ) => text && text.length < 160 );

	/* Posts that are only typed: a line "Ingredients:", and lines under it */

	const INLINE = new Set( [ 'A', 'ABBR', 'B', 'BDI', 'CODE', 'EM', 'FONT', 'I', 'LABEL', 'MARK', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U' ] );
	// What stands above the steps.
	const METHOD_WORDS = [
		'method', 'directions', 'direction', 'instructions', 'preparation', 'procedure', 'steps', 'step 1', 'step by step', 'steps by steps', 'how to', 'to make', 'notes', 'nutrition',
		'zubereitung', 'anleitung', 'so geht', 'so wird', 'arbeitsschritte', 'préparation', 'étapes', 'réalisation', 'déroulé', 'recette:', 'comment faire',
		'preparación', 'elaboración', 'procedimiento', 'instrucciones', 'pasos', 'modo de prepar', 'modo de fazer', 'preparo', 'cómo se ', 'cómo hacer', 'como hacer',
		// What stands above the pans.
		'equipment', 'utensils', 'utensilien', 'zubehör', 'matériel', 'ustensiles', 'material', 'utensilios', 'attrezzatura',
		'preparazione', 'procedimento', 'bereiding', 'werkwijze', 'fremgangsmåte', 'slik gjør du', 'sådan gør du', 'gör så här', 'tillagning', 'przygotowanie', 'wykonanie',
		'yapılışı', 'hazırlanışı', '作り方', 'طريقة', 'الطريقة', 'التحضير',
	];
	const startsSteps = ( text ) => METHOD_WORDS.some( ( word ) => text.toLowerCase().startsWith( word ) );
	const A_STEP = /^(preheat|heat|in an? |using|mix|combine|whisk|place|add|cook|melt|beat|stir|cut|set|line|grease|first|bring|pour|take|start|put)\s?.*\s\S+\s\S+/i;
	const AMOUNT = /[\p{Nd}½⅓⅔¼¾⅛⅜⅝⅞]/u;

	const blockAround = ( node ) => {
		let block = node.parentElement;
		while ( block && INLINE.has( block.tagName ) ) {
			block = block.parentElement;
		}
		return block;
	};

	const showsLineEnds = ( node ) => /^(pre|break-spaces)/.test( window.getComputedStyle( node.parentElement ).whiteSpace );

	/** The page as lines of text, each with the last piece of text in it. */
	function linesOnPage() {
		const lines = [];
		const walker = document.createTreeWalker( document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT );
		let block = null;
		let now = null;
		while ( walker.nextNode() ) {
			const node = walker.currentNode;
			if ( Node.ELEMENT_NODE === node.nodeType ) {
				if ( 'BR' === node.tagName ) {
					now = null;
				}
				continue;
			}
			const around = blockAround( node );
			if ( ! node.data.trim() ) {
				// Some editors write a line end as a line end and let the page show it.
				if ( now && node.data.includes( '\n' ) && showsLineEnds( node ) ) {
					now = null;
				} else if ( now && around === block ) {
					now.text += ' ';
				}
				continue;
			}
			if ( ! around || around.closest( 'script, style, noscript, textarea, select, nav, footer, aside, #comments, .comments-area, .wp-block-comments, .zavqera-list' ) || ! around.getClientRects().length ) {
				continue;
			}
			if ( around !== block ) {
				now = null;
				block = around;
			}
			( node.data.includes( '\n' ) && showsLineEnds( node ) ? node.data.split( '\n' ) : [ node.data ] ).forEach( ( piece, place ) => {
				if ( ! now || place > 0 ) {
					now = { text: '', block: around };
					lines.push( now );
				}
				now.text += piece;
				now.last = node;
			} );
		}
		lines.forEach( ( one ) => {
			one.text = clean( one.text );
		} );
		return lines.filter( ( one ) => one.text );
	}

	function recipesInLines( done ) {
		const lines = linesOnPage();
		const found = [];
		for ( let index = 0; index < lines.length; index += 1 ) {
			const start = lines[ index ];
			// "Ingredients : 110 g flour", with the first one on the same line.
			const first = /^([^:：]{4,20}?)\s*[:：]\s*(\S.*)$/.exec( start.text );
			const sameLine = first && '' === ingredientPart( first[ 1 ] ) && AMOUNT.test( first[ 2 ].slice( 0, 3 ) ) ? first[ 2 ] : '';
			const post = postAround( start.last.parentElement );
			const box = start.last.parentElement.closest( POST_BOX );
			if ( ( null === ingredientPart( start.text ) && ! sameLine ) || done.includes( post ) ) {
				continue;
			}
			const items = sameLine ? [ sameLine ] : [];
			// Some posts are typed as headings from the first line to the last.
			const typedAs = start.block.closest( HEADINGS );
			const allHeadings = typedAs && lines[ index + 1 ] && lines[ index + 1 ].block.closest( typedAs.tagName ) && AMOUNT.test( lines[ index + 1 ].text.slice( 0, 2 ) );
			let last = start.last;
			let next = index + 1;
			for ( ; next < lines.length && items.length < 80; next += 1 ) {
				const one = lines[ next ];
				const heading = one.block.closest( HEADINGS );
				const part = ingredientPart( one.text );
				if ( part ) {
					items.push( part + ':' );
					continue;
				}
				if ( null !== part || one.text.length > 120 || postAround( one.last.parentElement ) !== post || ! box.contains( one.last ) || ( heading && ! allHeadings ) || startsSteps( one.text ) ||
					/^1\s*[.)]\s*\p{L}/u.test( one.text ) || ( ! AMOUNT.test( one.text.slice( 0, 2 ) ) && ( A_STEP.test( one.text ) || /\s\S+\s\S+\s\S+\s\S+[.!]$/.test( one.text ) ) ) ) {
					break;
				}
				items.push( one.text );
				last = one.last;
			}
			// A shopping list has amounts. A text about ingredients does not.
			if ( items.length > 2 && items.filter( ( item ) => AMOUNT.test( item ) ).length >= items.length / 3 ) {
				found.push( { title: '', items: items.filter( ( item, place ) => ! /:$/.test( item ) || place < items.length - 1 ), place: null, last } );
				index = next - 1;
			}
		}
		return found;
	}

	/* The name of the recipe */

	const postAround = ( node ) => node.closest( 'article, .post, .hentry, .blog-post, [itemtype*="BlogPosting"], [itemtype*="Recipe"]' );

	/** The title of the post the ingredients stand in. A front page can hold several. */
	function titleOf( recipe ) {
		const inside = recipe.place ? ( recipe.place.lists || recipe.place.paragraphs )[ 0 ] : recipe.last && recipe.last.parentElement;
		const post = inside && postAround( inside );
		const headings = Array.from( ( post || document ).querySelectorAll( 'h1, h2, h3, .post-title, .entry-title' ) ).filter( ( heading ) =>
			// Some themes put the category and the date in the same box as the title.
			heading.getClientRects().length && ! heading.querySelector( 'h1, h2, h3, .post-title, .entry-title' ) );
		const before = headings.filter( ( heading ) => rowText( heading ) && ! isIngredientWord( heading.textContent ) && ! heading.closest( 'nav, footer, aside, [role="navigation"]' ) &&
			( ! inside || heading.compareDocumentPosition( inside ) & Node.DOCUMENT_POSITION_FOLLOWING ) );
		const best = before.find( ( heading ) => 'H1' === heading.tagName || heading.matches( '.post-title, .entry-title' ) ) || ( post && before[ 0 ] );
		return best ? rowText( best ) : document.title.split( /\s[|–—»]\s/ )[ 0 ];
	}

	/* The link */

	/** A row that is nothing but bold is the name of a group. */
	const isBold = ( row ) => {
		const bold = row.querySelector( 'strong, b' );
		return Boolean( bold ) && rowText( bold ) === rowText( row ) && ! /\p{N}/u.test( rowText( row ) );
	};
	const isGroupName = ( row ) => isBold( row ) && 2 * Array.from( row.parentElement.children ).filter( isBold ).length < row.parentElement.children.length;

	/** The rows as they stand on the page now, with the names of their groups. */
	function rowsOnPage( place ) {
		if ( place.paragraphs ) {
			return linesOf( place.paragraphs );
		}
		const rows = [];
		let group = '';
		place.part.querySelectorAll( HEADINGS + ', ' + place.rowsAre ).forEach( ( node ) => {
			if ( node.matches( HEADINGS ) ) {
				const part = ingredientPart( node.textContent );
				group = null === part ? rowText( node ).replace( /[:：]\s*$/, '' ) : part;
				return;
			}
			if ( node.querySelector( place.rowsAre ) || ! place.lists.some( ( list ) => list.contains( node ) ) ) {
				return;
			}
			const text = rowText( node );
			if ( ! text ) {
				return;
			}
			if ( isGroupName( node ) ) {
				group = text.replace( /[:：]\s*$/, '' );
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
		const rows = onPage.length ? onPage : recipe.items;
		// Some people end every line with a full stop. A shopping list does not.
		const stops = rows.filter( ( row ) => /\p{L}\.$/u.test( row ) ).length;
		const items = stops > 2 && 2 * stops > rows.length ? rows.map( ( row ) => row.replace( /(\p{L})\.$/u, '$1' ) ) : rows;
		return settings.page + '#title=' + encodeURIComponent( line( title || recipe.title || settings.title || titleOf( recipe ), 90 ) ) +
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
		const underHeadings = recipesUnderHeadings();
		let recipes = recipesInData().map( ( recipe ) => {
			// All ingredients in one long line: the page itself tells them better.
			const packed = recipe.items.length < 3 && recipe.items.some( ( item ) => item.length > 80 );
			if ( packed ) {
				const has = new Set( words( recipe.items.join( ' ' ) ) );
				const same = underHeadings.map( ( other ) => ( { other, how: rowsOnPage( other.place ).flatMap( words ).filter( ( word ) => has.has( word ) ).length } ) ).sort( ( one, two ) => two.how - one.how )[ 0 ];
				recipe.place = same && same.how > 2 ? same.other.place : null;
				return recipe;
			}
			recipe.place = findOnPage( recipe, taken ) || findOnPage( recipe, taken, OTHER_ROWS );
			if ( recipe.place ) {
				taken.push( recipe.place.part );
			}
			return recipe;
		} );
		if ( ! recipes.length ) {
			recipes = underHeadings;
			// Other posts on the page may be typed without a heading.
			const done = recipes.map( ( recipe ) => postAround( recipe.heading ) );
			if ( ! done.includes( null ) ) {
				recipes = recipes.concat( recipesInLines( done ) );
			}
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
		if ( ! settings.auto ) {
			return;
		}
		const end = document.querySelector( '.zavqera-list-place[data-place="end"]' );
		recipes.forEach( ( recipe ) => {
			const button = makeButton( recipe );
			if ( recipe.place ) {
				const last = ( recipe.place.lists || recipe.place.paragraphs ).slice( -1 )[ 0 ];
				( last.closest( 'table' ) || last ).after( button );
			} else if ( recipe.last ) {
				let last = recipe.last;
				while ( INLINE.has( last.parentElement.tagName ) ) {
					last = last.parentElement;
				}
				last.after( button );
			} else if ( end ) {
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
