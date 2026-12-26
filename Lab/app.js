const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const clearBtn = document.getElementById("clearBtn");
const productsContainer = document.getElementById("productsContainer");
const resultCount = document.getElementById("resultCount");

let products = [];


async function getProducts() {
    try {
        resultCount.textContent = "Loading...";

        const response = await fetch(
            "https://dummyjson.com/products"
        );

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        const data = await response.json();

        products = data.products;

        displayCategories();
        displayProducts(products);

    } catch (error) {
        resultCount.textContent = "Error loading products!";
        console.log(error);
    }
}

getProducts();


function displayCategories() {

    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categorySelect.append(option);
    });
}


function displayProducts(productList) {

    productsContainer.innerHTML = "";

    resultCount.textContent =
        `Products found: ${productList.length}`;

    if (productList.length === 0) {
        resultCount.textContent = "Product not found";
        return;
    }

    productList.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const img = document.createElement("img");
        img.src = product.thumbnail;
        img.alt = product.title;

        const title = document.createElement("h3");
        title.textContent = product.title;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("p");
        price.textContent = `$${product.price}`;

        card.append(img, title, category, price);

        productsContainer.append(card);
    });
}


function filterProducts() {

    const searchText = searchInput.value.toLowerCase();

    const selectedCategory = categorySelect.value;

    const filteredProducts = products.filter(product => {

        const matchesName = product.title
            .toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesName && matchesCategory;
    });

    displayProducts(filteredProducts);
}

searchInput.addEventListener("input", filterProducts);

categorySelect.addEventListener("change", filterProducts);

clearBtn.addEventListener("click", function() {

    searchInput.value = "";

    categorySelect.value = "all";

    displayProducts(products);

});

