
//Get the saved recipes from local storage.
function tate_getRecipes()
{
    //Get the recipes that were saved by the app.
    const savedRecipes = localStorage.getItem("recipes");

    //Use the app's current recipes before storage is created.
    if(savedRecipes) {
        return JSON.parse(savedRecipes);
    }

    //Use the recipes loaded by the main app.
    if(typeof recipes !== "undefined" && Array.isArray(recipes)) {
        return recipes;
    }

    //Return an empty list if no recipes exist.
    return [];
}

//Get the name of a recipe.
function tate_getRecipeName(recipe)
{
    //Use the recipe name.
    return recipe.name || "Unnamed Recipe";
}

//Get the cooking time of a recipe.
function tate_getCookingTime(recipe)
{
    //Use the recipe cooking time.
    return Number(recipe.cookTime ?? 0);
}

//Check if a recipe is a favorite.
function tate_isFavorite(recipe)
{
    //Check the favorite property.
    return recipe.favorite === true;
}

//Get the number of favorites for a recipe.
function tate_getFavoriteCount(recipe)
{
    //Use the saved favorite count when available.
    if(Number(recipe.favoriteCount) > 0) {
        return Number(recipe.favoriteCount);
    }

    //Treat a favorite recipe as one favorite.
    return tate_isFavorite(recipe) ? 1 : 0;
}

//Format a recipe card.
function tate_createRecipeCard(recipe)
{
    //Create the card container.
    const card = document.createElement("div");

    //Add Bootstrap card styling.
    card.className = "col-md-6 col-lg-4 mb-3";

    //Get the recipe information.
    const name = tate_getRecipeName(recipe);
    const category = recipe.category || "Uncategorized";
    const time = tate_getCookingTime(recipe);

    //Add the recipe information to the card.
    card.innerHTML = `
        <div class="card h-100 recipe-card">
            <img class="card-img-top" src="${tate_escapeHTML(recipe.image || "")}" alt="${tate_escapeHTML(name)}" style="height: 200px; width: 100%; object-fit: cover;">
            <div class="card-body">
                <h5 class="card-title">${tate_escapeHTML(name)}</h5>
                <p class="card-text">${tate_escapeHTML(category)}</p>
                <p class="card-text">${time} minutes</p>
                <a class="btn btn-primary" href="recipeOverview.html?id=${encodeURIComponent(recipe.id)}">View Recipe</a>
            </div>
        </div>
    `;

    //Return the finished card.
    return card;
}

//Protect displayed text from HTML injection.
function tate_escapeHTML(value)
{
    //Convert the value into a safe string.
    const element = document.createElement("span");

    //Set the text instead of HTML.
    element.textContent = String(value);

    //Return the safe text.
    return element.innerHTML;
}

//Display recipes on the home page.
function tate_displayRecipes(recipes)
{
    //Find the recipe list.
    const recipeList = document.getElementById("recipe-list");

    //Stop if the recipe list does not exist.
    if(!recipeList) return;

    //Clear the old recipe cards.
    recipeList.innerHTML = "";

    //Find the empty message.
    const emptyMessage = document.getElementById("empty-state");

    //Show the empty message if there are no recipes.
    if(emptyMessage) {
        emptyMessage.style.display = recipes.length === 0 ? "block" : "none";
    }

    //Create a card for each recipe.
    recipes.forEach(function(recipe) {
        //Add the recipe card to the page.
        recipeList.appendChild(tate_createRecipeCard(recipe));
    });
}

//Search, filter, and sort home page recipes.
function tate_updateRecipeList()
{
    //Get all saved recipes.
    let recipes = tate_getRecipes();

    //Get the search input.
    const searchInput = document.getElementById("recipe-search");

    //Get the category dropdown.
    const categoryInput = document.getElementById("category-search");

    //Get the sorting dropdown.
    const sortInput = document.getElementById("category-sort");

    //Get the search text.
    const searchText = searchInput ? searchInput.value.toLowerCase().trim() : "";

    //Get the selected category.
    const selectedCategory = categoryInput ? categoryInput.value.toLowerCase() : "all";

    //Search by recipe name, ingredients, and category.
    recipes = recipes.filter(function(recipe) {
        //Get the recipe name.
        const name = tate_getRecipeName(recipe).toLowerCase();

        //Get the recipe category.
        const category = String(recipe.category || "").toLowerCase();

        //Get the recipe ingredients.
        const ingredients = Array.isArray(recipe.ingredients)
            ? recipe.ingredients.map(function(ingredient) {
                return typeof ingredient === "object"
                    ? ingredient.name || ""
                    : ingredient;
            }).join(" ").toLowerCase()
            : String(recipe.ingredients || "").toLowerCase();

        //Check whether the search text matches.
        return name.includes(searchText) ||
            category.includes(searchText) ||
            ingredients.includes(searchText);
    });

    //Filter recipes by category.
    if(selectedCategory && selectedCategory !== "all") {
        //Keep recipes that match the selected category.
        recipes = recipes.filter(function(recipe)
        {
            //Compare categories without spaces or hyphens.
            const recipeCategory = String(recipe.category || "")
                .toLowerCase().replace(/[\s-]/g, "");

            //Compare the selected category.
            const chosenCategory = selectedCategory.replace(/[\s-]/g, "");

            //Return whether the categories match.
            return recipeCategory === chosenCategory;
        });
    }

    //Get the selected sorting option.
    const sortOption = sortInput ? sortInput.value.toLowerCase() : "";

    //Sort by cooking time.
    if(sortOption.includes("cook"))
    {
        //Put the shortest recipes first.
        recipes.sort(function(a, b)
        {
            return tate_getCookingTime(a) - tate_getCookingTime(b);
        });
    }

    //Sort alphabetically.
    else if(sortOption === "a-z")
    {
        //Put A first and Z last.
        recipes.sort(function(a, b) {
            return tate_getRecipeName(a).localeCompare(tate_getRecipeName(b));
        });
    }

    //Sort in reverse alphabetical order.
    else if(sortOption === "z-a")
    {
        //Put Z first and A last.
        recipes.sort(function(a, b) {
            return tate_getRecipeName(b).localeCompare(tate_getRecipeName(a));
        });
    }

    //Sort by date added.
    else if(sortOption.includes("date"))
    {
        //Put the newest recipes first.
        recipes.sort(function(a, b) {
            return new Date(b.dateAdded || 0) - new Date(a.dateAdded || 0);
        });
    }

    //Display the updated recipe list.
    tate_displayRecipes(recipes);
}

