<?php
$_SERVER['HTTP_HOST']='localhost:8088'; require '/home/claude/wp/site/wp-load.php'; require_once ABSPATH.'wp-admin/includes/plugin.php';
wp_set_current_user(1); kses_remove_filters();
$r=activate_plugin('zavqera-shared-shopping-list-for-recipes/zavqera-shared-shopping-list-for-recipes.php'); var_dump($r);
function ld($name,$items){ return '<script type="application/ld+json">'.wp_json_encode(['@context'=>'https://schema.org','@graph'=>[['@type'=>'WebPage','name'=>'x'],['@type'=>['Recipe'],'name'=>$name,'recipeIngredient'=>$items]]]).'</script>'; }
$wprm='<p>The story. I love these:</p><ul><li>Butter: use the unsalted kind, it is better.</li><li>Sugar: brown or white.</li></ul>
<div class="wprm-recipe-container"><h2 class="wprm-recipe-name">Lemon &amp; Honey Cake</h2><div class="wprm-recipe-ingredients-container"><h3 class="wprm-recipe-header">Ingredients</h3>
<div class="wprm-recipe-ingredient-group"><h4 class="wprm-recipe-group-name">For the cake</h4><ul class="wprm-recipe-ingredients"><li class="wprm-recipe-ingredient"><span class="wprm-checkbox-container"><input type="checkbox"><label><span class="sr-only screen-reader-text">▢ </span></label></span><span id="amt">1 1/2</span> <span>cups</span> <span>flour</span> <span>(all purpose | sifted)</span></li><li><span>½</span> <span>cup</span> <span>butter</span><span>,</span> softened</li></ul></div>
<div class="wprm-recipe-ingredient-group"><h4>Icing:</h4><ul><li>2 tbsp honey</li><li>1 lemon</li><li>1 pinch salt &amp; love</li></ul></div></div>
<h3>Instructions</h3><ol><li>Mix 1 1/2 cups flour with ½ cup butter, softened, until it looks like sand and your arms hurt a little bit from it.</li><li>Pour 2 tbsp honey on top.</li></ol></div>'.ld('Lemon &amp; Honey Cake',['1 1/2 cups flour (all purpose | sifted)','&frac12; cup butter, softened','2 tbsp honey','1 lemon','1 pinch salt &amp; love']);
$plain='<!-- wp:paragraph --><p>My mother made this.</p><!-- /wp:paragraph --><!-- wp:heading --><h2 class="wp-block-heading">Ingredients:</h2><!-- /wp:heading --><!-- wp:list --><ul class="wp-block-list"><li>500 g beef</li><li>8 tortillas</li></ul><!-- /wp:list --><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Salsa</h3><!-- /wp:heading --><!-- wp:list --><ul class="wp-block-list"><li>2 tomatoes</li><li>1 lime</li></ul><!-- /wp:list --><!-- wp:heading --><h2 class="wp-block-heading">Method</h2><!-- /wp:heading --><!-- wp:list {"ordered":true} --><ol class="wp-block-list"><li>Fry.</li><li>Eat.</li></ol><!-- /wp:list -->';
$jet='<div itemscope itemtype="https://schema.org/Recipe"><h3 itemprop="name">Soup</h3><div class="jetpack-recipe-ingredients"><h4>Ingredients</h4><ul><li class="jetpack-recipe-ingredient" itemprop="recipeIngredient">1 onion</li><li itemprop="recipeIngredient">1 l stock</li></ul></div></div>';
$hidden='<p>Bread. See the card in the picture.</p>'.ld('Bread',['500 g flour','7 g yeast']);
$two='<div class="card"><h3>Ingredients</h3><ul><li>2 eggs</li><li>1 cup milk</li></ul></div>'.ld('Pancakes',['2 eggs','1 cup milk']).'<div class="card"><h3>Ingredients</h3><ul><li>100 g sugar</li><li>1 lemon, juiced</li></ul></div>'.ld('Syrup',['100 g sugar','1 lemon, juiced']);
$manual='<!-- wp:zavqera/shared-shopping-list {"title":"Party \u0026 more","items":"Drinks:\nWater \u003cb\u003eb\u003c/b\u003e\nLemonade 50% | sweet"} /-->';
$short="Words.\n\n[zavqera_shopping_list title=\"Pasta\"]\n400 g spaghetti\n2 cloves garlic\n[/zavqera_shopping_list]";
$chosen='<p>Top.</p><!-- wp:zavqera/shared-shopping-list {"text":"Get the list"} /-->'.$wprm;
$none='<p>No recipe here.</p><ul><li>One</li><li>Two</li></ul>';
$ids=[]; foreach(compact('wprm','plain','jet','hidden','two','manual','short','chosen','none') as $k=>$c) $ids[$k]=wp_insert_post(['post_title'=>ucfirst($k)." page’s & <i>title</i>",'post_content'=>wp_slash($c),'post_status'=>'publish']);
file_put_contents('/home/claude/wp/ids.json',json_encode($ids)); print_r($ids); var_dump(get_option('zavqera_list_settings'));
