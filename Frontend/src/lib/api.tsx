export async function fetchRecipes() {
  const res = await fetch("http://localhost:3000/api/recipes/");
  return res.json();
}

export async function fetchRecipesByCategory(category: string) {
  const res = await fetch(`http://localhost:3000/api/recipes/category/${encodeURIComponent(category)}`);
  const data = await res.json();
  return data.recipes || [];
}

export async function fetchRecentRecipes() {
  const res = await fetch("http://localhost:3000/api/recipes/recent");
  const data = await res.json();
  return data.recipes || [];
}

export async function fetchStats() {
  const res = await fetch("http://localhost:3000/api/recipes/stats");
  const data = await res.json();
  return data.stats || { totalRecipes: 0, totalUsers: 0, totalSaves: 0 };
}

export async function createRecipe(formData: FormData) {
  return fetch("http://localhost:3000/api/recipes/create/", {
    method:"POST",
    credentials: "include", // Cookie'leri gönder
    body: formData
  })
}
