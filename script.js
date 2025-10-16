// RecipeVision script: hybrid AI + offline fallback
const ingredientsEl = document.getElementById('ingredients');
const generateBtn = document.getElementById('generateBtn');
const randomBtn = document.getElementById('randomBtn');
const copyBtn = document.getElementById('copyBtn');
const recipeCard = document.getElementById('recipeCard');
const recipeTitle = document.getElementById('recipeTitle');
const recipeContent = document.getElementById('recipeContent');
const recipeImg = document.getElementById('recipeImg');
const status = document.getElementById('status');
const useAi = document.getElementById('useAi');

const offlineRecipes = [
  {
    title: "Tomato Garlic Rice",
    ingredients: ["rice","tomato","garlic","salt"],
    steps: "1. Cook rice. 2. Sauté garlic and tomato. 3. Mix with rice. Season and serve.",
    img: ""
  },
  {
    title: "Simple Chicken Stir",
    ingredients: ["chicken","soy sauce","garlic","onion"],
    steps: "1. Cut chicken. 2. Stir-fry garlic and onion. 3. Add chicken and soy sauce. Cook until done.",
    img: ""
  },
  {
    title: "Veggie Omelette",
    ingredients:["eggs","tomato","onion","bell pepper"],
    steps:"1. Beat eggs. 2. Sauté veggies. 3. Add eggs and cook. Fold and serve.",
    img:""
  },
  {
    title: "Pasta with Olive Oil & Garlic",
    ingredients:["pasta","olive oil","garlic","parmesan"],
    steps:"1. Cook pasta. 2. Sauté garlic in olive oil. 3. Toss pasta with garlic oil and parmesan.",
    img:""
  }
];

function setStatus(txt, show=true){
  status.textContent = txt;
  status.classList.toggle('hidden', !show);
}

function showRecipe(obj){
  recipeCard.classList.remove('hidden');
  recipeTitle.textContent = obj.title || 'Recipe';
  recipeContent.textContent = (obj.ingredients?('Ingredients: ' + (Array.isArray(obj.ingredients)?obj.ingredients.join(', '):obj.ingredients) + '\n\n') : '') + (obj.steps || obj.content || '');
  if(obj.img){
    recipeImg.src = obj.img; recipeImg.style.display='block';
  } else {
    recipeImg.style.display='none';
  }
}

function pickRandom(){
  const r = offlineRecipes[Math.floor(Math.random()*offlineRecipes.length)];
  showRecipe(r);
  setStatus('Offline recipe shown (no AI).');
}

// Simple client-side copy
copyBtn.addEventListener('click', async ()=>{
  if(recipeCard.classList.contains('hidden')) return setStatus('No recipe to copy.');
  try{
    await navigator.clipboard.writeText(recipeTitle.textContent + '\n\n' + recipeContent.textContent);
    setStatus('Recipe copied to clipboard!');
  } catch(e){
    setStatus('Copy failed: ' + e.message);
  }
});

randomBtn.addEventListener('click', ()=>{
  pickRandom();
});

generateBtn.addEventListener('click', async ()=>{
  const raw = ingredientsEl.value.trim();
  if(!raw) return setStatus('Type some ingredients or press Random.');
  const useAI = useAi.checked;
  setStatus(useAI? 'Generating with AI...' : 'Generating offline...');
  if(useAI){
    // Call Netlify serverless function which uses OPENAI_API_KEY on server side
    try{
      const resp = await fetch('/.netlify/functions/generate', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ingredients: raw})
      });
      if(!resp.ok){
        const text = await resp.text();
        throw new Error('Server error: ' + resp.status + ' ' + text);
      }
      const data = await resp.json();
      if(data && data.recipe){
        showRecipe({title: data.title || 'AI Recipe', steps: data.recipe, ingredients: data.ingredients || [], img: data.img || ''});
        setStatus('AI recipe generated.');
      } else {
        throw new Error('Invalid response from AI. Falling back to offline.');
      }
    } catch(err){
      console.error(err);
      setStatus('AI failed — using offline fallback.');
      // fallback
      pickRandom();
    }
  } else {
    // Offline local generator — try to match ingredients
    const tokens = raw.toLowerCase().split(/[,\s]+/).filter(Boolean);
    // find recipe with most matching tokens
    let best = null, bestScore = 0;
    offlineRecipes.forEach(r=>{
      const ing = (r.ingredients||[]).map(x=>x.toLowerCase());
      let score = ing.reduce((s,i)=> s + (tokens.includes(i)?1:0), 0);
      if(score>bestScore){ bestScore = score; best = r; }
    });
    if(best && bestScore>0){
      showRecipe(best);
      setStatus('Offline match found.');
    } else {
      // create simple mixed recipe
      const title = tokens.slice(0,3).map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ') + ' Delight';
      const steps = '1. Prepare ingredients: ' + tokens.join(', ') + '.\n2. Heat pan, add oil.\n3. Cook main items, season to taste.\n4. Serve hot.';
      showRecipe({title, steps, ingredients: tokens});
      setStatus('Offline generated (no AI).');
    }
  }
});

// On load set default
document.addEventListener('DOMContentLoaded', ()=>{
  setStatus('Ready. Toggle "Use AI" to call serverless function.');
});
