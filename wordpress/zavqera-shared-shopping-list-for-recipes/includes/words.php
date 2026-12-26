<?php
/**
 * The few words a reader sees, in the language of the site.
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'ABSPATH' ) || exit;

/**
 * Two letters for the language of the site: "nb" for nb_NO and nn_NO, "es" for es_MX.
 *
 * @return string
 */
function zavqera_list_language() {
	$language = strtolower( substr( determine_locale(), 0, 2 ) );
	return in_array( $language, array( 'nn', 'no' ), true ) ? 'nb' : $language;
}

/**
 * The words on the button. A translation from translate.wordpress.org comes
 * first. Until there is one, these are used, so that a Spanish blog does not
 * show an English button.
 *
 * @param string $key 'button', 'note' or 'tab'.
 * @return string
 */
function zavqera_list_word( $key ) {
	$english    = array(
		'button' => 'Make a shared shopping list',
		'note'   => 'Opens on zavqera.com. No account needed.',
		'tab'    => '(opens in a new tab)',
	);
	$translated = array(
		'button' => __( 'Make a shared shopping list', 'zavqera-shared-shopping-list-for-recipes' ),
		'note'   => __( 'Opens on zavqera.com. No account needed.', 'zavqera-shared-shopping-list-for-recipes' ),
		'tab'    => __( '(opens in a new tab)', 'zavqera-shared-shopping-list-for-recipes' ),
	);
	$ours       = array(
		'ar' => array(
			'button' => 'أنشئ قائمة تسوق مشتركة',
			'note'   => 'تُفتح على zavqera.com. لا حاجة إلى حساب.',
			'tab'    => '(تُفتح في علامة تبويب جديدة)',
		),
		'da' => array(
			'button' => 'Lav en delt indkøbsliste',
			'note'   => 'Åbner på zavqera.com. Ingen konto nødvendig.',
			'tab'    => '(åbner i en ny fane)',
		),
		'de' => array(
			'button' => 'Gemeinsame Einkaufsliste erstellen',
			'note'   => 'Öffnet sich auf zavqera.com. Kein Konto nötig.',
			'tab'    => '(öffnet sich in einem neuen Tab)',
		),
		'es' => array(
			'button' => 'Crear una lista de compras compartida',
			'note'   => 'Se abre en zavqera.com. No hace falta cuenta.',
			'tab'    => '(se abre en una pestaña nueva)',
		),
		'fr' => array(
			'button' => 'Créer une liste de courses partagée',
			'note'   => 'S’ouvre sur zavqera.com. Aucun compte nécessaire.',
			'tab'    => '(s’ouvre dans un nouvel onglet)',
		),
		'it' => array(
			'button' => 'Crea una lista della spesa condivisa',
			'note'   => 'Si apre su zavqera.com. Non serve un account.',
			'tab'    => '(si apre in una nuova scheda)',
		),
		'ja' => array(
			'button' => '共有の買い物リストを作る',
			'note'   => 'zavqera.comで開きます。アカウントは不要です。',
			'tab'    => '（新しいタブで開きます）',
		),
		'nb' => array(
			'button' => 'Lag en delt handleliste',
			'note'   => 'Åpnes på zavqera.com. Du trenger ingen konto.',
			'tab'    => '(åpnes i en ny fane)',
		),
		'nl' => array(
			'button' => 'Maak een gedeelde boodschappenlijst',
			'note'   => 'Opent op zavqera.com. Geen account nodig.',
			'tab'    => '(opent in een nieuw tabblad)',
		),
		'pl' => array(
			'button' => 'Utwórz wspólną listę zakupów',
			'note'   => 'Otwiera się na zavqera.com. Konto nie jest potrzebne.',
			'tab'    => '(otwiera się w nowej karcie)',
		),
		'pt' => array(
			'button' => 'Criar uma lista de compras compartilhada',
			'note'   => 'Abre em zavqera.com. Não precisa de conta.',
			'tab'    => '(abre em uma nova aba)',
		),
		'sv' => array(
			'button' => 'Gör en delad inköpslista',
			'note'   => 'Öppnas på zavqera.com. Inget konto behövs.',
			'tab'    => '(öppnas i en ny flik)',
		),
		'tr' => array(
			'button' => 'Ortak alışveriş listesi oluştur',
			'note'   => 'zavqera.com’da açılır. Hesap gerekmez.',
			'tab'    => '(yeni sekmede açılır)',
		),
	);

	if ( $translated[ $key ] !== $english[ $key ] ) {
		return $translated[ $key ];
	}
	$language = zavqera_list_language();
	if ( 'button' === $key && 'pt_PT' === substr( determine_locale(), 0, 5 ) ) {
		return 'Criar uma lista de compras partilhada';
	}
	return isset( $ours[ $language ] ) ? $ours[ $language ][ $key ] : $english[ $key ];
}
