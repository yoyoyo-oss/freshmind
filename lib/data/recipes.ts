import type { Recipe, RecipeIngredient } from '@/types/recipe';

const T = '2025-01-01T00:00:00.000Z';
const ing = (name: string, quantity: number, unit: RecipeIngredient['unit'], optional = false): RecipeIngredient => ({ name, quantity, unit, optional });

export const RECIPES: Recipe[] = [
  {
    id: 'tomato-egg-stir-fry', name: 'Tomato Egg Stir Fry', emoji: '🍳', image_url: null, cooking_time: 15, difficulty: 'Easy', servings: 2, category: 'Quick Bites',
    description: 'The beloved home-style classic: soft scrambled eggs folded into juicy, lightly sweet tomatoes.',
    ingredients: [ing('Tomato', 3, 'pieces'), ing('Eggs', 3, 'pieces'), ing('Spring Onion', 1, 'pieces', true)],
    pantry: ['Salt', 'Cooking oil', 'Sugar (a pinch)'], diet: ['vegetarian', 'dairy-free'], allergens: ['eggs'], highlights: ['Protein from eggs', 'Vitamin-rich tomatoes', 'Light & quick'], created_at: T,
    instructions: [
      { title: 'Prep the tomatoes', text: 'Wash the tomatoes and cut them into wedges. Slice the spring onion if you have one.', emoji: '🍅' },
      { title: 'Beat the eggs', text: 'Crack the eggs into a bowl, add a pinch of salt and beat until just combined.', emoji: '🥚' },
      { title: 'Scramble', text: 'Heat a little oil in a pan over medium-high heat. Pour in the eggs, let them set for a few seconds, then break into soft curds. Remove and set aside.', emoji: '🍳' },
      { title: 'Cook the tomatoes', text: 'Add a touch more oil and the tomato wedges. Stir-fry 3–4 minutes until they soften and release their juice. Add a pinch of sugar and salt.', emoji: '🔥' },
      { title: 'Combine & serve', text: 'Return the eggs to the pan, fold gently for 30 seconds and finish with spring onion. Serve hot.', emoji: '🍽️' },
    ],
  },
  {
    id: 'spinach-cheese-omelette', name: 'Spinach & Cheese Omelette', emoji: '🥚', image_url: null, cooking_time: 10, difficulty: 'Easy', servings: 1, category: 'Quick Bites',
    description: 'A fluffy omelette filled with wilted spinach and melted cheese — breakfast in ten minutes.',
    ingredients: [ing('Eggs', 3, 'pieces'), ing('Spinach', 0.5, 'packs'), ing('Cheese', 0.25, 'packs'), ing('Milk', 50, 'milliliters', true)],
    pantry: ['Salt', 'Black pepper', 'Butter or oil'], diet: ['vegetarian', 'gluten-free'], allergens: ['eggs', 'dairy'], highlights: ['Protein-rich', 'Leafy greens', 'Gluten-free'], created_at: T,
    instructions: [
      { title: 'Wilt the spinach', text: 'Heat a little butter in a non-stick pan. Add the spinach and cook 1 minute until wilted. Remove and squeeze out excess water.', emoji: '🥬' },
      { title: 'Whisk the eggs', text: 'Whisk the eggs with the milk (if using), salt and pepper.', emoji: '🥚' },
      { title: 'Cook the omelette', text: 'Pour the eggs into the pan over medium heat. Pull the edges gently toward the center until nearly set.', emoji: '🍳' },
      { title: 'Fill and fold', text: 'Scatter the spinach and grated cheese over one half, fold, and cook 1 more minute until the cheese melts.', emoji: '🧀' },
    ],
  },
  {
    id: 'creamy-mushroom-pasta', name: 'Creamy Mushroom Pasta', emoji: '🍝', image_url: null, cooking_time: 25, difficulty: 'Easy', servings: 2, category: 'Comfort Food',
    description: 'Silky milk-and-cheese sauce clinging to golden sautéed mushrooms and al dente pasta.',
    ingredients: [ing('Mushroom', 1, 'packs'), ing('Milk', 200, 'milliliters'), ing('Cheese', 0.25, 'packs'), ing('Onion', 0.5, 'pieces', true)],
    pantry: ['Pasta (200 g)', 'Salt', 'Black pepper', 'Olive oil', 'Garlic'], diet: ['vegetarian'], allergens: ['dairy', 'gluten'], highlights: ['Comforting', 'Vegetarian', 'One-pan sauce'], created_at: T,
    instructions: [
      { title: 'Boil the pasta', text: 'Cook the pasta in well-salted water until al dente. Reserve a cup of pasta water, then drain.', emoji: '🍝' },
      { title: 'Brown the mushrooms', text: 'Slice the mushrooms. Sauté in olive oil over high heat for 5 minutes until golden. Add chopped onion and garlic for the last minute.', emoji: '🍄' },
      { title: 'Build the sauce', text: 'Pour in the milk, simmer gently for 3 minutes, then stir in the grated cheese until smooth.', emoji: '🥛' },
      { title: 'Toss & serve', text: 'Add the pasta and a splash of pasta water. Toss until glossy and season with pepper.', emoji: '🍽️' },
    ],
  },
  {
    id: 'rainbow-veggie-stir-fry', name: 'Rainbow Veggie Stir Fry', emoji: '🥘', image_url: null, cooking_time: 20, difficulty: 'Easy', servings: 2, category: 'Healthy',
    description: 'Crisp broccoli, sweet peppers and carrots tossed in a savory glaze — a colourful clear-out-the-crisper dinner.',
    ingredients: [ing('Broccoli', 1, 'pieces'), ing('Bell Pepper', 1, 'pieces'), ing('Carrot', 2, 'pieces'), ing('Mushroom', 0.5, 'packs', true)],
    pantry: ['Soy sauce', 'Garlic', 'Cooking oil', 'Sesame oil'], diet: ['vegetarian', 'vegan', 'dairy-free'], allergens: [], highlights: ['Veggie-rich', 'Plant-based', 'High in fibre'], created_at: T,
    instructions: [
      { title: 'Chop everything', text: 'Cut broccoli into florets, slice the bell pepper and carrots into thin strips, and slice the mushrooms.', emoji: '🔪' },
      { title: 'Start with the hard veg', text: 'Heat oil in a wok over high heat. Stir-fry carrots and broccoli for 3 minutes.', emoji: '🥦' },
      { title: 'Add the rest', text: 'Add bell pepper, mushrooms and garlic. Stir-fry 3 more minutes.', emoji: '🫑' },
      { title: 'Glaze & serve', text: 'Splash in soy sauce and a few drops of sesame oil, toss for 30 seconds and serve.', emoji: '🥢' },
    ],
  },
  {
    id: 'fresh-tomato-salad', name: 'Fresh Tomato Salad', emoji: '🥗', image_url: null, cooking_time: 8, difficulty: 'Easy', servings: 2, category: 'Healthy',
    description: 'Ripe tomatoes, crunchy cucumber and a little cheese, dressed simply with olive oil and lemon.',
    ingredients: [ing('Tomato', 2, 'pieces'), ing('Cucumber', 1, 'pieces'), ing('Cheese', 0.25, 'packs', true), ing('Lemon', 0.5, 'pieces', true)],
    pantry: ['Olive oil', 'Salt', 'Black pepper'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy'], highlights: ['No cooking needed', 'Hydrating', 'Light'], created_at: T,
    instructions: [
      { title: 'Chop', text: 'Cut the tomatoes into chunks and the cucumber into half-moons.', emoji: '🍅' },
      { title: 'Dress', text: 'Toss with olive oil, a squeeze of lemon, salt and pepper.', emoji: '🍋' },
      { title: 'Top & rest', text: 'Crumble cheese on top and let the salad sit for 5 minutes so the flavours mingle.', emoji: '🧀' },
    ],
  },
  {
    id: 'simple-tomato-pasta', name: 'Simple Tomato Pasta', emoji: '🍝', image_url: null, cooking_time: 25, difficulty: 'Easy', servings: 2, category: 'Comfort Food',
    description: 'Fresh tomatoes melted down with onion into a bright sauce, tossed through spaghetti.',
    ingredients: [ing('Tomato', 4, 'pieces'), ing('Onion', 1, 'pieces'), ing('Cheese', 0.25, 'packs', true)],
    pantry: ['Pasta (200 g)', 'Olive oil', 'Garlic', 'Salt', 'Basil (optional)'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], highlights: ['Pantry-friendly', 'Vegetarian'], created_at: T,
    instructions: [
      { title: 'Start the pasta', text: 'Boil the pasta in salted water until al dente; reserve a little cooking water.', emoji: '🍝' },
      { title: 'Soften the onion', text: 'Dice the onion and cook in olive oil with garlic for 4 minutes until translucent.', emoji: '🧅' },
      { title: 'Melt the tomatoes', text: 'Add chopped tomatoes and simmer 10 minutes until saucy. Season with salt.', emoji: '🍅' },
      { title: 'Toss & serve', text: 'Toss the pasta with the sauce and a splash of pasta water. Finish with grated cheese.', emoji: '🍽️' },
    ],
  },
  {
    id: 'garlic-chicken-rice-bowl', name: 'Garlic Chicken Rice Bowl', emoji: '🍗', image_url: null, cooking_time: 30, difficulty: 'Medium', servings: 2, category: 'Hearty',
    description: 'Seared garlic chicken over fluffy rice with crisp broccoli and carrot on the side.',
    ingredients: [ing('Chicken', 0.5, 'packs'), ing('Rice', 200, 'grams'), ing('Broccoli', 1, 'pieces'), ing('Carrot', 1, 'pieces')],
    pantry: ['Garlic', 'Soy sauce', 'Cooking oil', 'Salt'], diet: ['dairy-free'], allergens: [], highlights: ['Protein-rich', 'Balanced plate', 'Meal-prep friendly'], created_at: T,
    instructions: [
      { title: 'Cook the rice', text: 'Rinse the rice and cook it with 1.5× its volume of water until tender.', emoji: '🍚' },
      { title: 'Season the chicken', text: 'Cut the chicken into bite-size pieces and toss with minced garlic, soy sauce and a pinch of salt.', emoji: '🍗' },
      { title: 'Sear', text: 'Sear the chicken in hot oil for 6–7 minutes until golden and cooked through.', emoji: '🔥' },
      { title: 'Steam the veg', text: 'Cut broccoli and carrot into small pieces and steam or blanch for 3–4 minutes.', emoji: '🥦' },
      { title: 'Assemble', text: 'Spoon rice into bowls, top with chicken and vegetables and drizzle with the pan juices.', emoji: '🍽️' },
    ],
  },
  {
    id: 'creamy-potato-soup', name: 'Creamy Potato Soup', emoji: '🥣', image_url: null, cooking_time: 35, difficulty: 'Easy', servings: 3, category: 'Comfort Food',
    description: 'A velvety potato and onion soup enriched with milk and a handful of cheese.',
    ingredients: [ing('Potato', 3, 'pieces'), ing('Onion', 1, 'pieces'), ing('Milk', 250, 'milliliters'), ing('Cheese', 0.25, 'packs', true)],
    pantry: ['Butter', 'Stock or water', 'Salt', 'Black pepper'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy'], highlights: ['Warming', 'Budget friendly'], created_at: T,
    instructions: [
      { title: 'Sweat the onion', text: 'Dice the onion and cook in butter over medium heat for 5 minutes until soft.', emoji: '🧅' },
      { title: 'Simmer the potatoes', text: 'Add peeled, diced potatoes and 600 ml stock or water. Simmer 15–20 minutes until very tender.', emoji: '🥔' },
      { title: 'Blend', text: 'Blend or mash until smooth, leaving a few chunks if you like texture.', emoji: '🌀' },
      { title: 'Finish', text: 'Stir in the milk and cheese, warm through without boiling, and season to taste.', emoji: '🥛' },
    ],
  },
  {
    id: 'cheesy-baked-potatoes', name: 'Cheesy Baked Potatoes', emoji: '🥔', image_url: null, cooking_time: 45, difficulty: 'Easy', servings: 3, category: 'Comfort Food',
    description: 'Crisp-skinned potatoes mashed with a little milk and topped with bubbling cheese.',
    ingredients: [ing('Potato', 3, 'pieces'), ing('Cheese', 0.5, 'packs'), ing('Milk', 50, 'milliliters')],
    pantry: ['Butter', 'Salt', 'Black pepper'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy'], highlights: ['Hands-off baking', 'Crowd pleaser'], created_at: T,
    instructions: [
      { title: 'Bake', text: 'Prick the potatoes, rub with oil and salt and bake at 200 °C for 35 minutes until tender.', emoji: '🥔' },
      { title: 'Scoop & mash', text: 'Halve and scoop out the flesh. Mash with milk, butter and half the cheese.', emoji: '🥄' },
      { title: 'Refill & melt', text: 'Pile back into the skins, top with remaining cheese and bake 8 minutes until golden.', emoji: '🧀' },
    ],
  },
  {
    id: 'garlic-spinach-mushroom-saute', name: 'Garlic Spinach & Mushroom Sauté', emoji: '🍄', image_url: null, cooking_time: 12, difficulty: 'Easy', servings: 2, category: 'Healthy',
    description: 'Browned mushrooms and tender spinach in garlic butter — a fast, flavourful side or topping for toast.',
    ingredients: [ing('Spinach', 1, 'packs'), ing('Mushroom', 1, 'packs'), ing('Bread', 2, 'pieces', true)],
    pantry: ['Garlic', 'Butter', 'Salt', 'Black pepper'], diet: ['vegetarian'], allergens: ['dairy', 'gluten'], highlights: ['Iron-rich greens', 'Quick side dish'], created_at: T,
    instructions: [
      { title: 'Brown the mushrooms', text: 'Slice mushrooms and cook in butter over high heat for 5 minutes without crowding the pan.', emoji: '🍄' },
      { title: 'Add garlic & spinach', text: 'Add sliced garlic, then the spinach. Toss for 1–2 minutes until just wilted.', emoji: '🥬' },
      { title: 'Season & serve', text: 'Season with salt and pepper. Serve over toasted bread if you like.', emoji: '🍞' },
    ],
  },
  {
    id: 'veggie-fried-rice', name: 'Veggie Egg Fried Rice', emoji: '🍛', image_url: null, cooking_time: 20, difficulty: 'Easy', servings: 2, category: 'Quick Bites',
    description: 'Day-old rice wok-tossed with egg, carrot and bell pepper — the ultimate fridge-clearing dinner.',
    ingredients: [ing('Rice', 250, 'grams'), ing('Eggs', 2, 'pieces'), ing('Carrot', 1, 'pieces'), ing('Bell Pepper', 1, 'pieces'), ing('Onion', 0.5, 'pieces', true)],
    pantry: ['Soy sauce', 'Cooking oil', 'Salt', 'Black pepper'], diet: ['vegetarian', 'dairy-free'], allergens: ['eggs'], highlights: ['Uses leftovers', 'Balanced'], created_at: T,
    instructions: [
      { title: 'Prep', text: 'Dice the carrot, bell pepper and onion into small, even pieces.', emoji: '🔪' },
      { title: 'Scramble the egg', text: 'Scramble the eggs in a hot oiled wok and push to the side.', emoji: '🥚' },
      { title: 'Stir-fry veg', text: 'Add carrot and onion for 2 minutes, then the bell pepper for 1 minute.', emoji: '🥕' },
      { title: 'Add rice', text: 'Add the rice, breaking up clumps, and fry for 3–4 minutes. Season with soy sauce and pepper.', emoji: '🍚' },
    ],
  },
  {
    id: 'classic-french-toast', name: 'Classic French Toast', emoji: '🍞', image_url: null, cooking_time: 15, difficulty: 'Easy', servings: 2, category: 'Quick Bites',
    description: 'Golden, custardy slices of bread — a fridge-staple breakfast that turns day-old bread into a treat.',
    ingredients: [ing('Bread', 4, 'pieces'), ing('Eggs', 2, 'pieces'), ing('Milk', 100, 'milliliters')],
    pantry: ['Butter', 'Cinnamon (optional)', 'Sugar (optional)'], diet: ['vegetarian'], allergens: ['eggs', 'dairy', 'gluten'], highlights: ['Uses up bread', 'Kid-friendly'], created_at: T,
    instructions: [
      { title: 'Make the custard', text: 'Whisk eggs, milk and a pinch of cinnamon in a shallow dish.', emoji: '🥚' },
      { title: 'Soak', text: 'Dip each slice of bread for about 15 seconds per side.', emoji: '🍞' },
      { title: 'Fry', text: 'Cook in a buttered pan over medium heat 2–3 minutes per side until golden. Serve warm.', emoji: '🍳' },
    ],
  },
  {
    id: 'chicken-vegetable-soup', name: 'Chicken & Vegetable Soup', emoji: '🍲', image_url: null, cooking_time: 40, difficulty: 'Medium', servings: 3, category: 'Hearty',
    description: 'A nourishing broth with tender chicken, carrot, potato and onion.',
    ingredients: [ing('Chicken', 0.5, 'packs'), ing('Carrot', 2, 'pieces'), ing('Potato', 2, 'pieces'), ing('Onion', 1, 'pieces')],
    pantry: ['Salt', 'Black pepper', 'Bay leaf', 'Water or stock'], diet: ['dairy-free', 'gluten-free'], allergens: [], highlights: ['Protein-rich', 'Warming', 'Freezer friendly'], created_at: T,
    instructions: [
      { title: 'Brown the chicken', text: 'Season the chicken and sear briefly in a large pot, then remove.', emoji: '🍗' },
      { title: 'Soften vegetables', text: 'Add chopped onion and carrot to the pot and cook for 5 minutes.', emoji: '🥕' },
      { title: 'Simmer', text: 'Return the chicken, add diced potato, bay leaf and 1.2 L water or stock. Simmer 25 minutes.', emoji: '🍲' },
      { title: 'Shred & serve', text: 'Shred the chicken, return it to the pot and season to taste.', emoji: '🥄' },
    ],
  },
  {
    id: 'cheese-veggie-sandwich', name: 'Garden Cheese Sandwich', emoji: '🥪', image_url: null, cooking_time: 8, difficulty: 'Easy', servings: 1, category: 'Quick Bites',
    description: 'Toasted bread stacked with melty cheese, tomato, cucumber and fresh spinach.',
    ingredients: [ing('Bread', 2, 'pieces'), ing('Cheese', 0.25, 'packs'), ing('Tomato', 1, 'pieces'), ing('Cucumber', 0.5, 'pieces', true), ing('Spinach', 0.25, 'packs', true)],
    pantry: ['Butter', 'Salt', 'Black pepper'], diet: ['vegetarian'], allergens: ['dairy', 'gluten'], highlights: ['Lunchbox ready', 'Quick'], created_at: T,
    instructions: [
      { title: 'Toast', text: 'Toast the bread lightly and butter one side.', emoji: '🍞' },
      { title: 'Layer', text: 'Layer cheese, sliced tomato, cucumber and spinach.', emoji: '🥬' },
      { title: 'Close & slice', text: 'Top with the second slice, press gently and cut in half.', emoji: '🥪' },
    ],
  },
  {
    id: 'stuffed-bell-peppers', name: 'Cheesy Stuffed Bell Peppers', emoji: '🫑', image_url: null, cooking_time: 40, difficulty: 'Medium', servings: 2, category: 'Hearty',
    description: 'Tender peppers filled with herby tomato rice and baked under a blanket of cheese.',
    ingredients: [ing('Bell Pepper', 2, 'pieces'), ing('Rice', 150, 'grams'), ing('Tomato', 1, 'pieces'), ing('Cheese', 0.25, 'packs'), ing('Onion', 0.5, 'pieces', true)],
    pantry: ['Olive oil', 'Salt', 'Black pepper', 'Oregano'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy'], highlights: ['Vegetarian main', 'Make-ahead'], created_at: T,
    instructions: [
      { title: 'Cook the rice', text: 'Cook the rice until just tender and let it cool slightly.', emoji: '🍚' },
      { title: 'Make the filling', text: 'Dice the tomato and onion, mix with rice, oregano, salt and pepper.', emoji: '🍅' },
      { title: 'Stuff', text: 'Halve the peppers, remove seeds and fill generously. Top with grated cheese.', emoji: '🫑' },
      { title: 'Bake', text: 'Bake at 190 °C for 25 minutes until the peppers are soft and the cheese is bubbling.', emoji: '🔥' },
    ],
  },
  {
    id: 'broccoli-cheese-bake', name: 'Broccoli Cheese Bake', emoji: '🥦', image_url: null, cooking_time: 30, difficulty: 'Easy', servings: 3, category: 'Comfort Food',
    description: 'Tender broccoli in a creamy milk-and-cheese sauce, baked until bubbling and golden.',
    ingredients: [ing('Broccoli', 2, 'pieces'), ing('Cheese', 0.5, 'packs'), ing('Milk', 200, 'milliliters')],
    pantry: ['Butter', 'Flour', 'Salt', 'Nutmeg (pinch)'], diet: ['vegetarian'], allergens: ['dairy', 'gluten'], highlights: ['Veg-forward comfort', 'Easy oven dish'], created_at: T,
    instructions: [
      { title: 'Blanch the broccoli', text: 'Cut into florets and boil 3 minutes. Drain well and place in a baking dish.', emoji: '🥦' },
      { title: 'Make the sauce', text: 'Melt butter, whisk in a spoon of flour, then gradually add the milk. Stir in most of the cheese.', emoji: '🥛' },
      { title: 'Bake', text: 'Pour the sauce over, top with remaining cheese and bake at 200 °C for 15 minutes.', emoji: '🔥' },
    ],
  },
];

export function getRecipe(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}
