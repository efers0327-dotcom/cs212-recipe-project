const sampleRecipes = [
    {
        id: 1,
        name: "Chocolate Chip Cookies",
        category: "Dessert",
        cookTime: 25,
        servings: 24,
        image: "accessory-files/cookies.jpg",
        ingredients: [
            { quantity: "2 1/4", unit: "cups", name: "flour" },
            { quantity: "1", unit: "cup", name: "butter" },
            { quantity: "3/4", unit: "cup", name: "sugar" },
            { quantity: "2", unit: "", name: "eggs" },
            { quantity: "2", unit: "cups", name: "chocolate chips" }
        ], 
        steps: [
            "Preheat the oven to 375°F.",
            "Mix the butter and sugar until creamy.",
            "Beat in the eggs, then stir in the flour.",
            "Fold in the chocolate chips.",
            "Bake for 10 minutes."
        ]
    },
    {
        id: 2,
        name: "Spaghetti Bolognese",
        category: "Main Course",
        cookTime: 45,
        servings: 4,
        image: "accessory-files/spaghetti.webp",
        ingredients: [
            { quantity: "1", unit: "lb", name: "spaghetti" },
            { quantity: "1", unit: "lb", name: "ground beef" },
            { quantity: "1", unit: "", name: "onion" },
            { quantity: "24", unit: "oz", name: "tomato sauce" }
        ],
        steps: [
            "Boil the spaghetti until tender.",
            "Brown the beef and onion in a pan.",
            "Add the tomato sauce and simmer for 20 minutes.",
            "Serve the sauce over the spaghetti."
        ]
    }
];

let recipes = JSON.parse(localStorage.getItem("recipes")) || sampleRecipes;

const params = new URLSearchParams(window.location.search);
const pageId = params.get("id");
const pageMode = params.get("mode");
let uploadedImage = "";
let pendingRecipe = null;

function saveRecipes() {
    localStorage.setItem("recipes", JSON.stringify(recipes));
}

function findRecipe(id) {
    return recipes.find(r => r.id == id);
}

function showMessage(text, type) {
    const message = document.getElementById("message");
    message.textContent = text;
    message.className = type;
}

function goTo(page, text) {
    if (page.includes("?")) {
        window.location.href = page + "&message=" + encodeURIComponent(text);
    } else {
        window.location.href = page + "?message=" + encodeURIComponent(text);
    }
}

function createRecipeCard(recipe) {
    return `
        <div class="recipe-card">
            <img src="${recipe.image}" alt="${recipe.name}">
            <div class="recipe-info">
                <h2>${recipe.name}</h2>
                <p>Category: ${recipe.category}</p>
                <p>Cooking Time: ${recipe.cookTime} minutes</p>
                <a href="recipeOverview.html?id=${recipe.id}">View Recipe</a>
            </div>
        </div>
    `;
}

function showRecipeCards() {
    const container = document.querySelector(".main_content");
    container.innerHTML = `
        <p id="message"></p>
        <a href="recipeOverview.html?mode=add">+ Add Recipe</a>
    `;

    for (const recipe of recipes) {
        container.innerHTML += createRecipeCard(recipe);
    }
}

function showRecipeDetail(recipe) {
    document.getElementById("RecipeCardImage").src = recipe.image;
    document.getElementById("RecipeCardImage").alt = recipe.name;
    document.getElementById("RecipeCardName").textContent = recipe.name;
    document.getElementById("RecipeCardCategory").textContent = "Category: " + recipe.category;
    document.getElementById("RecipeCardCookTime").textContent = "Cooking Time: " + recipe.cookTime + " minutes";
    document.getElementById("RecipeCardServingSize").textContent = "Serves: " + recipe.servings;

    const ingredientList = document.getElementById("RecipeCardingredientsList");
    ingredientList.innerHTML = "";
    for (const ingredient of recipe.ingredients) {
        const item = document.createElement("li");
        item.textContent = ingredient.quantity + " " + ingredient.unit + " " + ingredient.name;
        ingredientList.appendChild(item);
    }

    const stepList = document.getElementById("RecipeCardInstructions");
    stepList.innerHTML = "";
    for (const step of recipe.steps) {
        const item = document.createElement("li");
        item.textContent = step;
        stepList.appendChild(item);
    }

    const favoriteButton = document.getElementById("RecipeCardOptionFavorite");
    favoriteButton.textContent = recipe.favorite ? "Unfavorite" : "Favorite";
    favoriteButton.onclick = function () {
        recipe.favorite = !recipe.favorite;
        saveRecipes();
        favoriteButton.textContent = recipe.favorite ? "Unfavorite" : "Favorite";
        showMessage(recipe.favorite ? "Added to favorites!" : "Removed from favorites.", "success");
    };

    document.getElementById("RecipeCardOptionEdit").onclick = function () {
        window.location.href = "recipeOverview.html?mode=edit&id=" + recipe.id;
    };

    document.getElementById("RecipeCardOptionDelete").onclick = function () {
        document.getElementById("DeleteConfirmPopup").classList.remove("hidden");
    };

    document.getElementById("deleteCancelButton").onclick = function () {
        document.getElementById("DeleteConfirmPopup").classList.add("hidden");
    };

    document.getElementById("deleteYesButton").onclick = function () {
        recipes = recipes.filter(r => r.id != recipe.id);
        saveRecipes();
        goTo("index.html", recipe.name + " was deleted.");
    };
}

