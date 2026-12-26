<?php
// Posts typed the way real blogs do, for version 1.0.1.
$_SERVER['HTTP_HOST']='localhost:8088'; require '/home/claude/wp/site/wp-load.php'; wp_set_current_user(1); kses_remove_filters();
$par=fn($t)=>"<!-- wp:paragraph --><p>$t</p><!-- /wp:paragraph -->"; $list=fn(...$i)=>'<!-- wp:list --><ul class="wp-block-list"><li>'.implode('</li><li>',$i).'</li></ul><!-- /wp:list -->'; $h=fn($t,$n=2)=>"<!-- wp:heading {\"level\":$n} --><h$n class=\"wp-block-heading\">$t</h$n><!-- /wp:heading -->";
$c=[];
$c['pour4']=[ 'Poulet au citron', $par('Une recette simple.').$par('Préparation&nbsp;: 5 mn').$par('Pour 4 personnes&nbsp;:').$list('8 pilons de poulet','6 CS de jus de citron','Sel et poivre').$par('Verser le jus de citron et l’huile d’olive dans un plat allant au four.') ];
$c['liste']=[ 'Quiche lorraine', $h('Liste des ingrédients').$list('200 g de lardons','3 œufs').$h('Préparation').$list('Étalez la pâte','Versez') ];
$c['typed']=[ 'Bizcocho casero', $par('<strong>Ingredientes:</strong><br>6 huevos<br>200 gramos de azúcar<br>ralladura de 1/2 limón').$par('<strong>Preparación:</strong><br>Batir los huevos.') ];
$c['tabs']=[ 'Apfelkuchen', $h('Zutaten',4).'<div>150 g<span style="white-space:pre"> </span>Butter</div><div>125 g<span style="white-space:pre"> </span>Zucker</div><div>5 <span> </span>Ei(er)</div>'.$h('Zubereitung',4).$par('Rühren.') ];
$c['steps']=[ 'Kartoffelsuppe', $h('Zutaten').$list('1 kg Kartoffeln','1 Zwiebel').$par('<strong>Zubereitung</strong>').'<!-- wp:list {"ordered":true} --><ol class="wp-block-list"><li>Schälen.</li><li>Kochen.</li></ol><!-- /wp:list -->' ];
$c['comment']=[ 'Only talk', $par('No recipe here.') ];
$file='/home/claude/wp/ids.json'; $ids=json_decode(file_get_contents($file),true);
foreach($c as $k=>[$t,$x]) { $post=['post_title'=>$t,'post_content'=>wp_slash($x),'post_status'=>'publish','comment_status'=>'open']; if(empty($ids[$k])) $ids[$k]=wp_insert_post($post); else wp_update_post(['ID'=>$ids[$k]]+$post); }
if(!get_comments(['post_id'=>$ids['comment'],'count'=>true])) wp_insert_comment(['comment_post_ID'=>$ids['comment'],'comment_author'=>'Ann','comment_content'=>"Mine is better.\n\nIngredients:\n2 eggs\n1 cup milk\n3 apples",'comment_approved'=>1]);
file_put_contents($file,json_encode($ids)); echo count($ids)," pages\n";
