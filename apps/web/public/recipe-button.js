/*!
 * The shopping list button for recipe pages. https://zavqera.com/recipe-button
 *
 *   <script src="https://button.zavqera.com/recipe-button.js" defer></script>
 *
 * Put it once on the whole site. It finds the ingredients on a recipe page and
 * puts a button under them. The button opens a shopping list with everything
 * filled in, and the reader sends that list to the family with one link.
 *
 * Optional: data-lang="de", data-color="#0a7a72", data-text="Your own words".
 *
 * It sets no cookie, stores nothing and sends nothing. The ingredients stand
 * after the # of a link, and a browser keeps that part to itself.
 *
 * You may keep a copy on your own site. License: GPL-2.0-or-later.
 */
( function () {
	'use strict';

	// Added twice, for instance in the theme and in a gadget: once is enough.
	if ( window.zavqeraRecipeButton ) {
		return;
	}
	window.zavqeraRecipeButton = true;

	/* The words on the button: button, then what a screen reader adds. */
	const WORDS = {
		en: [ 'Make a shared shopping list', '(opens in a new tab)' ],
		ar: [ 'أنشئ قائمة تسوق مشتركة', '(تُفتح في علامة تبويب جديدة)' ],
		da: [ 'Lav en delt indkøbsliste', '(åbner i en ny fane)' ],
		de: [ 'Gemeinsame Einkaufsliste erstellen', '(öffnet sich in einem neuen Tab)' ],
		es: [ 'Crear una lista de compras compartida', '(se abre en una pestaña nueva)' ],
		fr: [ 'Créer une liste de courses partagée', '(s’ouvre dans un nouvel onglet)' ],
		it: [ 'Crea una lista della spesa condivisa', '(si apre in una nuova scheda)' ],
		ja: [ '共有の買い物リストを作る', '（新しいタブで開きます）' ],
		nb: [ 'Lag en delt handleliste', '(åpnes i en ny fane)' ],
		nl: [ 'Maak een gedeelde boodschappenlijst', '(opent in een nieuw tabblad)' ],
		pl: [ 'Utwórz wspólną listę zakupów', '(otwiera się w nowej karcie)' ],
		pt: [ 'Criar uma lista de compras compartilhada', '(abre em uma nova aba)' ],
		sv: [ 'Gör en delad inköpslista', '(öppnas i en ny flik)' ],
		tr: [ 'Ortak alışveriş listesi oluştur', '(yeni sekmede açılır)' ],
	};
	const LIST_PAGES = [ 'da', 'de', 'es', 'fr', 'it', 'ja', 'nb', 'nl', 'pl', 'pt', 'sv', 'tr' ];

	const script = document.currentScript || document.querySelector( 'script[src*="recipe-button.js"]' );
	const chosen = script ? script.dataset : {};
	const spoken = ( chosen.lang || document.documentElement.lang || 'en' ).toLowerCase().slice( 0, 2 );
	const language = 'nn' === spoken || 'no' === spoken ? 'nb' : spoken;
	const wordsNow = WORDS[ language ] || WORDS.en;
	const color = /^#[0-9a-f]{6}$/i.test( chosen.color || '' ) ? chosen.color : '#0a7a72';
	const settings = {
		page: 'https://zavqera.com' + ( LIST_PAGES.includes( language ) ? '/' + language : '' ) + '/shared-list?utm_source=recipe-button',
		text: ( chosen.text || '' ).trim().slice( 0, 80 ) || wordsNow[ 0 ],
		tab: wordsNow[ 1 ],
	};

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

	function linkTo( recipe ) {
		const onPage = recipe.place ? rowsOnPage( recipe.place ) : [];
		const rows = onPage.length ? onPage : recipe.items;
		// Some people end every line with a full stop. A shopping list does not.
		const stops = rows.filter( ( row ) => /\p{L}\.$/u.test( row ) ).length;
		const items = stops > 2 && 2 * stops > rows.length ? rows.map( ( row ) => row.replace( /(\p{L})\.$/u, '$1' ) ) : rows;
		return settings.page + '#title=' + encodeURIComponent( line( recipe.title || titleOf( recipe ), 90 ) ) +
			'&items=' + items.slice( 0, MOST_ITEMS ).map( encodeURIComponent ).join( '%7C' );
	}

	/* The button */

	/** Black or white, whichever reads better on this color. */
	function textColor( background ) {
		const light = [ 0.2126, 0.7152, 0.0722 ].reduce( ( sum, weight, place ) => {
			const part = parseInt( background.slice( 1 + 2 * place, 3 + 2 * place ), 16 ) / 255;
			return sum + weight * ( part <= 0.03928 ? part / 12.92 : Math.pow( ( part + 0.055 ) / 1.055, 2.4 ) );
		}, 0 );
		return light > 0.179 ? '#000000' : '#ffffff';
	}

	function makeButton( recipe ) {
		const box = document.createElement( 'div' );
		box.className = 'zavqera-list';
		box.style.margin = '1.25em 0';
		const button = document.createElement( 'a' );
		button.className = 'zavqera-list-button';
		button.target = '_blank';
		button.rel = 'nofollow noopener';
		button.textContent = settings.text;
		Object.assign( button.style, {
			display: 'inline-block', maxWidth: '100%', boxSizing: 'border-box', padding: '0.75em 1.25em', borderRadius: '6px',
			background: color, color: textColor( color ), fontSize: '16px', fontWeight: '600', lineHeight: '1.3', textAlign: 'center', textDecoration: 'none',
		} );
		const tab = document.createElement( 'span' );
		tab.textContent = ' ' + settings.tab;
		Object.assign( tab.style, { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' } );
		button.append( tab );
		box.append( button );
		// Servings and units can change, so the link is written again just before it is used.
		const write = () => {
			button.href = linkTo( recipe );
		};
		write();
		[ 'pointerdown', 'focus', 'click', 'contextmenu' ].forEach( ( moment ) => button.addEventListener( moment, write ) );
		return box;
	}

	function start() {
		// A button is here already: from this file, from our WordPress plugin, or put by hand.
		if ( document.querySelector( '.zavqera-list' ) ) {
			return;
		}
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

		// <div class="zavqera-list-place"></div>: the author chose the place.
		const places = document.querySelectorAll( '.zavqera-list-place' );
		if ( places.length ) {
			places.forEach( ( place, index ) => place.replaceWith( makeButton( recipes[ index ] || recipes[ 0 ] ) ) );
			return;
		}
		recipes.filter( ( recipe ) => recipe.last ).forEach( ( recipe ) => {
			let last = recipe.last;
			while ( INLINE.has( last.parentElement.tagName ) ) {
				last = last.parentElement;
			}
			last.after( makeButton( recipe ) );
		} );
		recipes.filter( ( recipe ) => recipe.place ).forEach( ( recipe ) => {
			const last = ( recipe.place.lists || recipe.place.paragraphs ).slice( -1 )[ 0 ];
			( last.closest( 'table' ) || last ).after( makeButton( recipe ) );
		} );
	}

	/* When to look */

	let seen = false;
	let address = '';
	function look() {
		address = window.location.href;
		start();
		seen = Boolean( document.querySelector( '.zavqera-list' ) );
	}
	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', look );
	} else {
		look();
	}
	// Site builders write the post, or write it again, after the page has loaded.
	[ 800, 2500, 6000 ].forEach( ( wait ) => window.setTimeout( look, wait ) );
	// And they change pages without loading. Then, or when the button was wiped, look once more.
	let timer = 0;
	new MutationObserver( () => {
		window.clearTimeout( timer );
		timer = window.setTimeout( () => {
			if ( address !== window.location.href || ( seen && ! document.querySelector( '.zavqera-list' ) ) ) {
				look();
			}
		}, 500 );
	} ).observe( document.documentElement, { childList: true, subtree: true } );
}() );