function addIngredientRow() {
    const rows = document.getElementById("ingredientRows");
    const newRow = rows.children[0].cloneNode(true);
    newRow.querySelector(".quantity").value = "";
    newRow.querySelector(".unit").value = "";
    newRow.querySelector(".ingredient-name").value = "";
    rows.appendChild(newRow);
    return newRow;
}

function addStepRow() {
    const rows = document.getElementById("stepRows");
    const newRow = rows.children[0].cloneNode(true);
    newRow.querySelector("textarea").value = "";
    rows.appendChild(newRow);
    return newRow;
}

function removeRow(button) {
    const row = button.parentElement;
    if (row.parentElement.children.length > 1) {
        row.remove();
    }
}

function fillForm(recipe) {
    document.getElementById("formTitle").textContent = "Edit Recipe";
    document.getElementById("recipeName").value = recipe.name;
    document.getElementById("recipeCategory").value = recipe.category;
    document.getElementById("recipeCookTime").value = recipe.cookTime;
    document.getElementById("recipeServings").value = recipe.servings;

    if (recipe.image.startsWith("data:")) {
        uploadedImage = recipe.image;
        document.querySelector('input[value="upload"]').checked = true;
    } else if (recipe.image.startsWith("http")) {
        document.getElementById("recipeImageLink").value = recipe.image;
        document.querySelector('input[value="link"]').checked = true;
    }

    for (let i = 0; i < recipe.ingredients.length; i++) {
        let row = document.querySelectorAll(".ingredient-row")[i];
        if (!row) {
            row = addIngredientRow();
        }
        row.querySelector(".quantity").value = recipe.ingredients[i].quantity;
        row.querySelector(".unit").value = recipe.ingredients[i].unit;
        row.querySelector(".ingredient-name").value = recipe.ingredients[i].name;
    }

    for (let i = 0; i < recipe.steps.length; i++) {
        let row = document.querySelectorAll(".step-row")[i];
        if (!row) {
            row = addStepRow();
        }
        row.querySelector("textarea").value = recipe.steps[i];
    }
}

function getImage() {
    const choice = document.querySelector('input[name="imageType"]:checked').value;

    if (choice === "upload" && uploadedImage !== "") {
        return uploadedImage;
    }
    if (choice === "link" && document.getElementById("recipeImageLink").value.trim() !== "") {
        return document.getElementById("recipeImageLink").value.trim();
    }
    return document.getElementById("recipeImagePreset").value;
}

function readForm() {
    const recipe = {
        name: document.getElementById("recipeName").value.trim(),
        category: document.getElementById("recipeCategory").value,
        cookTime: Number(document.getElementById("recipeCookTime").value),
        servings: Number(document.getElementById("recipeServings").value),
        image: getImage(),
        ingredients: [],
        steps: []
    };

    for (const row of document.querySelectorAll(".ingredient-row")) {
        const name = row.querySelector(".ingredient-name").value.trim();
        if (name !== "") {
            recipe.ingredients.push({
                quantity: row.querySelector(".quantity").value.trim(),
                unit: row.querySelector(".unit").value,
                name: name
            });
        }
    }

    for (const box of document.querySelectorAll(".step-row textarea")) {
        const step = box.value.trim();
        if (step !== "") {
            recipe.steps.push(step);
        }
    }

    return recipe;
}