//Display favorite recipes.
function tate_displayFavorites()
{
    //Find the favorites list.
    const favoritesList = document.getElementById("favorites-list");

    //Stop if the favorites list does not exist.
    if(!favoritesList) return;

    //Get all saved recipes.
    const recipes = tate_getRecipes();

    //Keep only favorite recipes.
    const favorites = recipes.filter(function(recipe)
    {
        return tate_isFavorite(recipe);
    });

    //Clear the old favorite cards.
    favoritesList.innerHTML = "";

    //Find the empty favorites message.
    const emptyMessage = document.getElementById("empty-favorites");

    //Show the empty message when there are no favorites.
    if(emptyMessage)
    {
        emptyMessage.style.display = favorites.length === 0 ? "block" : "none";
    }

    //Display each favorite recipe.
    favorites.forEach(function(recipe)
    {
        //Create and add the recipe card.
        favoritesList.appendChild(tate_createRecipeCard(recipe));
    });
}

//Display dashboard statistics.
function tate_displayDashboard()
{
    //Get all saved recipes.
    const recipes = tate_getRecipes();

    //Find the total recipes element.
    const totalRecipes = document.getElementById("total-recipes");

    //Find the total categories element.
    const totalCategories = document.getElementById("total-categories");

    //Find the most favorited element.
    const mostFavorited = document.getElementById("most-favorited");

    //Find the recently added section.
    const recentlyAdded = document.getElementById("recently-added");

    //Display the total number of recipes.
    if(totalRecipes)
    {
        totalRecipes.textContent = recipes.length;
    }

    //Get the unique recipe categories.
    const categories = recipes
        .map(function(recipe)
        {
            return String(recipe.category || "").trim().toLowerCase();
        })
        .filter(function(category)
        {
            return category !== "";
        });

    //Count the unique categories.
    const uniqueCategories = [...new Set(categories)];

    //Display the total categories.
    if(totalCategories)
    {
        totalCategories.textContent = uniqueCategories.length;
    }

    //Find the recipe with the most favorites.
    const favoriteRecipes = [...recipes].sort(function(a, b) {
        return tate_getFavoriteCount(b) - tate_getFavoriteCount(a);
    });

    //Display the most favorited recipe.
    if(mostFavorited)
    {
        if(favoriteRecipes.length > 0 && tate_getFavoriteCount(favoriteRecipes[0]) > 0) {
            mostFavorited.textContent = tate_getRecipeName(favoriteRecipes[0]);
        } else {
            mostFavorited.textContent = "No favorites yet";
        }
    }

    //Display recently added recipes.
    if(recentlyAdded)
    {
        //Sort recipes by date added.
        const recentRecipes = [...recipes].sort(function(a, b)
        {
            return new Date(b.dateAdded || 0) - new Date(a.dateAdded || 0);
        });

        //Clear the old recent recipes.
        recentlyAdded.innerHTML = "";

        //Display the five newest recipes.
        recentRecipes.slice(0, 5).forEach(function(recipe)
        {
            //Create a recipe card.
            recentlyAdded.appendChild(tate_createRecipeCard(recipe));
        });

        //Show a message if there are no recipes.
        if(recentRecipes.length === 0) {
            recentlyAdded.textContent = "No recipes have been added yet.";
        }
    }
}

//Set up the home page.
function tate_setupHomePage()
{
    //Find the search input.
    const searchInput = document.getElementById("recipe-search");

    //Find the category dropdown.
    const categoryInput = document.getElementById("category-search");

    //Find the sorting dropdown.
    const sortInput = document.getElementById("category-sort");

    //Update recipes when the search changes.
    if(searchInput) {
        searchInput.addEventListener("input", tate_updateRecipeList);
    }

    //Update recipes when the category changes.
    if(categoryInput) {
        categoryInput.addEventListener("change", tate_updateRecipeList);
    }

    //Update recipes when the sorting changes.
    if(sortInput) {
        sortInput.addEventListener("change", tate_updateRecipeList);
    }

    //Display the initial recipe list.
    tate_updateRecipeList();
}

//Start the page features after the HTML loads.
document.addEventListener("DOMContentLoaded", function()
{
    //Set up the home page.
    tate_setupHomePage();

    //Display the favorites page.
    tate_displayFavorites();

    //Display the dashboard.
    tate_displayDashboard();
});
