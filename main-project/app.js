
function saveRecipe(recipeName, recipeCategory, ingredients, preparationSteps,
    cookingTime, servingSize){


    const recipe = {
        id: Date.now().toString(),
        recipeImg: any,
        recipeName: any,
        recipeCategory: any,
        ingredients: any,
        preparationSteps: any, 
        cookingTime: any, 
        servingSize: any
    }


}

//additions from tate
//Get the saved recipes from local storage.
function getRecipes()
{
    //Get the recipes that were saved by the app.
    const savedRecipes = localStorage.getItem("recipes");

    //Return an empty list ifno recipes exist.
    return savedRecipes ? JSON.parse(savedRecipes) : [];
}

//Get the name of a recipe.
function getRecipeName(recipe)
{
    //Use the recipe name.
    return recipe.name || "Unnamed Recipe";
}

//Get the cooking time of a recipe.
function getCookingTime(recipe)
{
    //Use the recipe cooking time.
    return Number(recipe.cookingTime ?? 0);
}

//Check ifa recipe is a favorite.
function isFavorite(recipe)
{
    //Check the favorite property.
    return recipe.isFavorite === true;
}

//Get the number of favorites for a recipe.
function getFavoriteCount(recipe)
{
    //Use the saved favorite count when available.
    if(Number(recipe.favoriteCount) > 0) {
        return Number(recipe.favoriteCount);
    }

    //Treat a favorite recipe as one favorite.
    return isFavorite(recipe) ? 1 : 0;
}

//Format a recipe card.
function createRecipeCard(recipe)
{
    //Create the card container.
    const card = document.createElement("div");

    //Add Bootstrap card styling.
    card.className = "col-md-6 col-lg-4 mb-3";

    //Get the recipe information.
    const name = getRecipeName(recipe);
    const category = recipe.category || "Uncategorized";
    const time = getCookingTime(recipe);

    //Add the recipe information to the card.
    card.innerHTML = `
        <div class="card h-100 recipe-card">
            <div class="card-body">
                <h5 class="card-title">${escapeHTML(name)}</h5>
                <p class="card-text">${escapeHTML(category)}</p>
                <p class="card-text">${time} minutes</p>
            </div>
        </div>
    `;

    //Return the finished card.
    return card;
}

//Protect displayed text from HTML injection.
function escapeHTML(value)
{
    //Convert the value into a safe string.
    const element = document.createElement("span");

    //Set the text instead of HTML.
    element.textContent = String(value);

    //Return the safe text.
    return element.innerHTML;
}

//Display recipes on the home page.
function displayRecipes(recipes)
{
    //Find the recipe list.
    const recipeList = document.getElementById("recipe-list");

    //Stop ifthe recipe list does not exist.
    if(!recipeList) return;

    //Clear the old recipe cards.
    recipeList.innerHTML = "";

    //Find the empty message.
    const emptyMessage = document.getElementById("empty-state");

    //Show the empty message ifthere are no recipes.
    if(emptyMessage) {
        emptyMessage.style.display = recipes.length === 0 ? "block" : "none";
    }

    //Create a card for each recipe.
    recipes.forEach(function(recipe) {
        //Add the recipe card to the page.
        recipeList.appendChild(createRecipeCard(recipe));
    });
}

//Search, filter, and sort home page recipes.
function updateRecipeList()
{
    //Get all saved recipes.
    let recipes = getRecipes();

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
        const name = getRecipeName(recipe).toLowerCase();

        //Get the recipe category.
        const category = String(recipe.category || "").toLowerCase();

        //Get the recipe ingredients.
        const ingredients = Array.isArray(recipe.ingredients)
            ? recipe.ingredients.join(" ").toLowerCase()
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
            return getCookingTime(a) - getCookingTime(b);
        });
    }

    //Sort alphabetically.
    else if(sortOption === "a-z")
    {
        //Put A first and Z last.
        recipes.sort(function(a, b) {
            return getRecipeName(a).localeCompare(getRecipeName(b));
        });
    }

    //Sort in reverse alphabetical order.
    else if(sortOption === "z-a")
    {
        //Put Z first and A last.
        recipes.sort(function(a, b) {
            return getRecipeName(b).localeCompare(getRecipeName(a));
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
    displayRecipes(recipes);
}

//Display favorite recipes.
function displayFavorites()
{
    //Find the favorites list.
    const favoritesList = document.getElementById("favorites-list");

    //Stop ifthe favorites list does not exist.
    if(!favoritesList) return;

    //Get all saved recipes.
    const recipes = getRecipes();

    //Keep only favorite recipes.
    const favorites = recipes.filter(function(recipe)
    {
        return isFavorite(recipe);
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
        favoritesList.appendChild(createRecipeCard(recipe));
    });
}

//Display dashboard statistics.
function displayDashboard()
{
    //Get all saved recipes.
    const recipes = getRecipes();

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
        return getFavoriteCount(b) - getFavoriteCount(a);
    });

    //Display the most favorited recipe.
    if(mostFavorited)
    {
        if(favoriteRecipes.length > 0 && getFavoriteCount(favoriteRecipes[0]) > 0) {
            mostFavorited.textContent = getRecipeName(favoriteRecipes[0]);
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
            recentlyAdded.appendChild(createRecipeCard(recipe));
        });

        //Show a message ifthere are no recipes.
        if(recentRecipes.length === 0) {
            recentlyAdded.textContent = "No recipes have been added yet.";
        }
    }
}

//Set up the home page.
function setupHomePage()
{
    //Find the search input.
    const searchInput = document.getElementById("recipe-search");

    //Find the category dropdown.
    const categoryInput = document.getElementById("category-search");

    //Find the sorting dropdown.
    const sortInput = document.getElementById("category-sort");

    //Update recipes when the search changes.
    if(searchInput) {
        searchInput.addEventListener("input", updateRecipeList);
    }

    //Update recipes when the category changes.
    if(categoryInput) {
        categoryInput.addEventListener("change", updateRecipeList);
    }

    //Update recipes when the sorting changes.
    if(sortInput) {
        sortInput.addEventListener("change", updateRecipeList);
    }

    //Display the initial recipe list.
    updateRecipeList();
}

//Start the page features after the HTML loads.
document.addEventListener("DOMContentLoaded", function()
{
    //Set up the home page.
    setupHomePage();

    //Display the favorites page.
    displayFavorites();

    //Display the dashboard.
    displayDashboard();
});