function checkForm(recipe, editId) {
    if (recipe.name === "") {
        return "Please enter a recipe name.";
    }
    const sameName = recipes.find(r => r.name.toLowerCase() === recipe.name.toLowerCase() && r.id != editId);
    if (sameName) {
        return "A recipe with that name already exists.";
    }
    if (recipe.category === "") {
        return "Please choose a category.";
    }
    if (!(recipe.cookTime > 0)) {
        return "Please enter a cooking time greater than 0.";
    }
    if (!(recipe.servings > 0)) {
        return "Please enter how many servings.";
    }
    if (recipe.ingredients.length === 0) {
        return "Please add at least one ingredient.";
    }
    if (recipe.steps.length === 0) {
        return "Please add at least one step.";
    }
    return "";
}

function saveNewRecipe(recipe) {
    recipe.id = Date.now();
    recipe.favorite = false;
    recipe.dateAdded = new Date().toISOString();
    recipes.push(recipe);

    try {
        saveRecipes();
    } catch (error) {
        recipes.pop();
        showMessage("Could not save. The image may be too big, try a link instead.", "error");
        return;
    }
    goTo("index.html", "Recipe saved!");
}

function saveEditedRecipe(oldRecipe, newRecipe) {
    Object.assign(oldRecipe, newRecipe);

    try {
        saveRecipes();
    } catch (error) {
        showMessage("Could not save. The image may be too big, try a link instead.", "error");
        return;
    }
    goTo("recipeOverview.html?id=" + oldRecipe.id, "Recipe updated!");
}

function setUpForm(editRecipe) {
    const form = document.getElementById("RecipeForm");

    document.getElementById("addIngredientButton").onclick = addIngredientRow;
    document.getElementById("addStepButton").onclick = addStepRow;

    document.getElementById("recipeImageFile").onchange = function () {
        const file = this.files[0];
        if (!file) {
            return;
        }
        document.querySelector('input[name="imageType"][value="upload"]').checked = true;

        const reader = new FileReader();
        reader.onload = function () {
            uploadedImage = reader.result;
        };
        reader.readAsDataURL(file);
    };

    document.getElementById("recipeImageLink").oninput = function () {
        document.querySelector('input[name="imageType"][value="link"]').checked = true;
    };

    document.getElementById("cancelButton").onclick = function () {
        if (editRecipe) {
            window.location.href = "recipeOverview.html?id=" + editRecipe.id;
        } else {
            window.location.href = "index.html";
        }
    };

    if (editRecipe) {
        fillForm(editRecipe);
    }

    form.onsubmit = function (event) {
        event.preventDefault();

        const recipe = readForm();
        const problem = checkForm(recipe, editRecipe ? editRecipe.id : null);
        if (problem !== "") {
            showMessage(problem, "error");
            window.scrollTo(0, 0);
            return;
        }

        if (editRecipe) {
            pendingRecipe = recipe;
            document.getElementById("EditConfirmPopup").classList.remove("hidden");
        } else {
            saveNewRecipe(recipe);
        }
    };

    document.getElementById("editCancelButton").onclick = function () {
        document.getElementById("EditConfirmPopup").classList.add("hidden");
    };

    document.getElementById("editSaveButton").onclick = function () {
        saveEditedRecipe(editRecipe, pendingRecipe);
    };
}

function startPage() {
    if (!document.getElementById("RecipeCardOverview")) {
    } else if (pageMode === "add") {
        document.getElementById("RecipeCardOverview").classList.add("hidden");
        document.getElementById("RecipeCardBack").classList.add("hidden");
        setUpForm(null);
    } else {
        const recipe = findRecipe(pageId);
        if (!recipe) {
            goTo("index.html", "Recipe not found.");
            return;
        }

        if (pageMode === "edit") {
            document.getElementById("RecipeCardOverview").classList.add("hidden");
            document.getElementById("RecipeCardBack").classList.add("hidden");
            setUpForm(recipe);
        } else {
            document.getElementById("RecipeForm").classList.add("hidden");
            showRecipeDetail(recipe);
        }
    }

    const message = params.get("message");
    if (message) {
        const isError = message.includes("not found");
        showMessage(message, isError ? "error" : "success");
    }
}

startPage();
