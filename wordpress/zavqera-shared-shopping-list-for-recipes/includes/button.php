<?php
/**
 * The button on the page: under every recipe, as a block, or as a shortcode.
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'ABSPATH' ) || exit;

/**
 * What the site owner chose. Nothing appears on the site until they turn it on.
 *
 * @return array{auto:bool,text:string,color:string,note:bool}
 */
function zavqera_list_settings() {
	$saved = get_option( 'zavqera_list_settings', array() );
	return array_merge(
		array(
			'auto'  => false,
			'text'  => '',
			'color' => '#0a7a72',
			'note'  => false,
		),
		is_array( $saved ) ? $saved : array()
	);
}

/**
 * Black or white, whichever reads better on this colour.
 *
 * @param string $color A colour such as #0a7a72.
 * @return string
 */
function zavqera_list_text_color( $color ) {
	$light = 0;
	foreach ( array( 0.2126, 0.7152, 0.0722 ) as $place => $weight ) {
		$part   = hexdec( substr( $color, 1 + 2 * $place, 2 ) ) / 255;
		$light += $weight * ( $part <= 0.03928 ? $part / 12.92 : pow( ( $part + 0.055 ) / 1.055, 2.4 ) );
	}
	return $light > 0.179 ? '#000000' : '#ffffff';
}

/**
 * The two colours as CSS.
 *
 * @return string
 */
function zavqera_list_colors() {
	$settings = zavqera_list_settings();
	$color    = sanitize_hex_color( $settings['color'] );
	$color    = $color && 7 === strlen( $color ) ? $color : '#0a7a72';
	return '.zavqera-list{--zavqera-list-color:' . $color . ';--zavqera-list-text:' . zavqera_list_text_color( $color ) . '}';
}

/**
 * Names the two files. They load only where they are used.
 */
function zavqera_list_register() {
	wp_register_style( 'zavqera-list-button', plugins_url( 'assets/button.css', ZAVQERA_LIST_FILE ), array(), ZAVQERA_LIST_VERSION );
	wp_add_inline_style( 'zavqera-list-button', zavqera_list_colors() );
	wp_register_script(
		'zavqera-list-button',
		plugins_url( 'assets/button.js', ZAVQERA_LIST_FILE ),
		array(),
		ZAVQERA_LIST_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	register_block_type( dirname( ZAVQERA_LIST_FILE ) . '/block', array( 'render_callback' => 'zavqera_list_button' ) );
}
add_action( 'init', 'zavqera_list_register' );

/**
 * What the script needs to know about this page.
 */
function zavqera_list_tell_script() {
	$settings = zavqera_list_settings();
	$known    = array(
		'auto'  => zavqera_list_is_auto(),
		'page'  => zavqera_list_page(),
		'title' => is_singular() ? zavqera_list_line( get_the_title( get_queried_object_id() ), 90 ) : '',
		'text'  => '' !== $settings['text'] ? $settings['text'] : zavqera_list_word( 'button' ),
		'tab'   => zavqera_list_word( 'tab' ),
		'note'  => $settings['note'] ? zavqera_list_word( 'note' ) : '',
	);
	wp_add_inline_script( 'zavqera-list-button', 'window.zavqeraList = ' . wp_json_encode( $known, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES ) . ';', 'before' );
}
add_action( 'wp_enqueue_scripts', 'zavqera_list_tell_script', 5 );

/**
 * Whether this page gets the button under its recipe by itself.
 *
 * @return bool
 */
function zavqera_list_is_auto() {
	$settings = zavqera_list_settings();
	// A shop names ingredients too, and nobody needs a shopping list for a soap.
	$show = $settings['auto'] && is_singular() && ! is_singular( array( 'product', 'attachment' ) ) && ! is_feed() && ! is_front_page();
	/**
	 * Turns the automatic button on or off for one page.
	 *
	 * @param bool $show    Whether the button is shown.
	 * @param int  $post_id The page.
	 */
	return (bool) apply_filters( 'zavqera_list_show_button', $show, (int) get_queried_object_id() );
}

/**
 * Loads the files on pages that may hold a recipe.
 */
function zavqera_list_enqueue() {
	if ( zavqera_list_is_auto() ) {
		wp_enqueue_style( 'zavqera-list-button' );
		wp_enqueue_script( 'zavqera-list-button' );
	}
}
add_action( 'wp_enqueue_scripts', 'zavqera_list_enqueue' );

/**
 * Marks the end of the post. The button stands here only when the page names
 * its ingredients for search engines but does not show them as a list.
 *
 * @param string $content The post.
 * @return string
 */
function zavqera_list_mark_end( $content ) {
	if ( in_the_loop() && is_main_query() && zavqera_list_is_auto() ) {
		$content .= '<div class="zavqera-list-place" data-place="end" hidden></div>';
	}
	return $content;
}
add_filter( 'the_content', 'zavqera_list_mark_end', 99 );

/**
 * One button.
 *
 * @param array $given {
 *     What the author wrote. Without items, the ingredients are read from the recipe on the page.
 *
 *     @type string       $title The name of the list.
 *     @type string|array $items The ingredients, one on each line.
 *     @type string       $text  Words on the button.
 * }
 * @return string HTML.
 */
function zavqera_list_button( $given = array() ) {
	if ( is_feed() ) {
		return '';
	}
	$given    = array_merge(
		array(
			'title' => '',
			'items' => array(),
			'text'  => '',
		),
		(array) $given
	);
	$settings = zavqera_list_settings();
	$items    = is_array( $given['items'] ) ? $given['items'] : preg_split( '/\r\n|\r|\n/', (string) $given['items'] );
	$title    = '' !== trim( (string) $given['title'] ) ? $given['title'] : get_the_title();
	$link     = zavqera_list_link( $title, $items );
	$text     = '';
	foreach ( array( $given['text'], $settings['text'], zavqera_list_word( 'button' ) ) as $words ) {
		if ( '' !== trim( (string) $words ) ) {
			$text = zavqera_list_line( $words, 80 );
			break;
		}
	}

	wp_enqueue_style( 'zavqera-list-button' );
	if ( '' === $link ) {
		wp_enqueue_script( 'zavqera-list-button' );
		return '<div class="zavqera-list-place" data-place="here" data-text="' . esc_attr( $text ) . '" data-title="' . esc_attr( zavqera_list_line( $given['title'], 90 ) ) . '" hidden></div>';
	}
	$html = '<div class="zavqera-list"><a class="zavqera-list-button" href="' . esc_url( $link ) . '" target="_blank" rel="nofollow noopener">' . esc_html( $text ) . '<span class="screen-reader-text"> ' . esc_html( zavqera_list_word( 'tab' ) ) . '</span></a>';
	if ( $settings['note'] ) {
		$html .= '<small class="zavqera-list-note">' . esc_html( zavqera_list_word( 'note' ) ) . '</small>';
	}
	return $html . '</div>';
}

/**
 * [zavqera_shopping_list title="Tacos"] with one ingredient on each line [/zavqera_shopping_list]
 *
 * @param array|string $given   Title and text.
 * @param string|null  $content The ingredients.
 * @return string HTML.
 */
function zavqera_list_shortcode( $given, $content = null ) {
	$given = shortcode_atts(
		array(
			'title' => '',
			'text'  => '',
		),
		$given,
		'zavqera_shopping_list'
	);
	// The editor turns line ends into <br> and paragraphs.
	$given['items'] = preg_replace( '#<br\s*/?>|</p>|</li>#i', "\n", (string) $content );
	return zavqera_list_button( $given );
}
add_shortcode( 'zavqera_shopping_list', 'zavqera_list_shortcode' );
